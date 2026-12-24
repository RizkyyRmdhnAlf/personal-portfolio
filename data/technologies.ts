import type { Pair } from "@/lib/language";
import type { Technology, TechnologyCategory } from "@/types/technology";

export const technologyCategories: Readonly<Record<TechnologyCategory, Pair>> = {
  "Programming Languages": { en: "Programming Languages", id: "Bahasa Pemrograman" },
  "Web Development": { en: "Web Development", id: "Web Development" },
  "Database": { en: "Database", id: "Database" },
  "Data Science and Visualization": { en: "Data Science and Visualization", id: "Data Science dan Visualisasi" },
  "Cloud and Infrastructure": { en: "Cloud and Infrastructure", id: "Cloud dan Infrastruktur" },
  "Big Data and Parallel Computing": { en: "Big Data and Parallel Computing", id: "Big Data dan Komputasi Paralel" },
  "Internet of Things": { en: "Internet of Things", id: "Internet of Things" },
  "Development Tools": { en: "Development Tools", id: "Development Tools" },
  "Development Methodology": { en: "Development Methodology", id: "Metodologi Pengembangan" },
};

export const technologies: readonly Technology[] = [
  { id: "php", name: "PHP", category: "Programming Languages", relatedProjects: ["educonnect"] },
  { id: "javascript", name: "JavaScript", category: "Programming Languages" },
  { id: "typescript", name: "TypeScript", category: "Programming Languages" },
  { id: "html", name: "HTML", category: "Web Development" },
  { id: "css", name: "CSS", category: "Web Development" },
  { id: "react", name: "React", category: "Web Development" },
  { id: "nextjs", name: "Next.js", category: "Web Development" },
  { id: "laravel", name: "Laravel", category: "Web Development", relatedProjects: ["educonnect"] },
  { id: "tailwind-css", name: "Tailwind CSS", category: "Web Development" },
  { id: "mysql", name: "MySQL", category: "Database", relatedProjects: ["educonnect"] },
  { id: "esp32", name: "ESP32", category: "Internet of Things", relatedProjects: ["automatic-door-lock"] },
  { id: "git", name: "Git", category: "Development Tools", relatedProjects: ["educonnect"] },
  { id: "github", name: "GitHub", category: "Development Tools", relatedProjects: ["educonnect"] },
  { id: "scrum", name: "Scrum", category: "Development Methodology", relatedProjects: ["educonnect"] },
];
