import { apps } from "@/data/apps";
import { experiences } from "@/data/experience";
import { profile, socialLinks } from "@/data/profile";
import { projectHref, projects } from "@/data/projects";
import { technologies } from "@/data/technologies";

// A simulated shell over the portfolio data. It only looks things up; nothing is executed.

export type Line = { text: string; label?: string; href?: string; tone?: "muted" | "error" | "strong"; art?: boolean };
export type Summary = { events: string | null; repositories: { name: string; url: string; language: string | null }[] };
export type Folder = "~" | "~/projects";
export type Context = { github: Summary; folder: Folder; theme: string; screen: string };
export type Output = {
  lines: Line[];
  clear?: boolean;
  theme?: "light" | "dark" | "system";
  folder?: Folder;
  // A path on this site to open.
  open?: string;
};

export const commands = {
  help: "List the available commands",
  about: "A short introduction",
  projects: "List projects, or show one: projects educonnect",
  open: "Open a project or an app: open educonnect",
  skills: "Technologies, grouped by category",
  education: "Where and what I study",
  experience: "Organizations and teamwork",
  github: "Recent public activity",
  contact: "Ways to reach me",
  ls: "List files and folders",
  cd: "Change folder: cd projects, cd ..",
  cat: "Read a file: cat about.txt",
  whoami: "Show who this workspace belongs to",
  neofetch: "A summary of this system",
  theme: "Change the theme: theme light, dark, or system",
  clear: "Clear the screen",
} as const;

type Command = keyof typeof commands;
type Handler = (argument: string, context: Context) => Output;
const themes = ["light", "dark", "system"] as const;
const muted = (text: string): Line => ({ text, tone: "muted" });
const failure = (text: string): Output => ({ lines: [{ text, tone: "error" }] });

const findProject = (name: string) => projects.find(({ slug, title }) => slug === name || title.toLowerCase() === name);

function showProject(name: string): Output | undefined {
  const project = findProject(name);
  return project && {
    lines: [
      { text: project.title, tone: "strong" },
      { text: project.shortDescription },
      ...(project.technologies ? [{ label: "stack", text: project.technologies.join(", ") }] : []),
      { text: "Open the case study", href: projectHref(project) },
    ],
  };
}

