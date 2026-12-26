import { apps, getApp } from "@/data/apps";
import { experiences } from "@/data/experience";
import { bio, profile, socialLinks } from "@/data/profile";
import { projectHref, projects } from "@/data/projects";
import { songs, youtubeUrl } from "@/data/songs";
import { technologies, technologyCategories } from "@/data/technologies";
import type { Language } from "./language";
import { themes, type ThemeChoice } from "./preference-options";
import { terminalText } from "./text/terminal";

// A simulated shell over the portfolio data. It only looks things up; nothing is executed.

export type Line = { text: string; label?: string; href?: string; tone?: "muted" | "error" | "strong"; art?: boolean };
export type Summary = { events: string | null; repositories: { name: string; url: string; language: string | null }[] };
export type Folder = "~" | "~/projects";
export type Context = { language: Language; github: Summary; folder: Folder; theme: string; screen: string };
export type Output = {
  lines: Line[];
  clear?: boolean;
  theme?: ThemeChoice;
  folder?: Folder;
  // A path on this site to open.
  open?: string;
  // The place in data/songs.ts of a song to play.
  song?: number;
};

export type Command = keyof (typeof terminalText)["en"]["commands"];
const commands = Object.keys(terminalText.en.commands) as Command[];

type Handler = (argument: string, context: Context) => Output;
const muted = (text: string): Line => ({ text, tone: "muted" });
const failure = (text: string): Output => ({ lines: [{ text, tone: "error" }] });

const findProject = (name: string, language: Language) => projects[language].find(({ slug, title }) => slug === name || title.toLowerCase() === name);

function showProject(name: string, language: Language): Output | undefined {
  const project = findProject(name, language);
  return project && {
    lines: [
      { text: project.title, tone: "strong" },
      { text: project.shortDescription },
      ...(project.technologies ? [{ label: "stack", text: project.technologies.join(", ") }] : []),
      { text: terminalText[language].openCaseStudy, href: projectHref(project) },
    ],
  };
}

