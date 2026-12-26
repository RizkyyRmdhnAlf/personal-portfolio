import { bio, profile } from "@/data/profile";
import { content, type Language, type Pair } from "@/lib/language";
import type { Experience, ExperienceCategory } from "@/types/experience";

const { university, startYear } = profile.education;

export const experienceCategories: Readonly<Record<ExperienceCategory, Pair>> = {
  "Organization": { en: "Organization", id: "Organisasi" },
  "Academic Project": { en: "Academic Project", id: "Proyek Akademik" },
  "Education": { en: "Education", id: "Pendidikan" },
  "Professional": { en: "Professional", id: "Profesional" },
};

export const experiences = content<readonly Experience[]>([
  {
    id: "hmif-psda",
    title: { en: "Head of PSDA Division", id: "Kepala Divisi PSDA" },
    organization: `HMIF \u2014 ${university}`,
    short: { title: { en: "Head of PSDA", id: "Kepala PSDA" }, organization: "HMIF" },
    category: "Organization",
    startDate: 2026,
    featured: true,
    description: {
      en: "Coordinating student development programs, organizing activities, and working with division members.",
      id: "Mengoordinasikan program pengembangan mahasiswa, menyelenggarakan kegiatan, dan bekerja sama dengan anggota divisi.",
    },
    responsibilities: [
      { en: "Student development programs", id: "Program pengembangan mahasiswa" },
      { en: "Internal coordination", id: "Koordinasi internal" },
      { en: "Event planning", id: "Perencanaan acara" },
      { en: "Team collaboration", id: "Kerja sama tim" },
    ],
    activities: [
      { en: "IForia student orientation", id: "Orientasi mahasiswa IForia" },
      "Malam Keakraban",
      { en: "Internal forums", id: "Forum internal" },
      { en: "Student capacity development", id: "Pengembangan kapasitas mahasiswa" },
    ],
    image: "/images/experience/hmif/cover.webp",
    imageAlt: { en: "HMIF at Universitas Jambi", id: "HMIF di Universitas Jambi" },
    documentation: [
      {
        image: "/images/experience/hmif/iforia.webp",
        imageAlt: {
          en: "IForia student orientation at Universitas Jambi",
          id: "Orientasi mahasiswa IForia di Universitas Jambi",
        },
      },
      {
        image: "/images/experience/hmif/makrab.webp",
        imageAlt: { en: "HMIF Malam Keakraban gathering", id: "Acara Malam Keakraban HMIF" },
      },
    ],
  },
  {
    id: "educonnect-team",
    title: { en: "Software Development Team Member", id: "Anggota Tim Software Development" },
    organization: "EduConnect",
    category: "Academic Project",
    startDate: 2026,
    description: {
      en: "Worked in a three-person team to develop an educational platform using Laravel and Scrum.",
      id: "Bekerja dalam tim tiga orang untuk mengembangkan platform pendidikan dengan Laravel dan Scrum.",
    },
    skills: [
      { en: "Team collaboration", id: "Kerja sama tim" },
      { en: "Git and GitHub", id: "Git dan GitHub" },
      "Scrum",
      "Software development",
    ],
    relatedProject: "educonnect",
  },
  {
    id: "informatics",
    title: { en: `${bio.en.field} Student`, id: `Mahasiswa ${bio.id.field}` },
    organization: university,
    category: "Education",
    startDate: startYear,
    endDate: "Present",
    description: {
      en: "Learning software development, computing fundamentals, data analysis, and emerging technologies.",
      id: "Mempelajari pengembangan perangkat lunak, dasar-dasar komputasi, analisis data, dan teknologi baru.",
    },
  },
]);

// The current role in an organization, for the facts in About and the profile widget.
export const currentRole = (language: Language) =>
  experiences[language].find(({ category, endDate }) =>
    category === "Organization" && (endDate === undefined || endDate === "Present"));
