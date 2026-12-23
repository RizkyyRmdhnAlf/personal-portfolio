import { ViewTransition, type ReactNode } from "react";

// Cross-fades page content on <Link> navigations. Browser history navigation and
// in-page updates such as archive filtering do not animate. Styles live in globals.css. Off in
// Safari's engine: see preferencesScript.
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
