import { Suspense } from "react";
import { learning } from "@/data/learning";
import { profile } from "@/data/profile";
import {
  getActivity, getContributionCalendar, getRecentRepositories, githubLogin, RECENT_DAYS,
  type ActivityDay, type Calendar,
} from "@/lib/github";
import { cn } from "@/lib/utils";
import { Widget, WidgetLink } from "./widget";

const utc = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
const dayFormat = utc({ day: "numeric", month: "short" });
const monthFormat = utc({ month: "short" });
const stamp = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: profile.timeZone,
});
export const localDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: profile.timeZone });

const parse = (date: string) => new Date(`${date}T00:00:00Z`);
export const formatDay = (date: string) => dayFormat.format(parse(date));
const plural = (count: number, word: string) => `${count.toLocaleString("en")} ${word}${count === 1 ? "" : "s"}`;
const unit = ({ source }: Calendar) => (source === "contributions" ? "contribution" : "public event");

// Prefer the real contribution calendar; fall back to public events; null when both fail.
export async function loadCalendar(): Promise<Calendar | null> {
  const contributions = await getContributionCalendar();
  if (contributions.ok) return contributions.data;
  const activity = await getActivity();
  return activity.ok ? activity.data.events : null;
}

export function describeCalendar(calendar: Calendar) {
  const { total, activeDays, from, source } = calendar;
  const period = source === "contributions" ? "in the last year" : `since ${formatDay(from)}`;
  return total
    ? `${plural(total, unit(calendar))} on ${plural(activeDays, "day")} ${period}.`
    : `No ${unit(calendar)}s ${period}.`;
}

// Sequential scale with fixed thresholds, so a color always means the same amount.
const limits = [0, 2, 5, 9, Infinity];
const levelOf = (count: number) => limits.findIndex((limit) => count <= limit);

export function Heatmap({ calendar, months = true, className }: { calendar: Calendar; months?: boolean; className?: string }) {
  const { weeks } = calendar;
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
          title={`${formatDay(date)}: ${count === null ? "not covered" : plural(count, unit(calendar))}`}
          style={{ gridColumn: week + 1, gridRow: ((parse(date).getUTCDay() + 6) % 7) + 2 }}
        />
      )))}
    </div>
  );
}

