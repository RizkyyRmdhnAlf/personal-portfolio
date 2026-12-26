import { Suspense } from "react";
import { learning } from "@/data/learning";
import { profile } from "@/data/profile";
import {
  getActivity, getContributionCalendar, getRecentRepositories, githubLogin, RECENT_DAYS,
  type ActivityDay, type Calendar,
} from "@/lib/github";
import { dateFormat, formatNumber, timeFormat } from "@/lib/format";
import type { Language } from "@/lib/language";
import { pageText } from "@/lib/text/pages";
import { getLanguage, getText } from "@/lib/text/server";
import { cn } from "@/lib/utils";
import { Widget, WidgetLink } from "./widget";

const { timeZone } = profile;
const day = { day: "numeric", month: "short" } as const;

const parse = (date: string) => new Date(`${date}T00:00:00Z`);
export const formatDay = (date: string, language: Language) =>
  dateFormat(language, { ...day, timeZone: "UTC" }).format(parse(date));

// "3 public events", or contributions, depending on the source.
const countOf = (count: number, { source }: Calendar, language: Language) =>
  pageText[language].github.dayCount(formatNumber(count, language), count === 1, source === "contributions");

// When a repository was last pushed to, on the owner's calendar.
export async function RepositoryDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat(await getLanguage(), { ...day, timeZone }).format(new Date(date))}</time>;
}

// Prefer the real contribution calendar; fall back to public events; null when both fail.
export async function loadCalendar(): Promise<Calendar | null> {
  const contributions = await getContributionCalendar();
  if (contributions.ok) return contributions.data;
  const activity = await getActivity();
  return activity.ok ? activity.data.events : null;
}

export function describeCalendar(calendar: Calendar, language: Language) {
  const { total, activeDays, from, source } = calendar;
  const text = pageText[language].github;
  const contributions = source === "contributions";
  const period = contributions ? text.lastYear : text.since(formatDay(from, language));
  return total
    ? `${countOf(total, calendar, language)} ${text.onDays(formatNumber(activeDays, language), activeDays === 1)} ${period}.`
    : `${text.none(contributions)} ${period}.`;
}

// Sequential scale with fixed thresholds, so a color always means the same amount.
const limits = [0, 2, 5, 9, Infinity];
const levelOf = (count: number) => limits.findIndex((limit) => count <= limit);

export async function Heatmap({ calendar, months = true, className }: { calendar: Calendar; months?: boolean; className?: string }) {
  const { language, text } = await getText();
  const { weeks } = calendar;
  const monthFormat = dateFormat(language, { month: "short", timeZone: "UTC" });
  const month = (days: ActivityDay[]) => monthFormat.format(parse(days[0].date)).slice(0, 3);
  const compact = weeks.length > 30;

  return (
    <div aria-hidden="true" className={cn("heatmap w-full", compact ? "gap-[2px]" : "max-w-[17rem]", className)}>
      {months && weeks.map((days, week) => {
        const label = month(days);
        const starts = week > 0 && label !== month(weeks[week - 1]) && week < weeks.length - 1;
        return starts && (
          <span key={days[0].date} className="text-meta overflow-visible whitespace-nowrap text-muted-foreground" style={{ gridColumn: week + 1, gridRow: 1, width: 0 }}>
            {label}
          </span>
        );
      })}
      {weeks.map((days, week) => days.map(({ date, count }) => (
        <span
          key={date}
          className="heat-cell"
          data-level={count === null ? "none" : levelOf(count)}
          title={`${formatDay(date, language)}: ${count === null ? text.github.notCovered : countOf(count, calendar, language)}`}
          style={{ gridColumn: week + 1, gridRow: ((parse(date).getUTCDay() + 6) % 7) + 2 }}
        />
      )))}
    </div>
  );
}

