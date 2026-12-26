import { ArrowUpRight } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { PageHeader, type Level } from "@/components/layout/page-header";
import {
  ActivityNotice, DailyCounts, describeCalendar, FetchedAt, Heatmap, loadCalendar, RepositoryDate, Timeline, Unavailable,
} from "@/components/workspace/desk/github";
import { AppBody } from "@/components/workspace/page-frame";
import { githubLogin, profile } from "@/data/profile";
import { formatNumber } from "@/lib/format";
import { getActivity, getRecentRepositories, RECENT_DAYS } from "@/lib/github";
import { getText } from "@/lib/text/server";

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
  const { language, text: { github: text } } = await getText();
  const [calendar, activity] = await Promise.all([loadCalendar(), getActivity()]);
  const byType = activity.ok ? activity.data.byType : [];
  const contributions = calendar?.source === "contributions";

  return (
    <Part id="github-overview" title={contributions ? text.contributions : text.publicActivity} level={level}>
      {!calendar?.total ? <ActivityNotice calendar={calendar} className="min-h-32" /> : (
        <>
          <div className={contributions ? "space-y-5" : "grid gap-x-10 gap-y-5 @xl:grid-cols-2"}>
            <div className="min-w-0">
              <Heatmap calendar={calendar} className={contributions ? undefined : "max-w-sm"} />
              <p aria-hidden="true" className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                {text.less}
                {[0, 1, 2, 3, 4].map((level) => <span key={level} data-level={level} className="heat-cell size-2.5" />)}
                {text.more}
              </p>
            </div>
            <div>
              <p className="font-display text-5xl leading-none font-semibold tracking-[-0.045em]">{formatNumber(calendar.total, language)}</p>
              <p className="mt-2 text-sm">{describeCalendar(calendar, language)}</p>
              {byType.length > 0 && (
                <dl className="mt-4 text-sm">
                  {contributions && <dt className="mb-1 font-medium">{text.publicActivity90}</dt>}
                  {byType.map(({ type, count }) => (
                    <div key={type} className="flex items-baseline justify-between gap-3 border-t border-border py-1.5">
                      <dt className="text-muted-foreground">{text.types[type]}</dt>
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
  const { text: { github: text } } = await getText();
  const repositories = await getRecentRepositories();
  return (
    <Part id="github-repositories" title={text.recentRepositories} level={level}>
      {!repositories.ok ? <Unavailable what="repositories" /> : !repositories.data.length
        ? <p className="text-sm">{text.noRepositories(RECENT_DAYS)}</p>
        : (
          <ul className="text-sm">
            {repositories.data.map(({ name, url, description, language, pushedAt }) => (
              <li key={name} className="border-t border-border py-2 first:border-t-0 first:pt-0">
                <a href={url} className="site-link inline-flex min-h-7 items-center font-medium pointer-coarse:min-h-11">{name}</a>
                {description && <p>{description}</p>}
                <p className="text-muted-foreground">
                  {language && `${language}, `}{text.pushed} <RepositoryDate date={pushedAt} />
                </p>
              </li>
            ))}
          </ul>
        )}
    </Part>
  );
}

async function Recent({ level }: { level: Level }) {
  const { text: { github: text } } = await getText();
  const activity = await getActivity();
  return (
    <Part id="github-recent" title={text.recentActivity} level={level}>
      {!activity.ok ? <Unavailable what="recent" /> : !activity.data.recent.length
        ? <p className="text-sm">{text.noActivity}</p>
        : (
          <>
            <Timeline items={activity.data.recent.map(({ id, date, action, target, repository, href }) => ({ key: id, date, title: text.actions[action](target), note: repository, href }))} />
            <p className="mt-3 text-xs text-muted-foreground"><FetchedAt date={activity.data.events.fetchedAt} /></p>
          </>
        )}
    </Part>
  );
}

// The details behind the desktop widget.
export async function GitHubApp({ level = 1 }: { level?: Level }) {
  if (!githubLogin) return null;
  const { text, ui } = await getText();
  const loading = <p className="min-h-32 border-t border-border pt-4 text-sm text-muted-foreground">{ui.loading}</p>;
  return (
    <AppBody>
      <PageHeader id="github-title" title="GitHub" level={level}>
        {text.github.intro}
      </PageHeader>
      <a href={profile.githubUrl} target="_blank" rel="me noopener" className="site-link mt-3 mb-6 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent">
        {githubLogin} <ArrowUpRight size={16} aria-hidden="true" />
        <span className="sr-only">{ui.newTab}</span>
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
