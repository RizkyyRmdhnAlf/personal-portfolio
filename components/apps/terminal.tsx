import { Suspense } from "react";
import { describeCalendar, loadCalendar } from "@/components/workspace/desk/github";
import { getRecentRepositories } from "@/lib/github";
import { getLanguage } from "@/lib/text/server";
import { TerminalClient } from "./terminal-client";

async function Loaded({ focus }: { focus: boolean }) {
  const language = await getLanguage();
  const [calendar, repositories] = await Promise.all([loadCalendar(), getRecentRepositories()]);
  return (
    <TerminalClient
      focus={focus}
      github={{
        events: calendar ? describeCalendar(calendar, language) : null,
        repositories: repositories.ok ? repositories.data.map(({ name, url, language }) => ({ name, url, language })) : [],
      }}
    />
  );
}

export function TerminalApp({ focus = false }: { focus?: boolean }) {
  return <Suspense><Loaded focus={focus} /></Suspense>;
}