const handlers: Record<Command, Handler> = {
  help: () => ({
    lines: [
      ...Object.entries(commands).map(([label, text]) => ({ label, text })),
      muted("Up and Down recall commands. Tab completes them."),
    ],
  }),
  whoami: () => ({ lines: [{ text: profile.name, tone: "strong" }, { text: profile.introduction }] }),
  about: () => ({ lines: [...profile.story.map((text) => ({ text })), { text: "Read more in About", href: "/about" }] }),
  projects: (argument) => {
    if (argument) return showProject(argument) ?? failure(`No project named "${argument}". Type projects to list them.`);
    return {
      lines: [
        ...projects.map((project) => ({ label: project.slug, text: project.title, href: projectHref(project) })),
        muted("Type projects followed by a name for details, or open and a name to open it."),
      ],
    };
  },
  open: (argument) => {
    if (!argument) return { lines: [muted("Usage: open followed by a project or an app, such as open educonnect")] };
    const name = argument.replace(/^(~\/)?projects\/(?=.)/, "").replace(/\.txt$/, "");
    const project = findProject(name);
    const app = apps.find(({ id, label }) => id === name || label.toLowerCase() === name);
    if (!project && !app) return failure(`Nothing called "${argument}" to open. Type projects or help.`);
    return { lines: [{ text: `Opening ${project?.title ?? app?.label}.` }], open: project ? projectHref(project) : app?.href };
  },
  skills: () => ({
    lines: Object.entries(Object.groupBy(technologies, ({ category }) => category)).map(([label, group]) => ({
      label: label.toLowerCase(),
      text: group?.map(({ name }) => name).join(", ") ?? "",
    })),
  }),
  education: () => {
    const { university, field, startYear } = profile.education;
    return { lines: [{ text: university, tone: "strong" }, { text: `${field}, ${startYear} to present` }] };
  },
  experience: () => ({
    lines: [
      ...experiences.map(({ title, organization, startDate }) => ({ label: String(startDate), text: `${title}, ${organization}` })),
      { text: "Read more in Experience", href: "/experience" },
    ],
  }),
  github: (_, { github: { events, repositories } }) => ({
    lines: [
      events ? { text: events } : muted("GitHub activity is unavailable right now."),
      ...repositories.map(({ name, url, language }) => ({ label: language ?? "repository", text: name, href: url })),
      { text: "See the details in GitHub", href: "/github" },
    ],
  }),
  contact: () => ({
    lines: [
      ...socialLinks.map(({ label, href }) => ({ label: label.toLowerCase(), text: href.replace(/^(https?:\/\/|mailto:)/, ""), href })),
      ...(profile.location ? [{ label: "location", text: profile.location }] : []),
    ],
  }),
  ls: (argument, { folder }) => {
    const path = resolve(argument, folder);
    if (path === "") {
      return {
        lines: [
          { label: "projects/", text: `${projects.length} projects` },
          ...Object.entries(files).map(([label, name]) => ({ label, text: commands[name] })),
        ],
      };
    }
    if (path === "projects") return { lines: projects.map(({ slug, title }) => ({ label: `${slug}.txt`, text: title })) };
    return failure(`ls: ${argument}: no such folder`);
  },
  cd: (argument, { folder }) => {
    const path = argument ? resolve(argument, folder) : "";
    if (path === "") return { lines: [], folder: "~" };
    if (path === "projects") return { lines: [], folder: "~/projects" };
    return failure(`cd: ${argument}: no such folder`);
  },
  cat: (argument, context) => {
    if (!argument) return { lines: [muted("Usage: cat followed by a file. Type ls to see them.")] };
    const path = resolve(argument, context.folder);
    if (path === "" || path === "projects") return failure(`cat: ${argument}: is a folder`);
    if (Object.hasOwn(files, path)) return handlers[files[path as keyof typeof files]]("", context);
    const slug = /^projects\/(.+)\.txt$/.exec(path)?.[1];
    return (slug && showProject(slug)) || failure(`cat: ${argument}: no such file`);
  },
  neofetch: (_, { theme, screen }) => ({
    lines: [
      { text: " ____\n|  _ \\\n| |_) |\n|  _ <\n|_| \\_\\", art: true },
      { text: "visitor@rizky-os", tone: "strong" },
      { label: "owner", text: profile.name },
      { label: "studying", text: `${profile.education.field}, ${profile.education.university}` },
      ...(profile.location ? [{ label: "location", text: `${profile.location} (${profile.timeZoneLabel})` }] : []),
      { label: "projects", text: String(projects.length) },
      { label: "technologies", text: String(technologies.length) },
      { label: "theme", text: theme },
      { label: "screen", text: screen },
    ],
  }),
  theme: (argument) => {
    const theme = themes.find((value) => value === argument);
    return theme
      ? { lines: [{ text: `Theme set to ${theme}.` }], theme }
      : { lines: [{ text: "Usage: theme light, theme dark, or theme system", tone: argument ? "error" : "muted" }] };
  },
  clear: () => ({ lines: [], clear: true }),
};

// Each file in the home folder shows the output of one command.
const files = {
  "about.txt": "about",
  "contact.txt": "contact",
  "education.txt": "education",
  "experience.txt": "experience",
  "skills.txt": "skills",
} as const satisfies Record<string, Command>;

// A path relative to the home folder, without a trailing slash. Home itself is "".
function resolve(path: string, folder: Folder) {
  const parts = path.startsWith("~") || path.startsWith("/") || folder === "~" ? [] : ["projects"];
  for (const part of path.replace(/^~/, "").split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

export function run(input: string, context: Context): Output {
  const [name = "", ...rest] = input.trim().toLowerCase().split(/\s+/);
  if (!name) return { lines: [] };
  if (!Object.hasOwn(handlers, name)) return failure(`${name}: command not found. Type help to see what's available.`);
  return handlers[name as Command](rest.join(" "), context);
}

function completions(command: string, folder: Folder): string[] {
  const slugs = projects.map(({ slug }) => slug);
  const documents = slugs.map((slug) => `${slug}.txt`);
  switch (command) {
    case "projects": return slugs;
    case "open": return [...slugs, ...apps.map(({ id }) => id)];
    case "theme": return [...themes];
    case "cd":
    case "ls": return folder === "~" ? ["projects/"] : ["../"];
    case "cat": return folder === "~" ? [...Object.keys(files), ...documents.map((name) => `projects/${name}`)] : documents;
    default: return [];
  }
}

// Extends the input as far as every match agrees, or returns undefined when nothing can be added.
export function complete(input: string, folder: Folder) {
  const [command, argument] = input.toLowerCase().trimStart().split(/\s+/, 2);
  const typed = argument ?? command;
  const [first, ...others] = (argument === undefined ? Object.keys(commands) : completions(command, folder))
    .filter((option) => option.startsWith(typed));
  if (!typed || !first) return undefined;
  let length = first.length;
  for (const other of others) while (!other.startsWith(first.slice(0, length))) length--;
  if (length === typed.length) return undefined;
  const completed = first.slice(0, length);
  return argument === undefined ? completed : `${command} ${completed}`;
}
