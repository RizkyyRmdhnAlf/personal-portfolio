import { content } from "@/lib/language";
import type { ProjectFilterCategory } from "@/types/project";

// The same in every language.
type Profile = {
  name: string;
  shortName: string;
  location?: string;
  // IANA time zone and its local abbreviation, used for the local time display.
  timeZone: string;
  timeZoneLabel: string;
  education: { university: string; startYear: number };
  // Each interest links to archive projects in the same filter group.
  interests: { label: string; projectCategory: ProjectFilterCategory }[];
  portrait: { src: string; width: number; height: number };
  aboutImage: { src: string };
  githubUrl?: string;
  linkedinUrl?: string;
  email?: string;
  // The PDF in public/. Its links appear once the file is there.
  resume?: string;
};

// Written per language.
type Bio = {
  field: string;
  introduction: string;
  biography: string[];
  about: string[];
  // Longer first-person introduction for the About page.
  story: string[];
  portraitAlt: string;
  aboutImageAlt: string;
};

const shortName = "Rizky";
const name = `${shortName} Ramadhan Alfarizi`;
const country = "Indonesia";
const university = "Universitas Jambi";
const startYear = 2024;

export const profile: Profile = {
  name,
  shortName,
  location: `Jambi, ${country}`,
  timeZone: "Asia/Jakarta",
  timeZoneLabel: "WIB",
  education: { university, startYear },
  interests: [
    { label: "Software Development", projectCategory: "web" },
    { label: "Data & Visualization", projectCategory: "data" },
    { label: "Internet of Things", projectCategory: "iot" },
    { label: "Cloud Computing", projectCategory: "cloud" },
  ],
  portrait: { src: "/images/profile/portrait.webp", width: 728, height: 1296 },
  aboutImage: { src: "/images/profile/about.webp" },
  githubUrl: "https://github.com/RizkyyRmdhnAlf",
  resume: "/cv.pdf",
};

export const bio = content<Bio>({
  field: { en: "Informatics", id: "Informatika" },
  introduction: { en: `Informatics student / ${country}`, id: `Mahasiswa Informatika / ${country}` },
  biography: [
    {
      en: `I'm an Informatics student at ${university} with an interest in software development, data, and technology.`,
      id: `Saya mahasiswa Informatika di ${university} yang tertarik pada pengembangan perangkat lunak, data, dan teknologi.`,
    },
    {
      en: "I use this space to share my projects, experiences, and what I'm currently learning.",
      id: "Di sini saya membagikan proyek, pengalaman, dan hal-hal yang sedang saya pelajari.",
    },
  ],
  about: [
    {
      en: `I'm ${shortName}, an Informatics student at ${university}.`,
      id: `Saya ${shortName}, mahasiswa Informatika di ${university}.`,
    },
    {
      en: "Most of my time is spent working on university projects, exploring software development, and learning about different areas of computing.",
      id: "Sebagian besar waktu saya dipakai untuk mengerjakan proyek kuliah, mendalami pengembangan perangkat lunak, dan mempelajari berbagai bidang komputasi.",
    },
    {
      en: "Outside of coursework, I'm involved in student organizations, where I get to work with people, organize activities, and learn about teamwork.",
      id: "Di luar perkuliahan, saya aktif di organisasi mahasiswa. Di sana saya bekerja dengan banyak orang, menyelenggarakan kegiatan, dan belajar tentang kerja tim.",
    },
  ],
  story: [
    {
      en: `I study Informatics at ${university}. I started in ${startYear}, and a lot of my learning happens through course projects.`,
      id: `Saya kuliah Informatika di ${university} sejak ${startYear}, dan banyak hal saya pelajari lewat proyek mata kuliah.`,
    },
    {
      en: "Those projects have gone in different directions: a Laravel platform built with a three-person team, an RFID door lock running on an ESP32, a Tableau dashboard built on BPS workforce data, and an OCR project on AWS EC2.",
      id: "Arah proyeknya beragam: platform Laravel yang dibuat bersama tim tiga orang, kunci pintu RFID yang berjalan di ESP32, dashboard Tableau dari data ketenagakerjaan BPS, dan proyek OCR di AWS EC2.",
    },
    {
      en: "Outside of class, I'm part of HMIF, the Informatics student association. I currently head its PSDA division, where I help run student development programs and activities.",
      id: "Di luar kelas, saya bergabung di HMIF, himpunan mahasiswa Informatika. Saat ini saya memimpin divisi PSDA dan membantu menjalankan program serta kegiatan pengembangan mahasiswa.",
    },
  ],
  portraitAlt: { en: `Portrait of ${name} outdoors`, id: `Foto ${name} di luar ruangan` },
  aboutImageAlt: { en: `Portrait of ${name}`, id: `Foto ${name}` },
});

const channels = [
  { label: "GitHub", href: profile.githubUrl },
  { label: "LinkedIn", href: profile.linkedinUrl },
  { label: "Email", href: profile.email && `mailto:${profile.email}` },
] as const;

export const socialLinks = channels.flatMap(({ label, href }) =>
  href ? [{ label, href }] : [],
);
