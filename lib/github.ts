import "server-only";
import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";

// Public data for the confirmed account only, fetched and cached on the server.
// GITHUB_TOKEN is optional and never leaves this module. With it, the contribution calendar
// comes from the GraphQL API. Without it, the REST API still returns public events from the
// last 90 days (300 at most), which the interface labels as events, not contributions.

// The tests put a stand-in server here.
const API = process.env.GITHUB_API_URL || "https://api.github.com";
const GRAPHQL = "/graphql";
const WEEKS = 13;
const RETENTION_DAYS = 90;
const EVENT_CAP = 300;
const DAY = 24 * 60 * 60 * 1000;
export const RECENT_DAYS = 60;

export const githubLogin = profile.githubUrl
  ? new URL(profile.githubUrl).pathname.replaceAll("/", "")
  : undefined;

export type Result<T> = { ok: true; data: T } | { ok: false };

// `count` is null for days the source cannot cover. Future days are left out.
export type ActivityDay = { date: string; count: number | null };

export type Calendar = {
  source: "contributions" | "events";
  weeks: ActivityDay[][];
  from: string;
  total: number;
  activeDays: number;
  fetchedAt: string;
};

// Kinds, not labels: the text for each language is in lib/text/pages.ts.
export type ActivityType = "pushes" | "pullRequests" | "reviews" | "issues" | "branches" | "other";
export type ActivityAction =
  | "pushed" | "merged" | "closed" | "opened" | "commented" | "createdRepository" | "createdBranch" | "createdTag";

export type ActivityItem = {
  id: string;
  date: string;
  action: ActivityAction;
  // The branch, tag, or number the action was about.
  target: string;
  repository: string;
  href: string;
};

export type Activity = {
  events: Calendar;
  byType: { type: ActivityType; count: number }[];
  recent: ActivityItem[];
};

export type Repository = {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  pushedAt: string;
};

type GitHubEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    action?: string;
    number?: number;
    ref?: string | null;
    ref_type?: string;
    issue?: { number: number };
  };
};

type GitHubRepository = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

type CalendarResponse = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
        };
      };
    } | null;
  };
};

const eventTypes: Record<string, ActivityType> = {
  PushEvent: "pushes",
  PullRequestEvent: "pullRequests",
  PullRequestReviewEvent: "reviews",
  PullRequestReviewCommentEvent: "reviews",
  IssuesEvent: "issues",
  IssueCommentEvent: "issues",
  CreateEvent: "branches",
};

async function send(path: string, init: RequestInit | undefined, token: string | undefined): Promise<Response | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, { ...init, headers, signal: AbortSignal.timeout(8000) }).catch(() => null);
  // Only the endpoint and the status. Headers and error objects could give the token away.
  if (!response?.ok) console.warn(`GitHub API ${path.split("?")[0]}: ${response?.status ?? "no response"}`);
  return response;
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const token = process.env.GITHUB_TOKEN;
  let response = await send(path, init, token);
  // An expired or mistyped token. Public data needs none, except through GraphQL.
  if (response?.status === 401 && token && path !== GRAPHQL) response = await send(path, init, undefined);
  try {
    return response?.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

// Calendar date (YYYY-MM-DD) in the owner's time zone.
function localDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: profile.timeZone }).format(new Date(date));
}

