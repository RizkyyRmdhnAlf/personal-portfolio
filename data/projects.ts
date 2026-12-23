import type { Project, ProjectFilterCategory } from "@/types/project";

// Display order of the archive filters. Only groups used by a project are shown.
export const projectFilterLabels: Readonly<Record<ProjectFilterCategory, string>> = {
  web: "Web",
  iot: "IoT",
  data: "Data",
  cloud: "Cloud",
};

// Case study fields hold confirmed information only. Leave a field out until it is verified.
// Gallery images live in the project's image folder, for example screenshot-01.webp.
export const projects: readonly Project[] = [
  {
    id: 1,
    slug: "educonnect",
    title: "EduConnect",
    shortDescription: "An educational platform connecting learning spaces, students, and volunteers.",
    category: "Full-stack Development",
    filterCategory: "web",
    projectType: "University software engineering project",
    teamSize: 3,
    technologies: ["Laravel", "PHP", "MySQL"],
    tools: ["GitHub", "Jira"],
    methodologies: ["Scrum"],
    coverImage: "/images/projects/educonnect/cover.webp",
    featured: true,
    overview: [
      "EduConnect is a Laravel-based educational platform built for a university software engineering course. It brings learning spaces, students, and volunteers together in one place.",
      "I worked on it as one of three team members.",
    ],
    developmentProcess: [
      "The team worked in Scrum. We kept the code on GitHub and planned and tracked our tasks in Jira.",
    ],
    keyFeatures: [
      { title: "Learning space directory" },
      { title: "Educational needs reporting" },
      { title: "Volunteer features" },
      { title: "Role-based access" },
    ],
  },
  {
    id: 2,
    slug: "smart-parking",
    title: "Smart Parking QRIS",
    shortDescription: "A parking management project with QRIS payment integration.",
    category: "Web Development",
    filterCategory: "web",
    projectType: "Academic project",
    status: "Payments tested in the Midtrans Sandbox",
    technologies: ["Laravel", "QRIS", "Midtrans Sandbox"],
    coverImage: "/images/projects/smart-parking/cover.webp",
    featured: false,
    overview: [
      "Smart Parking QRIS is an academic parking management project built with Laravel.",
      "Payments use QRIS through Midtrans. The integration runs in the Midtrans Sandbox, a testing environment, so it does not process real transactions.",
    ],
    keyFeatures: [
      { title: "Parking management" },
      {
        title: "QRIS payments",
        description: "Integrated with Midtrans and tested in its sandbox environment.",
      },
    ],
  },
  {
    id: 3,
    slug: "automatic-door-lock",
    title: "Automatic Door Lock",
    shortDescription: "An RFID-based door access control project using ESP32.",
    category: "Internet of Things",
    filterCategory: "iot",
    projectType: "Internet of Things project",
    technologies: ["ESP32", "RFID", "Relay"],
    coverImage: "/images/projects/automatic-door-lock/cover.webp",
    featured: false,
    overview: [
      "Automatic Door Lock is an RFID-based access control project built around an ESP32 microcontroller.",
    ],
    approach: [
      "An RFID reader provides the input, the ESP32 handles the access control logic, and a relay switches the locking mechanism.",
    ],
  },
  {
    id: 4,
    slug: "jambi-workforce-dashboard",
    title: "Jambi Workforce Dashboard",
    shortDescription: "An interactive dashboard exploring workforce welfare indicators in Jambi Province.",
    category: "Data Visualization",
    filterCategory: "data",
    projectType: "Data visualization project",
    technologies: ["Tableau"],
    coverImage: "/images/projects/jambi-workforce/cover.webp",
    featured: false,
    overview: [
      "Jambi Workforce Dashboard is an interactive Tableau dashboard about workforce welfare indicators in Jambi Province.",
    ],
    approach: [
      "The dashboard uses data from BPS (Statistics Indonesia) covering 2015 to 2022.",
    ],
  },
  {
    id: 5,
    slug: "ocr-kpu-jambi",
    title: "OCR KPU Jambi",
    shortDescription: "An academic project exploring election document processing and data extraction using OCR.",
    category: "Cloud Computing",
    filterCategory: "cloud",
    projectType: "Academic cloud computing project",
    status: "Experimental",
    technologies: ["AWS EC2", "OCR"],
    coverImage: "/images/projects/ocr-kpu-jambi/cover.webp",
    featured: false,
    overview: [
      "OCR KPU Jambi is an academic cloud computing project that explored extracting data from election documents with optical character recognition. Processing ran on AWS EC2.",
      "The extracted data is experimental output from coursework. It is not an official or verified election result.",
    ],
    challenges: [
      { challenge: "Processing a large number of document images." },
    ],
  },
];

// Featured projects first, then the archive order.
export const pinnedProjects = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  return {
    previous: index > 0 ? projects[index - 1] : undefined,
    next: index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined,
  };
}

export const projectHref = (project: Pick<Project, "slug">) => `/projects/${project.slug}`;
