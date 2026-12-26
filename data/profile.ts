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
  // Where the weather on the desk is from. The city, not an address.
  coordinates: { latitude: number; longitude: number };
  education: { university: string; startYear: number };
  // Each interest links to archive projects in the same filter group.
  interests: { label: string; projectCategory: ProjectFilterCategory }[];
  portrait: { src: string; width: number; height: number };
  aboutImage: { src: string };
  githubUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  email?: string;
  // The PDF in public/. Its links appear once the file is there.
  resume?: string;
};

// Written per language.
type Bio = {
  field: string;
  introduction: string;
  // What the owner is open to right now. Left out everywhere while it is empty.
  status?: string;
  biography: string[];
  about: string[];
  // Longer first-person introduction for the About page.
  story: string[];
  portraitAlt: string;
  aboutImageAlt: string;
};

// One line of the note on the desk. Only `word`, a part of `text`, can be clicked: it opens `href`,
// or the search when there is none.
export type NoteLine = {
  text: string;
  word?: string;
  href?: string;
  // Shown only where it is true: with a mouse or trackpad, or where widgets can be moved.
  where?: "mouse" | "desk";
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
  coordinates: { latitude: -1.61, longitude: 103.61 },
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
  linkedinUrl: "https://www.linkedin.com/in/rizky-ramadhan-alfarizi-389894314/",
  instagramUrl: "https://www.instagram.com/rzkyrmdhnalf/",
  email: "rizkyramadhanalfarizi8@gmail.com",
  resume: "/cv.pdf",
};

export const bio = content<Bio>({
  field: { en: "Informatics", id: "Informatika" },
  introduction: { en: `Informatics student / ${country}`, id: `Mahasiswa Informatika / ${country}` },
  status: { en: "Open to internships", id: "Terbuka untuk magang" },
  biography: [
    {
      en: `I'm an Informatics student at ${university}. I build web apps with Laravel, and my course projects have also taken me into an RFID door lock, a data dashboard, and OCR on AWS.`,
      id: `Saya mahasiswa Informatika di ${university}. Saya membuat aplikasi web dengan Laravel, dan proyek kuliah juga membawa saya ke kunci pintu RFID, dashboard data, dan OCR di AWS.`,
    },
    {
      en: "Outside class, I head the PSDA division at HMIF, the Informatics student association, where I help run student development programs.",
      id: "Di luar kelas, saya memimpin divisi PSDA di HMIF, himpunan mahasiswa Informatika, dan membantu menjalankan program pengembangan mahasiswa.",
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
      en: `I started Informatics in ${startYear}, and course projects are where I learn the most. I like that each one starts with something I haven't used before.`,
      id: `Saya mulai kuliah Informatika pada ${startYear}, dan saya paling banyak belajar dari proyek kuliah. Saya suka karena setiap proyek dimulai dengan sesuatu yang belum pernah saya pakai.`,
    },
    {
      en: "EduConnect has taught me the most so far. Three of us built it in Laravel, kept the code on GitHub, and planned our work in Jira using Scrum. I learned as much about working in a team as about writing code.",
      id: "Sejauh ini, EduConnect yang paling banyak mengajari saya. Kami bertiga membuatnya dengan Laravel, menyimpan kodenya di GitHub, dan merencanakan pekerjaan di Jira dengan Scrum. Saya belajar tentang kerja tim sama banyaknya dengan menulis kode.",
    },
    {
      en: "This site is my current project. I'm using it to learn Next.js and TypeScript.",
      id: "Situs ini proyek saya saat ini. Saya memakainya untuk belajar Next.js dan TypeScript.",
    },
  ],
  portraitAlt: { en: `Portrait of ${name} outdoors`, id: `Foto ${name} di luar ruangan` },
  aboutImageAlt: { en: `Portrait of ${name}`, id: `Foto ${name}` },
});

// What the owner is building now. It comes first in "Currently working on", also when GitHub is down.
export const currentWork = content<{ title: string; description: string; repository: string }>({
  title: { en: "This portfolio", id: "Portofolio ini" },
  description: {
    en: "Built with Next.js and TypeScript",
    id: "Dibuat dengan Next.js dan TypeScript",
  },
  // Its repository on GitHub, left out of the list below it.
  repository: "personal-portfolio",
});

export const welcomeNote = content<readonly NoteLine[]>([
  { text: { en: `Hi, I'm ${shortName}. Welcome!`, id: `Hai, saya ${shortName}. Selamat datang!` } },
  { text: { en: "In a hurry? Open Summary.", id: "Buru-buru? Buka Ringkasan." }, word: { en: "Summary", id: "Ringkasan" }, href: "/ringkasan" },
  { text: { en: "Curious? Start with EduConnect.", id: "Penasaran? Mulai dari EduConnect." }, word: "EduConnect", href: "/projects/educonnect" },
  { text: { en: "Love shortcuts? Press Ctrl+K.", id: "Suka pintasan? Tekan Ctrl+K." }, word: "Ctrl+K", where: "mouse" },
  { text: { en: "Drag things around. You can't break anything.", id: "Geser saja semuanya. Tidak akan ada yang rusak." }, where: "desk" },
]);

const account = (url?: string) => url && new URL(url).pathname.replaceAll("/", "");

export const githubLogin = account(profile.githubUrl);
const instagram = account(profile.instagramUrl);

// `name` is what visitors see in place of the address.
const channels = [
  { label: "Email", name: profile.email, href: profile.email && `mailto:${profile.email}` },
  { label: "LinkedIn", name: profile.name, href: profile.linkedinUrl },
  { label: "GitHub", name: githubLogin, href: profile.githubUrl },
  { label: "Instagram", name: instagram && `@${instagram}`, href: profile.instagramUrl },
] as const;

export type SocialLink = { label: (typeof channels)[number]["label"]; name: string; href: string };

export const socialLinks: SocialLink[] = channels.flatMap(({ label, name, href }) =>
  name && href ? [{ label, name, href }] : [],
);

// For the CV, the footer below it, and search engines.
export const professionalLinks = socialLinks.filter(({ label }) => label !== "Instagram");