export async function DailyCounts({ calendar }: { calendar: Calendar }) {
  const { language, text: { github: text } } = await getText();
  const active = calendar.weeks.flat().filter(({ count }) => count).reverse();
  if (!active.length) return null;
  return (
    <details className="text-sm">
      <summary className="site-link inline-flex min-h-11 cursor-pointer items-center text-muted-foreground underline decoration-border underline-offset-4">
        {text.dailyCounts}
      </summary>
      <div tabIndex={0} role="region" aria-label={text.dailyCounts} className="max-h-40 overflow-y-auto">
        <table className="w-full max-w-60 text-left tabular-nums">
          <thead className="sr-only"><tr><th scope="col">{text.date}</th><th scope="col">{text.count}</th></tr></thead>
          <tbody>
            {active.map(({ date, count }) => (
              <tr key={date} className="border-t border-border">
                <td className="py-0.5"><time dateTime={date}>{formatDay(date, language)}</time></td>
                <td className="py-0.5 text-right">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export async function FetchedAt({ date }: { date: string }) {
  const { language, text } = await getText();
  const at = new Date(date);
  return (
    <>
      {text.github.fetchedFrom}{" "}
      <time dateTime={date}>{dateFormat(language, { ...day, timeZone }).format(at)}, {timeFormat({ timeZone }).format(at)}</time>{" "}
      {profile.timeZoneLabel}
    </>
  );
}

export async function Unavailable({ what }: { what: "activity" | "recent" | "repositories" }) {
  const { text: { github: text } } = await getText();
  return (
    <p className="text-sm">
      {text.unavailable[what]} <span className="text-muted-foreground">{text.stillOnGitHub}</span>
    </p>
  );
}

async function Skeleton({ id, title, rows, className }: { id: string; title: string; rows: number; className?: string }) {
  return (
    <Widget id={id} title={title} busy className={className}>
      <div aria-hidden="true" className="space-y-3">
        {Array.from({ length: rows }, (_, index) => <div key={index} className="h-5 rounded bg-surface motion-safe:animate-pulse" />)}
      </div>
      <p className="sr-only">{(await getText()).ui.loading}</p>
    </Widget>
  );
}

async function CalendarBody({ className }: { className?: string }) {
  const { language, text: { github: text }, ui } = await getText();
  const [calendar, activity] = await Promise.all([loadCalendar(), getActivity()]);
  const contributions = calendar?.source === "contributions";
  const byType = activity.ok ? activity.data.byType : [];

  return (
    <Widget
      id="github"
      title={contributions ? text.githubContributions : ui.githubActivity}
      className={className}
      aside={profile.githubUrl && <WidgetLink href={profile.githubUrl} label={text.onGitHub(githubLogin!)}>{githubLogin}</WidgetLink>}
    >
      {!calendar ? <Unavailable what="activity" /> : (
        <>
          <div className={cn("grid gap-x-6 gap-y-4", byType.length && !contributions && "min-[26rem]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]")}>
            <Heatmap calendar={calendar} />
            {contributions && <p className="text-sm">{describeCalendar(calendar, language)}</p>}
            {byType.length > 0 && (
              <div>
                {contributions && <h3 className="mb-1.5 text-sm font-medium text-muted-foreground">{text.publicActivity90}</h3>}
                <dl className={cn("grid content-end text-sm", contributions && "gap-x-6 min-[26rem]:grid-cols-2")}>
                  {byType.map(({ type, count }) => (
                    <div key={type} className="flex items-baseline justify-between gap-3 border-t border-border py-1.5">
                      <dt className="text-muted-foreground">{text.types[type]}</dt>
                      <dd className="shrink-0 tabular-nums">{count}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
          {!contributions && <p className="mt-3 text-sm">{describeCalendar(calendar, language)}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6">
            <DailyCounts calendar={calendar} />
            <p className="text-xs text-muted-foreground">
              <FetchedAt date={calendar.fetchedAt} />
            </p>
          </div>
        </>
      )}
    </Widget>
  );
}

export async function GitHubWidget({ className }: { className?: string }) {
  if (!githubLogin) return null;
  const { ui } = await getText();
  return (
    <Suspense fallback={<Skeleton id="github" title={ui.githubActivity} rows={6} className={className} />}>
      <CalendarBody className={className} />
    </Suspense>
  );
}

export async function Timeline({ items }: { items: { key: string; date: string; title: string; note?: string; href?: string }[] }) {
  const language = await getLanguage();
  return (
    <ol className="text-sm">
      {items.map(({ key, date, title, note, href }) => (
        <li key={key} className={cn("grid grid-cols-[3.25rem_1fr] gap-x-3 border-t border-border py-1.5 first:border-t-0 first:pt-0", href && "pointer-coarse:py-0.5")}>
          {/* On touch screens a link is 44px tall, so its date moves down with it. */}
          <time dateTime={date} className={cn("text-meta pt-0.5 text-muted-foreground", href && "pointer-coarse:pt-3")}>{formatDay(date, language)}</time>
          <p className="min-w-0">
            {href ? <a href={href} className="site-link inline-flex min-h-6 items-center hover:underline pointer-coarse:min-h-11 hover:underline-offset-4">{title}</a> : title}
            {note && <span className="block truncate text-muted-foreground">{note}</span>}
          </p>
        </li>
      ))}
    </ol>
  );
}

async function RecentBody({ className }: { className?: string }) {
  const { language, text: { github: text } } = await getText();
  if (learning.length) {
    return (
      <Widget id="recent" title={text.recentLearning} className={className}>
        <Timeline items={learning.slice(0, 5).map((entry) => ({ ...entry, title: entry.title[language], key: entry.date + entry.title.en }))} />
      </Widget>
    );
  }
  const activity = await getActivity();
  return (
    <Widget id="recent" title={text.recentActivity} className={className}>
      {!activity.ok ? <Unavailable what="recent" /> : activity.data.recent.length === 0
        ? <p className="text-sm">{text.noActivity}</p>
        : <Timeline items={activity.data.recent.slice(0, 5).map(({ id, date, action, target, repository, href }) => ({ key: id, date, title: text.actions[action](target), note: repository, href }))} />}
    </Widget>
  );
}

export async function RecentWidget({ className }: { className?: string }) {
  if (!githubLogin && !learning.length) return null;
  const { text } = await getText();
  return (
    <Suspense fallback={<Skeleton id="recent" title={text.github.recentActivity} rows={6} className={className} />}>
      <RecentBody className={className} />
    </Suspense>
  );
}

async function Repositories() {
  const { text: { github: text } } = await getText();
  const repositories = await getRecentRepositories();
  if (!repositories.ok) return <Unavailable what="repositories" />;
  if (!repositories.data.length) return <p className="text-sm">{text.noRepositories(RECENT_DAYS)}</p>;
  return (
    <ul className="text-sm">
      {repositories.data.map(({ name, url, language, pushedAt }) => (
        <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4">
          <a href={url} className="site-link inline-flex min-h-7 items-center text-base font-medium pointer-coarse:min-h-11">{name}</a>
          <span className="text-muted-foreground">
            {language && `${language}, `}{text.pushed} <RepositoryDate date={pushedAt} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// Based on what was pushed most recently, so it stays true without upkeep.
export async function CurrentWork() {
  if (!githubLogin) return null;
  const { ui } = await getText();
  return (
    <Suspense fallback={<p className="min-h-14 text-sm text-muted-foreground">{ui.loading}</p>}>
      <Repositories />
    </Suspense>
  );
}