const handlers: Record<Command, Handler> = {
  help: (_, { language }) => ({
    lines: [
      ...Object.entries(terminalText[language].commands).map(([label, text]) => ({ label, text })),
      muted(terminalText[language].tips),
    ],
  }),
  whoami: (_, { language }) => ({ lines: [{ text: profile.name, tone: "strong" }, { text: bio[language].introduction }] }),
  about: (_, { language }) => ({
    lines: [
      ...bio[language].story.map((text) => ({ text })),
      { text: terminalText[language].readMore(getApp("about").label[language]), href: "/about" },
    ],
  }),
  projects: (argument, { language }) => {
    const text = terminalText[language];
    if (argument) return showProject(argument, language) ?? failure(text.noProject(argument));
    return {
      lines: [
        ...projects[language].map((project) => ({ label: project.slug, text: project.title, href: projectHref(project) })),
        muted(text.projectsHint),
      ],
    };
  },
  open: (argument, { language }) => {
    const text = terminalText[language];
    if (!argument) return { lines: [muted(text.openUsage)] };
    const name = argument.replace(/^(~\/)?projects\/(?=.)/, "").replace(/\.txt$/, "");
    const project = findProject(name, language);
    const app = apps.find(({ id, label }) => id === name || Object.values(label).some((one) => one.toLowerCase() === name));
    if (project) return { lines: [{ text: text.opening(project.title) }], open: projectHref(project) };
    if (app) return { lines: [{ text: text.opening(app.label[language]) }], open: app.href };
    return failure(text.nothingToOpen(argument));
  },
  skills: (_, { language }) => ({
    lines: [...new Set(technologies.map(({ category }) => category))].map((category) => ({
      label: technologyCategories[category][language].toLowerCase(),
      text: technologies.filter((tool) => tool.category === category).map(({ name }) => name).join(", "),
    })),
  }),
  education: (_, { language }) => {
    const { university, startYear } = profile.education;
    return { lines: [{ text: university, tone: "strong" }, { text: `${bio[language].field}, ${terminalText[language].toPresent(startYear)}` }] };
  },
  experience: (_, { language }) => ({
    lines: [
      ...experiences[language].map(({ title, organization, startDate }) => ({ label: String(startDate), text: `${title}, ${organization}` })),
      { text: terminalText[language].readMore(getApp("experience").label[language]), href: "/experience" },
    ],
  }),
  github: (_, { language, github: { events, repositories } }) => ({
    lines: [
      events ? { text: events } : muted(terminalText[language].githubDown),
      ...repositories.map(({ name, url, language: code }) => ({ label: code ?? terminalText[language].repository, text: name, href: url })),
      { text: terminalText[language].githubDetails, href: "/github" },
    ],
  }),
  songs: (argument, { language }) => {
    const text = terminalText[language];
    if (!argument) {
      return {
        lines: [
          ...songs.map((song, index) => ({ label: String(index + 1), text: `${song.title}, ${song.artist}`, href: youtubeUrl(song) })),
          muted(text.songsHint),
        ],
      };
    }
    const song = songs.findIndex(({ title }, index) => String(index + 1) === argument || title.toLowerCase() === argument);
    return song < 0 ? failure(text.noSong(argument)) : { lines: [{ text: text.playing(songs[song].title, songs[song].artist) }], song };
  },
  contact: (_, { language }) => ({
    lines: [
      ...socialLinks.map(({ label, href }) => ({ label: label.toLowerCase(), text: href.replace(/^(https?:\/\/|mailto:)/, ""), href })),
      ...(profile.location ? [{ label: terminalText[language].location, text: profile.location }] : []),
    ],
  }),
  ls: (argument, { folder, language }) => {
    const text = terminalText[language];
    const path = resolve(argument, folder);
    if (path === "") {
      return {
        lines: [
          { label: "projects/", text: text.projectCount(projects[language].length) },
          ...Object.entries(files).map(([label, name]) => ({ label, text: text.commands[name] })),
        ],
      };
    }
    if (path === "projects") return { lines: projects[language].map(({ slug, title }) => ({ label: `${slug}.txt`, text: title })) };
    return failure(`ls: ${argument}: ${text.noFolder}`);
  },
  cd: (argument, { folder, language }) => {
    const path = argument ? resolve(argument, folder) : "";
    if (path === "") return { lines: [], folder: "~" };
    if (path === "projects") return { lines: [], folder: "~/projects" };
    return failure(`cd: ${argument}: ${terminalText[language].noFolder}`);
  },
  cat: (argument, context) => {
    const text = terminalText[context.language];
    if (!argument) return { lines: [muted(text.catUsage)] };
    const path = resolve(argument, context.folder);
    if (path === "" || path === "projects") return failure(`cat: ${argument}: ${text.isFolder}`);
    if (Object.hasOwn(files, path)) return handlers[files[path as keyof typeof files]]("", context);
    const slug = /^projects\/(.+)\.txt$/.exec(path)?.[1];
    return (slug && showProject(slug, context.language)) || failure(`cat: ${argument}: ${text.noFile}`);
  },
  neofetch: (_, { theme, screen, language }) => ({
    lines: [
      { text: " ____\n|  _ \\\n| |_) |\n|  _ <\n|_| \\_\\", art: true },
      { text: "visitor@rizky-os", tone: "strong" },
      { label: terminalText[language].owner, text: profile.name },
      { label: terminalText[language].studying, text: `${bio[language].field}, ${profile.education.university}` },
      ...(profile.location ? [{ label: terminalText[language].location, text: `${profile.location} (${profile.timeZoneLabel})` }] : []),
      { label: terminalText[language].projects, text: String(projects[language].length) },
      { label: terminalText[language].technologies, text: String(technologies.length) },
      { label: terminalText[language].theme, text: theme },
      { label: terminalText[language].screen, text: screen },
    ],
  }),
  theme: (argument, { language }) => {
    const theme = themes.find((value) => value === argument);
    return theme
      ? { lines: [{ text: terminalText[language].themeSet(theme) }], theme }
      : { lines: [{ text: terminalText[language].themeUsage, tone: argument ? "error" : "muted" }] };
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
  if (!Object.hasOwn(handlers, name)) return failure(terminalText[context.language].notFound(name));
  return handlers[name as Command](rest.join(" "), context);
}

function completions(command: string, folder: Folder): string[] {
  const slugs = projects.en.map(({ slug }) => slug);
  const documents = slugs.map((slug) => `${slug}.txt`);
  switch (command) {
    case "projects": return slugs;
    case "open": return [...slugs, ...apps.map(({ id }) => id)];
    case "songs": return songs.map(({ title }) => title.toLowerCase());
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
  const [first, ...others] = (argument === undefined ? commands : completions(command, folder))
    .filter((option) => option.startsWith(typed));
  if (!typed || !first) return undefined;
  let length = first.length;
  for (const other of others) while (!other.startsWith(first.slice(0, length))) length--;
  if (length === typed.length) return undefined;
  const completed = first.slice(0, length);
  return argument === undefined ? completed : `${command} ${completed}`;
}
