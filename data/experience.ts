import { profile } from "@/data/profile";
import type { Experience } from "@/types/experience";

const { university, field, startYear } = profile.education;

export const experiences: readonly Experience[] = [
  {
    id: "hmif-psda",
    title: "Head of PSDA Division",
    organization: `HMIF \u2014 ${university}`,
    category: "Organization",
    startDate: 2026,
    featured: true,
    description:
      "Coordinating student development programs, organizing activities, and working with division members.",
    responsibilities: [
      "Student development programs",
      "Internal coordination",
      "Event planning",
      "Team collaboration",
    ],
    activities: [
      "IForia student orientation",
      "Malam Keakraban",
      "Internal forums",
      "Student capacity development",
    ],
    image: "/images/experience/hmif/cover.webp",
    imageAlt: "HMIF at Universitas Jambi",
    documentation: [
      {
        image: "/images/experience/hmif/iforia.webp",
        imageAlt: "IForia student orientation at Universitas Jambi",
      },
      {
        image: "/images/experience/hmif/makrab.webp",
        imageAlt: "HMIF Malam Keakraban gathering",
      },
    ],
  },
  {
    id: "educonnect-team",
    title: "Software Development Team Member",
    organization: "EduConnect",
    category: "Academic Project",
    startDate: 2026,
    description:
      "Worked in a three-person team to develop an educational platform using Laravel and Scrum.",
    skills: ["Team collaboration", "Git and GitHub", "Scrum", "Software development"],
    relatedProject: "educonnect",
  },
  {
    id: "informatics",
    title: `${field} Student`,
    organization: university,
    category: "Education",
    startDate: startYear,
    endDate: "Present",
    description:
      "Learning software development, computing fundamentals, data analysis, and emerging technologies.",
  },
];
