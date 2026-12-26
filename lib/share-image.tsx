import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { ProjectArt } from "@/components/projects/project-art";
import { AppIcon } from "@/components/workspace/app-icon";
import { Logo } from "@/components/workspace/logo";
import { apps } from "@/data/apps";
import { bio, profile } from "@/data/profile";
import type { Language } from "@/lib/language";
import { palette } from "@/lib/palette";
import type { Project } from "@/types/project";

// The pictures for shared links, drawn like the desk in its dark theme.
const color = (name: string) => palette[`--${name}`];

const [manrope, inter, river] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/Manrope-SemiBold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/Inter-Medium.ttf")),
  readFile(join(process.cwd(), "public/wallpapers/river.svg"), "utf8"),
]);
const riverUrl = `data:image/svg+xml;base64,${Buffer.from(
  river.replace('stroke="#000"', `stroke="${color("line")}"`),
).toString("base64")}`;

export const shareFonts = [
  { name: "Manrope", data: manrope, weight: 600 as const },
  { name: "Inter", data: inter, weight: 500 as const },
];

// Replaces the CSS variables in one of the site's drawings and gives it a size.
function painted(drawing: ReactElement, width: number, height = width) {
  const paint = (node: ReactNode): ReactNode => {
    if (!isValidElement<Record<string, unknown> & { children?: ReactNode }>(node)) return node;
    const colors = Object.fromEntries(Object.entries(node.props).flatMap(([key, value]) => {
      const name = typeof value === "string" && value.match(/^var\((--[\w-]+)\)$/)?.[1];
      return name ? [[key, palette[name]]] : [];
    }));
    return cloneElement(node, colors, ...Children.toArray(node.props.children).map(paint));
  };
  return cloneElement(paint(drawing) as ReactElement<{ width: number; height: number }>, { width, height });
}

function Desk({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", width: "100%", height: "100%",
        fontFamily: "Inter", color: color("foreground"), backgroundColor: color("background"),
        backgroundImage: `url(${riverUrl})`, backgroundSize: "1200px 750px",
      }}
    >
      <div
        style={{
          display: "flex", alignItems: "center", gap: 14, height: 64, padding: "0 64px", fontSize: 24,
          backgroundColor: color("panel"), borderBottom: `1px solid ${color("border")}`,
        }}
      >
        <div style={{ display: "flex", color: color("foreground") }}>{painted(Logo({}), 30)}</div>
        Rizky OS
      </div>
      {children}
    </div>
  );
}

const title = { fontFamily: "Manrope", letterSpacing: "-0.04em", lineHeight: 1.05 };
const muted = { fontSize: 28, lineHeight: 1.4, color: color("muted-foreground") };
const panel = { border: `1px solid ${color("border")}`, backgroundColor: color("panel") };

export function HomeImage({ language }: { language: Language }) {
  return (
    <Desk>
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: "52px 64px 40px" }}>
        <div style={{ ...title, display: "flex", fontSize: 92, maxWidth: 900 }}>{profile.name}</div>
        <div style={{ ...muted, display: "flex", marginTop: 24 }}>{bio[language].introduction}</div>
        <div style={{ ...panel, display: "flex", alignSelf: "center", gap: 18, marginTop: "auto", padding: 16, borderRadius: 30 }}>
          {apps.filter((app) => !("dock" in app)).map(({ id }) => (
            <div key={id} style={{ display: "flex", borderRadius: 18, overflow: "hidden" }}>{painted(AppIcon({ id }), 80)}</div>
          ))}
        </div>
      </div>
    </Desk>
  );
}

// The project's illustration in one of the site's windows.
export function ProjectImage({ project }: { project: Project }) {
  return (
    <Desk>
      <div style={{ display: "flex", flexGrow: 1, alignItems: "center", justifyContent: "space-between", padding: "0 64px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 430 }}>
          <div style={{ display: "flex", fontSize: 24, color: color("accent") }}>{project.category}</div>
          <div style={{ ...title, display: "flex", marginTop: 18, fontSize: 64 }}>{project.title}</div>
          <div style={{ ...muted, display: "flex", marginTop: 28, fontSize: 24 }}>{profile.name}</div>
        </div>
        <div style={{ ...panel, display: "flex", flexDirection: "column", width: 602, borderRadius: 18, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", height: 48, padding: "0 20px" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: color("art-clay") }} />
          </div>
          {painted(ProjectArt({ slug: project.slug }), 600, 338)}
        </div>
      </div>
    </Desk>
  );
}
