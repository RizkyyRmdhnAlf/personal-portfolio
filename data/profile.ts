import type { ProjectFilterCategory } from "@/types/project";

type Profile = {
  name: string;
  shortName: string;
  location?: string;
  // IANA time zone and its local abbreviation, used for the local time display.
  timeZone: string;
  timeZoneLabel: string;
  introduction: string;
  biography: string[];
  about: string[];
  // Longer first-person introduction for the About page.
  story: string[];
  education: {
    university: string;
    field: string;
    startYear: number;
  };
  // Each interest links to archive projects in the same filter group.
  interests: { label: string; projectCategory: ProjectFilterCategory }[];
  portrait: { src: string; alt: string; width: number; height: number };
  aboutImage: { src: string; alt: string };
  githubUrl?: string;
  linkedinUrl?: string;
  email?: string;
  // The PDF in public/. Its links appear once the file is there.
  resume?: string;
};

const shortName = "Rizky";
const name = `${shortName} Ramadhan Alfarizi`;
const country = "Indonesia";
const education = {
  university: "Universitas Jambi",
  field: "Informatics",
  startYear: 2024,
};

export const profile: Profile = {
  name,
  shortName,
  location: `Jambi, ${country}`,
  timeZone: "Asia/Jakarta",
  timeZoneLabel: "WIB",
  education,
  introduction: `${education.field} student / ${country}`,
  biography: [
    `I'm an ${education.field} student at ${education.university} with an interest in software development, data, and technology.`,
    "I use this space to share my projects, experiences, and what I'm currently learning.",
  ],
  about: [
    `I'm ${shortName}, an ${education.field} student at ${education.university}.`,
    "Most of my time is spent working on university projects, exploring software development, and learning about different areas of computing.",
    "Outside of coursework, I'm involved in student organizations, where I get to work with people, organize activities, and learn about teamwork.",
  ],
  story: [
    `I study ${education.field} at ${education.university}. I started in ${education.startYear}, and a lot of my learning happens through course projects.`,
    "Those projects have gone in different directions: a Laravel platform built with a three-person team, an RFID door lock running on an ESP32, a Tableau dashboard built on BPS workforce data, and an OCR project on AWS EC2.",
    "Outside of class, I'm part of HMIF, the Informatics student association. I currently head its PSDA division, where I help run student development programs and activities.",
  ],
  interests: [
    { label: "Software Development", projectCategory: "web" },
    { label: "Data & Visualization", projectCategory: "data" },
    { label: "Internet of Things", projectCategory: "iot" },
    { label: "Cloud Computing", projectCategory: "cloud" },
  ],
  portrait: {
    src: "/images/profile/portrait.webp",
    alt: `Portrait of ${name} outdoors`,
    width: 728,
    height: 1296,
  },
  aboutImage: { src: "/images/profile/about.webp", alt: `Portrait of ${name}` },
  githubUrl: "https://github.com/RizkyyRmdhnAlf",
  resume: "/cv.pdf",
};

const channels = [
  { label: "GitHub", href: profile.githubUrl },
  { label: "LinkedIn", href: profile.linkedinUrl },
  { label: "Email", href: profile.email && `mailto:${profile.email}` },
] as const;

export const socialLinks = channels.flatMap(({ label, href }) =>
  href ? [{ label, href }] : [],
);