function shiftDate(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

function describe({ type, payload, repo }: GitHubEvent): { action: ActivityAction; target: string; path: string } | null {
  const branch = payload.ref?.replace("refs/heads/", "") ?? "";
  const repository = repo.name;
  switch (type) {
    case "PushEvent":
      return { action: "pushed", target: branch, path: `${repository}/commits/${branch}` };
    case "PullRequestEvent": {
      const action = payload.action === "merged" || payload.action === "closed" ? payload.action : "opened";
      return { action, target: `${payload.number}`, path: `${repository}/pull/${payload.number}` };
    }
    case "IssueCommentEvent":
      return { action: "commented", target: `${payload.issue?.number}`, path: `${repository}/issues/${payload.issue?.number}` };
    case "CreateEvent":
      return payload.ref_type === "repository"
        ? { action: "createdRepository", target: "", path: repository }
        : { action: payload.ref_type === "tag" ? "createdTag" : "createdBranch", target: branch, path: repository };
    default:
      return null;
  }
}

export async function getActivity(): Promise<Result<Activity>> {
  "use cache";

  const events: GitHubEvent[] = [];
  for (let page = 1; githubLogin && events.length < EVENT_CAP; page++) {
    const batch = await request<GitHubEvent[]>(`/users/${githubLogin}/events/public?per_page=100&page=${page}`);
    if (!batch) {
      cacheLife("minutes");
      return { ok: false };
    }
    events.push(...batch);
    if (batch.length < 100) break;
  }

  // Weeks start on Monday; the last column is the current week.
  const today = localDate(new Date());
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const start = shiftDate(today, -weekday - (WEEKS - 1) * 7);

  // Days older than the API retention, or before the oldest event when the cap is hit, are unknown.
  let from = shiftDate(today, -(RETENTION_DAYS - 1));
  if (events.length >= EVENT_CAP) {
    const oldest = localDate(events[events.length - 1].created_at);
    if (oldest > from) from = oldest;
  }
  if (start > from) from = start;

  const perDay = new Map<string, number>();
  const perType = new Map<ActivityType, number>();
  const recent: ActivityItem[] = [];
  let total = 0;
  for (const event of events) {
    const date = localDate(event.created_at);
    if (date < from || date > today) continue;
    total++;
    perDay.set(date, (perDay.get(date) ?? 0) + 1);
    const type = eventTypes[event.type] ?? "other";
    perType.set(type, (perType.get(type) ?? 0) + 1);

    // One line per action, repository, and day, so a run of pushes reads once.
    const item = describe(event);
    const repository = event.repo.name.split("/")[1];
    if (item && recent.length < 10 &&
        !recent.some((seen) => seen.date === date && seen.action === item.action && seen.target === item.target && seen.repository === repository)) {
      recent.push({ id: event.id, date, action: item.action, target: item.target, repository, href: `https://github.com/${item.path}` });
    }
  }

  const weeks: ActivityDay[][] = [];
  for (let week = 0; week < WEEKS; week++) {
    const days: ActivityDay[] = [];
    for (let day = 0; day < 7; day++) {
      const date = shiftDate(start, week * 7 + day);
      if (date > today) break;
      days.push({ date, count: date < from ? null : (perDay.get(date) ?? 0) });
    }
    weeks.push(days);
  }

  cacheLife("hours");
  return {
    ok: true,
    data: {
      events: { source: "events", weeks, from, total, activeDays: perDay.size, fetchedAt: new Date().toISOString() },
      byType: [...perType].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
      recent,
    },
  };
}

// The contribution calendar for the last year. Requires GITHUB_TOKEN, because GitHub only
// offers it through the authenticated GraphQL API.
export async function getContributionCalendar(): Promise<Result<Calendar>> {
  // Without a token there is nothing to request or cache.
  return githubLogin && process.env.GITHUB_TOKEN ? fetchContributionCalendar() : { ok: false };
}

async function fetchContributionCalendar(): Promise<Result<Calendar>> {
  "use cache";

  const response = await request<CalendarResponse>(GRAPHQL, {
    method: "POST",
    body: JSON.stringify({
      query: `query ($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
        totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
      variables: { login: githubLogin },
    }),
  });
  const calendar = response?.data?.user?.contributionsCollection.contributionCalendar;
  if (!calendar) {
    cacheLife("minutes");
    return { ok: false };
  }

  // GitHub's weeks start on Sunday. Regroup them so both calendars start on Monday.
  const weeks: ActivityDay[][] = [];
  for (const { date, contributionCount } of calendar.weeks.flatMap(({ contributionDays }) => contributionDays)) {
    if (!weeks.length || new Date(`${date}T00:00:00Z`).getUTCDay() === 1) weeks.push([]);
    weeks[weeks.length - 1].push({ date, count: contributionCount });
  }

  cacheLife("hours");
  return {
    ok: true,
    data: {
      source: "contributions",
      weeks,
      from: weeks[0][0].date,
      total: calendar.totalContributions,
      activeDays: weeks.flat().filter(({ count }) => count).length,
      fetchedAt: new Date().toISOString(),
    },
  };
}

// Public, non-fork, non-archived repositories pushed in the last 60 days, newest first.
export async function getRecentRepositories(): Promise<Result<Repository[]>> {
  "use cache";

  const repositories = githubLogin
    ? await request<GitHubRepository[]>(`/users/${githubLogin}/repos?type=owner&sort=pushed&per_page=20`)
    : null;
  if (!repositories) {
    cacheLife("minutes");
    return { ok: false };
  }

  const since = Date.now() - RECENT_DAYS * DAY;
  cacheLife("hours");
  return {
    ok: true,
    data: repositories
      .filter(({ fork, archived, pushed_at }) => !fork && !archived && Date.parse(pushed_at) >= since)
      .slice(0, 3)
      .map(({ name, html_url, description, language, pushed_at }) => ({
        name,
        url: html_url,
        description,
        language,
        pushedAt: pushed_at,
      })),
  };
}
