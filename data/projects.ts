import type { Project, ProjectFilterCategory } from "@/types/project";

// Display order of the archive filters. Only groups used by a project are shown.
export const projectFilterLabels: Readonly<Record<ProjectFilterCategory, string>> = {
  web: "Web",
  iot: "IoT",
  data: "Data",
  cloud: "Cloud",
};

export const projects: readonly Project[] = [
  {
    id: 1,
    slug: "educonnect",
    title: "EduConnect",
    shortDescription: "An educational platform connecting learning spaces, students, and volunteers.",
    category: "Full-stack Development",
    filterCategory: "web",
    technologies: ["Laravel", "PHP", "MySQL"],
    methodologies: ["Scrum"],
    coverImage: "/images/projects/educonnect/cover.webp",
    featured: true,
  },
  {
    id: 2,
    slug: "smart-parking",
    title: "Smart Parking QRIS",
    shortDescription: "A parking management project with QRIS payment integration.",
    category: "Web Development",
    filterCategory: "web",
    coverImage: "/images/projects/smart-parking/cover.webp",
    featured: false,
  },
  {
    id: 3,
    slug: "automatic-door-lock",
    title: "Automatic Door Lock",
    shortDescription: "An RFID-based door access control project using ESP32.",
    category: "Internet of Things",
    filterCategory: "iot",
    technologies: ["RFID", "ESP32"],
    coverImage: "/images/projects/automatic-door-lock/cover.webp",
    featured: false,
  },
  {
    id: 4,
    slug: "jambi-workforce-dashboard",
    title: "Jambi Workforce Dashboard",
    shortDescription: "An interactive dashboard exploring workforce welfare indicators in Jambi Province.",
    category: "Data Visualization",
    filterCategory: "data",
    coverImage: "/images/projects/jambi-workforce/cover.webp",
    featured: false,
  },
  {
    id: 5,
    slug: "ocr-kpu-jambi",
    title: "OCR KPU Jambi",
    shortDescription: "An academic project exploring election document processing and data extraction using OCR.",
    category: "Cloud Computing",
    filterCategory: "cloud",
    coverImage: "/images/projects/ocr-kpu-jambi/cover.webp",
    featured: false,
  },
];
