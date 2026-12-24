import { content, type Language } from "@/lib/language";
import type { Project, ProjectFilterCategory } from "@/types/project";

// Display order of the archive filters. Only groups used by a project are shown.
export const projectFilterLabels: Readonly<Record<ProjectFilterCategory, string>> = {
  web: "Web",
  iot: "IoT",
  data: "Data",
  cloud: "Cloud",
};

// Case study fields hold confirmed information only. Leave a field out until it is verified.
// Text is written in both languages: { en: "…", id: "…" }. A plain string is shown in both.
// Gallery images live in the project's image folder, for example screenshot-01.webp.
export const projects = content<readonly Project[]>([
  {
    id: 1,
    slug: "educonnect",
    title: "EduConnect",
    shortDescription: {
      en: "An educational platform connecting learning spaces, students, and volunteers.",
      id: "Platform pendidikan yang menghubungkan ruang belajar, siswa, dan relawan.",
    },
    category: "Full-stack Development",
    filterCategory: "web",
    projectType: { en: "University software engineering project", id: "Proyek mata kuliah rekayasa perangkat lunak" },
    teamSize: 3,
    technologies: ["Laravel", "PHP", "MySQL"],
    tools: ["GitHub", "Jira"],
    methodologies: ["Scrum"],
    coverImage: "/images/projects/educonnect/cover.webp",
    featured: true,
    overview: [
      {
        en: "EduConnect is a Laravel-based educational platform built for a university software engineering course. It brings learning spaces, students, and volunteers together in one place.",
        id: "EduConnect adalah platform pendidikan berbasis Laravel yang dibuat untuk mata kuliah rekayasa perangkat lunak. Platform ini mempertemukan ruang belajar, siswa, dan relawan di satu tempat.",
      },
      {
        en: "I worked on it as one of three team members.",
        id: "Saya mengerjakannya sebagai salah satu dari tiga anggota tim.",
      },
    ],
    developmentProcess: [
      {
        en: "The team worked in Scrum. We kept the code on GitHub and planned and tracked our tasks in Jira.",
        id: "Tim kami bekerja dengan Scrum. Kode disimpan di GitHub, sedangkan tugas direncanakan dan dipantau di Jira.",
      },
    ],
    keyFeatures: [
      { title: { en: "Learning space directory", id: "Direktori ruang belajar" } },
      { title: { en: "Educational needs reporting", id: "Pelaporan kebutuhan pendidikan" } },
      { title: { en: "Volunteer features", id: "Fitur untuk relawan" } },
      { title: { en: "Role-based access", id: "Akses berdasarkan peran" } },
    ],
  },
  {
    id: 2,
    slug: "smart-parking",
    title: "Smart Parking QRIS",
    shortDescription: {
      en: "A parking management project with QRIS payment integration.",
      id: "Proyek pengelolaan parkir dengan integrasi pembayaran QRIS.",
    },
    category: "Web Development",
    filterCategory: "web",
    projectType: { en: "Academic project", id: "Proyek akademik" },
    status: { en: "Payments tested in the Midtrans Sandbox", id: "Pembayaran diuji di Midtrans Sandbox" },
    technologies: ["Laravel", "QRIS", "Midtrans Sandbox"],
    coverImage: "/images/projects/smart-parking/cover.webp",
    featured: false,
    overview: [
      {
        en: "Smart Parking QRIS is an academic parking management project built with Laravel.",
        id: "Smart Parking QRIS adalah proyek akademik pengelolaan parkir yang dibuat dengan Laravel.",
      },
      {
        en: "Payments use QRIS through Midtrans. The integration runs in the Midtrans Sandbox, a testing environment, so it does not process real transactions.",
        id: "Pembayarannya memakai QRIS lewat Midtrans. Integrasi ini berjalan di Midtrans Sandbox, lingkungan khusus pengujian, sehingga tidak memproses transaksi sungguhan.",
      },
    ],
    keyFeatures: [
      { title: { en: "Parking management", id: "Pengelolaan parkir" } },
      {
        title: { en: "QRIS payments", id: "Pembayaran QRIS" },
        description: {
          en: "Integrated with Midtrans and tested in its sandbox environment.",
          id: "Terintegrasi dengan Midtrans dan diuji di lingkungan sandbox-nya.",
        },
      },
    ],
  },
  {
    id: 3,
    slug: "automatic-door-lock",
    title: "Automatic Door Lock",
    shortDescription: {
      en: "An RFID-based door access control project using ESP32.",
      id: "Proyek kontrol akses pintu berbasis RFID dengan ESP32.",
    },
    category: "Internet of Things",
    filterCategory: "iot",
    projectType: { en: "Internet of Things project", id: "Proyek Internet of Things" },
    technologies: ["ESP32", "RFID", "Relay"],
    coverImage: "/images/projects/automatic-door-lock/cover.webp",
    featured: false,
    overview: [
      {
        en: "Automatic Door Lock is an RFID-based access control project built around an ESP32 microcontroller.",
        id: "Automatic Door Lock adalah proyek kontrol akses berbasis RFID dengan mikrokontroler ESP32 sebagai pusatnya.",
      },
    ],
    approach: [
      {
        en: "An RFID reader provides the input, the ESP32 handles the access control logic, and a relay switches the locking mechanism.",
        id: "Pembaca RFID memberikan input, ESP32 menangani logika kontrol akses, dan relay menggerakkan mekanisme penguncian.",
      },
    ],
  },
  {
    id: 4,
    slug: "jambi-workforce-dashboard",
    title: "Jambi Workforce Dashboard",
    shortDescription: {
      en: "An interactive dashboard exploring workforce welfare indicators in Jambi Province.",
      id: "Dashboard interaktif tentang indikator kesejahteraan tenaga kerja di Provinsi Jambi.",
    },
    category: "Data Visualization",
    filterCategory: "data",
    projectType: { en: "Data visualization project", id: "Proyek visualisasi data" },
    technologies: ["Tableau"],
    coverImage: "/images/projects/jambi-workforce/cover.webp",
    featured: false,
    overview: [
      {
        en: "Jambi Workforce Dashboard is an interactive Tableau dashboard about workforce welfare indicators in Jambi Province.",
        id: "Jambi Workforce Dashboard adalah dashboard Tableau interaktif tentang indikator kesejahteraan tenaga kerja di Provinsi Jambi.",
      },
    ],
    approach: [
      {
        en: "The dashboard uses data from BPS (Statistics Indonesia) covering 2015 to 2022.",
        id: "Dashboard ini memakai data BPS (Badan Pusat Statistik) dari tahun 2015 sampai 2022.",
      },
    ],
  },
  {
    id: 5,
    slug: "ocr-kpu-jambi",
    title: "OCR KPU Jambi",
    shortDescription: {
      en: "An academic project exploring election document processing and data extraction using OCR.",
      id: "Proyek akademik tentang pemrosesan dokumen pemilu dan ekstraksi data dengan OCR.",
    },
    category: "Cloud Computing",
    filterCategory: "cloud",
    projectType: { en: "Academic cloud computing project", id: "Proyek akademik cloud computing" },
    status: { en: "Experimental", id: "Eksperimental" },
    technologies: ["AWS EC2", "OCR"],
    coverImage: "/images/projects/ocr-kpu-jambi/cover.webp",
    featured: false,
    overview: [
      {
        en: "OCR KPU Jambi is an academic cloud computing project that explored extracting data from election documents with optical character recognition. Processing ran on AWS EC2.",
        id: "OCR KPU Jambi adalah proyek akademik cloud computing yang mencoba mengekstrak data dari dokumen pemilu dengan optical character recognition. Pemrosesannya berjalan di AWS EC2.",
      },
      {
        en: "The extracted data is experimental output from coursework. It is not an official or verified election result.",
        id: "Data hasil ekstraksi adalah keluaran eksperimen dari tugas kuliah, bukan hasil pemilu resmi atau terverifikasi.",
      },
    ],
    challenges: [
      { challenge: {
        en: "Processing a large number of document images.",
        id: "Memproses gambar dokumen dalam jumlah besar.",
      } },
    ],
  },
]);

// Featured projects first, then the archive order.
export const getPinnedProjects = (language: Language) => [...projects[language]].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4);

export function getProject(slug: string, language: Language) {
  return projects[language].find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string, language: Language) {
  const list = projects[language];
  const index = list.findIndex((project) => project.slug === slug);
  return {
    previous: index > 0 ? list[index - 1] : undefined,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : undefined,
  };
}

export const projectHref = (project: Pick<Project, "slug">) => `/projects/${project.slug}`;
