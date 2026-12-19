import { ArrowUp } from "lucide-react";
import { Container } from "./container";
import { Wordmark } from "./wordmark";

export function Footer() {
  return (
    <footer className="mt-auto">
      <Container>
        <div className="flex flex-col gap-4 border-t border-border py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:gap-6">
            <Wordmark />
            <p className="text-meta">&copy; Rizky Ramadhan Alfarizi</p>
          </div>
          <div className="flex items-center justify-between gap-8 text-sm">
            <a className="site-link py-3" href="https://github.com/RizkyyRmdhnAlf">
              GitHub
            </a>
            <a className="site-link inline-flex items-center gap-2 py-3" href="#top">
              Back to top <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
