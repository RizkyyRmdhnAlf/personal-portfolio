import { ArrowUpRight } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { PageHeader, type Level } from "@/components/layout/page-header";
import {
  DailyCounts, describeCalendar, FetchedAt, Heatmap, loadCalendar, localDay, Timeline, Unavailable,
} from "@/components/workspace/desk/github";
import { AppBody } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";
import { getActivity, getRecentRepositories, githubLogin, RECENT_DAYS } from "@/lib/github";

function Part({ id, title, level, children }: { id: string; title: string; level: Level; children: ReactNode }) {
  const Heading = level === 1 ? "h2" : "h3";
  return (
    <section aria-labelledby={id} className="min-w-0 border-t border-border pt-4">
      <Heading id={id} className="mb-3 text-base">{title}</Heading>
      {children}
    </section>
  );
}

async function Overview({ level }: { level: Level }) {
  const [calendar, activity] = await Promise.all([loadCalendar(), getActivity()]);
  const byType = activity.ok ? activity.data.byType : [];
  const contributions = calendar?.source === "contributions";

  return (
    <Part id="github-overview" title={contributions ? "Contributions" : "Public activity"} level={level}>
      {!calendar ? <Unavailable what="GitHub activity" /> : (
        <>
          <div className={contributions ? "space-y-5" : "grid gap-x-10 gap-y-5 @xl:grid-cols-2"}>
            <div className="min-w-0">
              <Heatmap calendar={calendar} className={contributions ? undefined : "max-w-sm"} />
              <p aria-hidden="true" className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                Less
                {[0, 1, 2, 3, 4].map((level) => <span key={level} data-level={level} className="heat-cell size-2.5" />)}
                More
              </p>
            </div>
            <div>
              <p className="font-display text-5xl leading-none font-semibold tracking-[-0.045em]">{calendar.total.toLocaleString("en")}</p>
              <p className="mt-2 text-sm">{describeCalendar(calendar)}</p>
              {byType.length > 0 && (
                <dl className="mt-4 text-sm">
                  {contributions && <dt className="mb-1 font-medium">Public activity, last 90 days</dt>}
                  {byType.map(({ label, count }) => (
                    <div key={label} className="flex items-baseline justify-between gap-3 border-t border-border py-1.5">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="tabular-nums">{count}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <DailyCounts calendar={calendar} />
        </>
      )}
    </Part>
  );
}

async function Repositories({ level }: { level: Level }) {
  const repositories = await getRecentRepositories();
  return (
    <Part id="github-repositories" title="Recently worked on" level={level}>
      {!repositories.ok ? <Unavailable what="The repository list" /> : !repositories.data.length
        ? <p className="text-sm">No public repositories pushed in the last {RECENT_DAYS} days.</p>
        : (
          <ul className="text-sm">
            {repositories.data.map(({ name, url, description, language, pushedAt }) => (
              <li key={name} className="border-t border-border py-2 first:border-t-0 first:pt-0">
                <a href={url} className="site-link inline-flex min-h-7 items-center font-medium pointer-coarse:min-h-11">{name}</a>
                {description && <p>{description}</p>}
                <p className="text-muted-foreground">
                  {language && `${language}, `}pushed <time dateTime={pushedAt}>{localDay.format(new Date(pushedAt))}</time>
                </p>
              </li>
            ))}
          </ul>
        )}
    </Part>
  );
}

async function Recent({ level }: { level: Level }) {
  const activity = await getActivity();
  return (
    <Part id="github-recent" title="Recent activity" level={level}>
      {!activity.ok ? <Unavailable what="Recent activity" /> : !activity.data.recent.length
        ? <p className="text-sm">No public activity in the last 90 days.</p>
        : (
          <>
            <Timeline items={activity.data.recent.map(({ id, date, action, repository, href }) => ({ key: id, date, title: action, note: repository, href }))} />
            <p className="mt-3 text-xs text-muted-foreground"><FetchedAt date={activity.data.events.fetchedAt} /></p>
          </>
        )}
    </Part>
  );
}

const loading = <p className="min-h-32 border-t border-border pt-4 text-sm text-muted-foreground">Loading</p>;

// The details behind the desktop widget.
export function GitHubApp({ level = 1 }: { level?: Level }) {
  if (!githubLogin) return null;
  return (
    <AppBody>
      <PageHeader id="github-title" title="GitHub" level={level}>
        What I&apos;ve been pushing, straight from the GitHub API.
      </PageHeader>
      <a href={profile.githubUrl} rel="me" className="site-link mt-3 mb-6 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent">
        {githubLogin} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <div className="space-y-8">
        <Suspense fallback={loading}><Overview level={level} /></Suspense>
        <div className="grid gap-x-10 gap-y-8 @xl:grid-cols-2">
          <Suspense fallback={loading}><Repositories level={level} /></Suspense>
          <Suspense fallback={loading}><Recent level={level} /></Suspense>
        </div>
      </div>
    </AppBody>
  );
}
