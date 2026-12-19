import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";

const palette = [
  ["Background", "bg-background border border-border"],
  ["Surface", "bg-surface"],
  ["Border", "bg-border"],
  ["Muted", "bg-muted-foreground"],
  ["Foreground", "bg-foreground"],
  ["Accent", "bg-accent"],
  ["Hover", "bg-accent-hover"],
] as const;

export default function FoundationPreview() {
  return (
    <main>
      <Container>
        <Section aria-labelledby="specimen">
          <p className="text-meta text-accent">01 / Foundation preview</p>
          <div className="layout-grid mt-12 items-end lg:mt-20">
            <h1 id="specimen" className="text-display col-span-full lg:col-span-8">
              Rizky Ramadhan<br />Alfarizi<span className="text-accent">.</span>
            </h1>
            <p className="text-body-lg col-span-full max-w-sm lg:col-span-4">
              Manrope sets the headings. Inter carries the body text. IBM Plex Mono
              labels the color samples below.
            </p>
          </div>
        </Section>
        <Section aria-labelledby="palette" className="border-t border-border">
          <h2 id="palette" className="mb-8">Color palette</h2>
          <ul className="grid grid-cols-3 gap-x-2 gap-y-6 md:grid-cols-7">
            {palette.map(([label, color]) => (
              <li key={label} className="text-meta">
                <span aria-hidden="true" className={`mb-3 block h-16 lg:h-24 ${color}`} />
                {label}
              </li>
            ))}
          </ul>
        </Section>
      </Container>
    </main>
  );
}
