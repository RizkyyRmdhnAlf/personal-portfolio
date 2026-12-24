import { apps } from "@/data/apps";
import { projectHref, projects } from "@/data/projects";

// Every address of the site. They are the same in both languages.
export const paths = [...apps.map(({ href }) => href), "/ringkasan", ...projects.en.map(projectHref)];