export function DailyCounts({ calendar }: { calendar: Calendar }) {
  const active = calendar.weeks.flat().filter(({ count }) => count).reverse();
  if (!active.length) return null;
  return (
    <details className="text-sm">
      <summary className="site-link inline-flex min-h-11 cursor-pointer items-center text-muted-foreground underline decoration-border underline-offset-4">
        Daily counts
      </summary>
      <div tabIndex={0} role="region" aria-label="Daily counts" className="max-h-40 overflow-y-auto">
        <table className="w-full max-w-60 text-left tabular-nums">
          <thead className="sr-only"><tr><th scope="col">Date</th><th scope="col">Count</th></tr></thead>
          <tbody>
            {active.map(({ date, count }) => (
              <tr key={date} className="border-t border-border">
                <td className="py-0.5"><time dateTime={date}>{formatDay(date)}</time></td>
                <td className="py-0.5 text-right">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function FetchedAt({ date }: { date: string }) {
  return <>From the GitHub API, <time dateTime={date}>{stamp.format(new Date(date))}</time> {profile.timeZoneLabel}</>;
}

export function Unavailable({ what }: { what: string }) {
  return (
    <p className="text-sm">
      {what} is unavailable right now. <span className="text-muted-foreground">It can still be viewed on GitHub.</span>
    </p>
  );
}

function Skeleton({ id, title, rows, className }: { id: string; title: string; rows: number; className?: string }) {
  return (
    <Widget id={id} title={title} busy className={className}>
      <div aria-hidden="true" className="space-y-3">
        {Array.from({ length: rows }, (_, index) => <div key={index} className="h-5 rounded bg-surface motion-safe:animate-pulse" />)}
      </div>
      <p className="sr-only">Loading</p>
    </Widget>
  );
}

async function CalendarBody({ className }: { className?: string }) {
  const [calendar, activity] = await Promise.all([loadCalendar(), getActivity()]);
  const contributions = calendar?.source === "contributions";
  const byType = activity.ok ? activity.data.byType : [];

  return (
    <Widget
      id="github"
      title={contributions ? "GitHub contributions" : "GitHub activity"}
      className={className}
      aside={profile.githubUrl && <WidgetLink href={profile.githubUrl} label={`${githubLogin} on GitHub`}>{githubLogin}</WidgetLink>}
    >
      {!calendar ? <Unavailable what="GitHub activity" /> : (
        <>
          <div className={cn("grid gap-x-6 gap-y-4", byType.length && !contributions && "min-[26rem]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]")}>
            <Heatmap calendar={calendar} />
            {contributions && <p className="text-sm">{describeCalendar(calendar)}</p>}
            {byType.length > 0 && (
              <div>
                {contributions && <h3 className="mb-1.5 text-sm font-medium text-muted-foreground">Public activity, last 90 days</h3>}
                <dl className={cn("grid content-end text-sm", contributions && "gap-x-6 min-[26rem]:grid-cols-2")}>
                  {byType.map(({ label, count }) => (
                    <div key={label} className="flex items-baseline justify-between gap-3 border-t border-border py-1.5">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="shrink-0 tabular-nums">{count}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
          {!contributions && <p className="mt-3 text-sm">{describeCalendar(calendar)}</p>}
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

export function GitHubWidget({ className }: { className?: string }) {
  if (!githubLogin) return null;
  return (
    <Suspense fallback={<Skeleton id="github" title="GitHub activity" rows={6} className={className} />}>
      <CalendarBody className={className} />
    </Suspense>
  );
}

export function Timeline({ items }: { items: { key: string; date: string; title: string; note?: string; href?: string }[] }) {
  return (
    <ol className="text-sm">
      {items.map(({ key, date, title, note, href }) => (
        <li key={key} className="grid grid-cols-[3.25rem_1fr] gap-x-3 border-t border-border py-1.5 first:border-t-0 first:pt-0 pointer-coarse:py-0.5">
          <time dateTime={date} className="text-meta pt-0.5 text-muted-foreground pointer-coarse:pt-3">{formatDay(date)}</time>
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
  if (learning.length) {
    return (
      <Widget id="recent" title="Recent learning" className={className}>
        <Timeline items={learning.slice(0, 5).map((entry) => ({ ...entry, key: entry.date + entry.title }))} />
      </Widget>
    );
  }
  const activity = await getActivity();
  return (
    <Widget id="recent" title="Recent activity" className={className}>
      {!activity.ok ? <Unavailable what="Recent activity" /> : activity.data.recent.length === 0
        ? <p className="text-sm">No public activity in the last 90 days.</p>
        : <Timeline items={activity.data.recent.slice(0, 5).map(({ id, date, action, repository, href }) => ({ key: id, date, title: action, note: repository, href }))} />}
    </Widget>
  );
}

export function RecentWidget({ className }: { className?: string }) {
  if (!githubLogin && !learning.length) return null;
  return (
    <Suspense fallback={<Skeleton id="recent" title="Recent activity" rows={6} className={className} />}>
      <RecentBody className={className} />
    </Suspense>
  );
}

async function Repositories() {
  const repositories = await getRecentRepositories();
  if (!repositories.ok) return <Unavailable what="Repository activity" />;
  if (!repositories.data.length) return <p className="text-sm">No public repositories pushed in the last {RECENT_DAYS} days.</p>;
  return (
    <ul className="text-sm">
      {repositories.data.map(({ name, url, language, pushedAt }) => (
        <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4">
          <a href={url} className="site-link inline-flex min-h-7 items-center text-base font-medium pointer-coarse:min-h-11">{name}</a>
          <span className="text-muted-foreground">
            {language && `${language}, `}pushed <time dateTime={pushedAt}>{localDay.format(new Date(pushedAt))}</time>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Based on what was pushed most recently, so it stays true without upkeep.
export function CurrentWork() {
  if (!githubLogin) return null;
  return (
    <Suspense fallback={<p className="min-h-14 text-sm text-muted-foreground">Loading</p>}>
      <Repositories />
    </Suspense>
  );
}
