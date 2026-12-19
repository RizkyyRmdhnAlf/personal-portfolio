import type { Technology } from "@/types/technology";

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
