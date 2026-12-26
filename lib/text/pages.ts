import { dictionary } from "@/lib/language";

const words = {
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  id: ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"],
};

// Text of the server-rendered pages. Client components have theirs in desktop.ts.
const source = {
  present: { en: "Present", id: "Sekarang" },
  getInTouch: { en: "Get in touch", id: "Hubungi saya" },
  aboutMe: { en: "About me", id: "Tentang saya" },
  liveDemo: { en: "Live demo", id: "Demo" },
  year: { en: "Year", id: "Tahun" },
  team: { en: "Team", id: "Tim" },
  status: { en: "Status", id: "Status" },
  people: { en: (count: number) => `${count} people`, id: (count: number) => `${count} orang` },
  whatILearned: { en: "What I learned", id: "Yang saya pelajari" },
  backToTop: { en: "Back to top", id: "Kembali ke atas" },
  moreApps: { en: "More apps", id: "Aplikasi lain" },

  // Page descriptions, for search engines and shared links.
  meta: {
    site: {
      en: (name: string) => `Software development, Internet of Things, and data visualization projects by ${name}, an Informatics student at Universitas Jambi.`,
      id: (name: string) => `Proyek pengembangan perangkat lunak, Internet of Things, dan visualisasi data karya ${name}, mahasiswa Informatika di Universitas Jambi.`,
    },
    about: {
      en: (name: string) => `Learn more about ${name}, an Informatics student at Universitas Jambi.`,
      id: (name: string) => `Kenali lebih jauh ${name}, mahasiswa Informatika di Universitas Jambi.`,
    },
    contact: { en: (name: string) => `Get in touch with ${name}.`, id: (name: string) => `Hubungi ${name}.` },
    experience: {
      en: "Explore Rizky's organizational leadership, academic collaboration, and development experience.",
      id: "Pengalaman Rizky dalam memimpin organisasi, kerja sama akademik, dan pengembangan perangkat lunak.",
    },
    github: {
      en: (name: string) => `Public GitHub activity and recent repositories by ${name}.`,
      id: (name: string) => `Aktivitas GitHub publik dan repository terbaru ${name}.`,
    },
    music: {
      en: (name: string) => `${name}'s playlist, played from YouTube.`,
      id: (name: string) => `Playlist ${name}, diputar dari YouTube.`,
    },
    projects: {
      en: (name: string) => `Explore projects by ${name} across web development, data visualization, Internet of Things, and cloud computing.`,
      id: (name: string) => `Jelajahi proyek ${name} di bidang web development, visualisasi data, Internet of Things, dan cloud computing.`,
    },
    resume: {
      en: (name: string) => `Education, experience, projects, and skills of ${name}.`,
      id: (name: string) => `Pendidikan, pengalaman, proyek, dan keahlian ${name}.`,
    },
    summary: {
      en: (name: string) => `${name} on one page: projects, GitHub activity, contact, and CV.`,
      id: (name: string) => `${name} dalam satu halaman: proyek, aktivitas GitHub, kontak, dan CV.`,
    },
    settings: {
      en: "Language, theme, accent, background, and motion settings for this workspace.",
      id: "Pengaturan bahasa, tema, warna aksen, latar, dan animasi untuk ruang kerja ini.",
    },
    terminal: {
      en: (name: string) => `Explore the portfolio of ${name} from a simulated terminal.`,
      id: (name: string) => `Jelajahi portofolio ${name} lewat terminal tiruan.`,
    },
  },

  frame: {
    close: { en: "Close and return to the desktop", id: "Tutup dan kembali ke desktop" },
    back: { en: "Back to the desktop", id: "Kembali ke desktop" },
    openOnDesk: { en: "Open as a window on the desktop", id: "Buka sebagai jendela di desktop" },
    openAsWindow: { en: "Open as a window", id: "Buka sebagai jendela" },
  },

  notFound: {
    error: { en: "Error", id: "Kesalahan" },
    title: { en: "Page not found", id: "Halaman tidak ditemukan" },
    text: {
      en: "The page you're looking for doesn't exist or may have been moved.",
      id: "Halaman yang Anda cari tidak ada atau mungkin sudah dipindahkan.",
    },
    back: { en: "Back to the desk", id: "Kembali ke desktop" },
    projects: { en: "Explore projects", id: "Jelajahi proyek" },
  },

  about: {
    since: { en: (year: number) => `since ${year}`, id: (year: number) => `sejak ${year}` },
    role: { en: "Role", id: "Peran" },
    status: { en: "Status", id: "Status" },
    more: { en: "A bit more", id: "Sedikit lagi" },
    learning: { en: "Currently learning", id: "Sedang dipelajari" },
    photos: { en: "Activity photos", id: "Foto kegiatan" },
    timeline: { en: "Study and experience", id: "Kuliah dan pengalaman" },
    allDetails: { en: "All the details in Experience", id: "Selengkapnya di Pengalaman" },
    interests: { en: "What I'm interested in", id: "Yang saya minati" },
    related: { en: "Related projects", id: "Proyek terkait" },
    tools: { en: "Tools and technologies", id: "Tools dan teknologi" },
    usedIn: { en: "used in", id: "dipakai di" },
  },

  contact: {
    intro: {
      en: "Have a question, a project in mind, or just want to say hello? Feel free to reach out.",
      id: "Punya pertanyaan, ide proyek, atau sekadar ingin menyapa? Silakan hubungi saya.",
    },
    title: { en: "Contact", id: "Kontak" },
    basedIn: { en: "Based in", id: "Berdomisili di" },
    timeZone: { en: "Time zone:", id: "Zona waktu:" },
    viewCV: { en: "View my CV", id: "Lihat CV saya" },
    openPdf: { en: "Open PDF", id: "Buka PDF" },
    downloadPdf: { en: "Download PDF", id: "Unduh PDF" },
  },

  experience: {
    title: { en: "Experience", id: "Pengalaman" },
    intro: {
      en: "My organizational and academic experience, inside and outside the classroom.",
      id: "Pengalaman organisasi dan akademik saya, di dalam dan di luar kelas.",
    },
    contributions: { en: "My contributions", id: "Kontribusi saya" },
    responsibilities: { en: "Responsibilities", id: "Tanggung jawab" },
    activities: { en: "Activities", id: "Kegiatan" },
    skills: { en: "Skills", id: "Keahlian" },
    caseStudy: { en: (title: string) => `View the ${title} case study`, id: (title: string) => `Lihat studi kasus ${title}` },
  },

  projects: {
    title: { en: "Projects", id: "Proyek" },
    intro: {
      en: "A collection of things I've built, explored, and learned from.",
      id: "Kumpulan hal yang pernah saya buat, jelajahi, dan jadikan bahan belajar.",
    },
    builtWith: { en: "Built with", id: "Dibuat dengan" },
    tools: { en: "Tools", id: "Tools" },
    repository: { en: "Repository", id: "Repository" },
    live: { en: "Live", id: "Bisa dicoba" },
    openSource: { en: "Open source", id: "Open source" },
    all: { en: (count: number) => `All ${count} projects`, id: (count: number) => `Semua ${count} proyek` },
    allShort: { en: (count: number) => `All ${count}`, id: (count: number) => `Semua ${count}` },
    pinned: { en: "Pinned projects", id: "Proyek pilihan" },
    cover: { en: (title: string) => `${title} project cover`, id: (title: string) => `Sampul proyek ${title}` },
  },

  caseStudy: {
    back: { en: "Back to all projects", id: "Kembali ke semua proyek" },
    type: { en: "Type", id: "Jenis" },
    role: { en: "Role", id: "Peran" },
    individual: { en: "Individual", id: "Perorangan" },
    githubRepository: { en: "GitHub repository", id: "Repository GitHub" },
    technologies: { en: "Technologies", id: "Teknologi" },
    methods: { en: "Methods", id: "Metode" },
    builtByTeam: {
      en: (size: number) => `Built by the ${words.en[size] ?? size}-person team.`,
      id: (size: number) => `Dibuat oleh tim yang terdiri dari ${words.id[size] ?? size} orang.`,
    },
    solution: { en: "Solution", id: "Solusi" },
    overview: { en: "Overview", id: "Gambaran umum" },
    problem: { en: "The problem", id: "Masalah" },
    approach: { en: "Approach", id: "Pendekatan" },
    contribution: { en: "My contribution", id: "Kontribusi saya" },
    process: { en: "Development process", id: "Proses pengembangan" },
    stack: { en: "Technology stack", id: "Teknologi yang dipakai" },
    features: { en: "Key features", id: "Fitur utama" },
    challenges: { en: "Challenges", id: "Tantangan" },
    challengesSolved: { en: "Challenges and solutions", id: "Tantangan dan solusi" },
    gallery: { en: "Project gallery", id: "Galeri proyek" },
    outcome: { en: "Outcome", id: "Hasil" },
    illustration: { en: "Cover illustration", id: "Ilustrasi sampul" },
    next: { en: "Next project", id: "Proyek berikutnya" },
    previous: { en: "Previous project", id: "Proyek sebelumnya" },
    more: { en: "More projects", id: "Proyek lainnya" },
  },

  resume: {
    builtFrom: { en: "Built from the data on this site", id: "Disusun dari data di situs ini" },
    studentAt: {
      en: (field: string, university: string) => `${field} student at ${university}`,
      id: (field: string, university: string) => `Mahasiswa ${field} di ${university}`,
    },
    untilNow: { en: "present", id: "sekarang" },
    education: { en: "Education", id: "Pendidikan" },
  },

  summary: {
    studying: { en: "Studying", id: "Kuliah" },
    since: { en: "Since", id: "Sejak" },
  },

  songs: { en: "On repeat", id: "Sering diputar" },

  weather: {
    label: { en: "Weather:", id: "Cuaca:" },
    source: { en: "Weather data by Open-Meteo", id: "Data cuaca dari Open-Meteo" },
    kinds: {
      clear: { en: "Clear", id: "Cerah" },
      partly: { en: "Partly cloudy", id: "Cerah berawan" },
      cloudy: { en: "Cloudy", id: "Berawan" },
      fog: { en: "Foggy", id: "Berkabut" },
      drizzle: { en: "Drizzle", id: "Gerimis" },
      rain: { en: "Rain", id: "Hujan" },
      storm: { en: "Thunderstorm", id: "Hujan petir" },
    },
  },

  github: {
    intro: {
      en: "What I've been pushing, straight from the GitHub API.",
      id: "Apa saja yang saya push belakangan ini, langsung dari GitHub API.",
    },
    workingOn: { en: "Currently working on", id: "Sedang dikerjakan" },
    contributions: { en: "Contributions", id: "Kontribusi" },
    githubContributions: { en: "GitHub contributions", id: "Kontribusi GitHub" },
    contributionsInWeeks: {
      en: (one: boolean, weeks: number) => `${one ? "contribution" : "contributions"} in the last ${weeks} weeks`,
      id: (_one: boolean, weeks: number) => `kontribusi dalam ${weeks} minggu terakhir`,
    },
    inLastYear: { en: (count: string) => `${count} in the last year`, id: (count: string) => `${count} dalam setahun terakhir` },
    lastWeeks: { en: (weeks: number) => `in the last ${weeks} weeks`, id: (weeks: number) => `dalam ${weeks} minggu terakhir` },
    publicActivity: { en: "Public activity", id: "Aktivitas publik" },
    publicActivity90: { en: "Public activity, last 90 days", id: "Aktivitas publik, 90 hari terakhir" },
    publicEvents: { en: "public events", id: "aktivitas publik" },
    since: { en: (date: string) => `since ${date}`, id: (date: string) => `sejak ${date}` },
    openDetails: { en: ", open the details", id: ", buka detailnya" },
    onGitHub: { en: (login: string) => `${login} on GitHub`, id: (login: string) => `${login} di GitHub` },
    recentRepositories: { en: "Recently worked on", id: "Baru dikerjakan" },
    recentActivity: { en: "Recent activity", id: "Aktivitas terbaru" },
    recentLearning: { en: "Recent learning", id: "Baru dipelajari" },
    noRepositories: {
      en: (days: number) => `No public repositories pushed in the last ${days} days.`,
      id: (days: number) => `Tidak ada push ke repository publik dalam ${days} hari terakhir.`,
    },
    noActivity: {
      en: "No public activity in the last 90 days.",
      id: "Tidak ada aktivitas publik dalam 90 hari terakhir.",
    },
    pushed: { en: "pushed", id: "push" },
    less: { en: "Less", id: "Sedikit" },
    more: { en: "More", id: "Banyak" },
    dailyCounts: { en: "Daily counts", id: "Jumlah per hari" },
    date: { en: "Date", id: "Tanggal" },
    count: { en: "Count", id: "Jumlah" },
    notCovered: { en: "not covered", id: "tidak ada data" },
    fetchedFrom: { en: "From the GitHub API,", id: "Dari GitHub API," },
    unavailable: {
      activity: { en: "GitHub activity is unavailable right now.", id: "Aktivitas GitHub sedang tidak tersedia." },
      recent: { en: "Recent activity is unavailable right now.", id: "Aktivitas terbaru sedang tidak tersedia." },
      repositories: { en: "The repository list is unavailable right now.", id: "Daftar repository sedang tidak tersedia." },
    },
    viewOnGitHub: { en: "View on GitHub", id: "Lihat di GitHub" },
    stillOnGitHub: { en: "It can still be viewed on GitHub.", id: "Anda tetap bisa melihatnya di GitHub." },
    // Counts are already formatted. `one` is whether there is exactly one.
    dayCount: {
      en: (count: string, one: boolean, contributions: boolean) =>
        `${count} ${contributions ? "contribution" : "public event"}${one ? "" : "s"}`,
      id: (count: string, _one: boolean, contributions: boolean) =>
        `${count} ${contributions ? "kontribusi" : "aktivitas publik"}`,
    },
    onDays: {
      en: (count: string, one: boolean) => `on ${count} day${one ? "" : "s"}`,
      id: (count: string) => `pada ${count} hari`,
    },
    lastYear: { en: "in the last year", id: "dalam setahun terakhir" },
    none: {
      en: (contributions: boolean) => `No ${contributions ? "contributions" : "public events"}`,
      id: (contributions: boolean) => `Belum ada ${contributions ? "kontribusi" : "aktivitas publik"}`,
    },
    types: {
      pushes: { en: "Pushes", id: "Push" },
      pullRequests: { en: "Pull requests", id: "Pull request" },
      reviews: { en: "Reviews", id: "Review" },
      issues: { en: "Issues and comments", id: "Issue dan komentar" },
      branches: { en: "Branches and repos", id: "Branch dan repo" },
      other: { en: "Other", id: "Lainnya" },
    },
    actions: {
      pushed: { en: (branch: string) => `Pushed to ${branch}`, id: (branch: string) => `Push ke ${branch}` },
      merged: { en: (number: string) => `Merged pull request #${number}`, id: (number: string) => `Merge pull request #${number}` },
      closed: { en: (number: string) => `Closed pull request #${number}`, id: (number: string) => `Menutup pull request #${number}` },
      opened: { en: (number: string) => `Opened pull request #${number}`, id: (number: string) => `Membuka pull request #${number}` },
      commented: { en: (number: string) => `Commented on #${number}`, id: (number: string) => `Berkomentar di #${number}` },
      createdRepository: { en: () => "Created the repository", id: () => "Membuat repository" },
      createdBranch: { en: (name: string) => `Created branch ${name}`, id: (name: string) => `Membuat branch ${name}` },
      createdTag: { en: (name: string) => `Created tag ${name}`, id: (name: string) => `Membuat tag ${name}` },
    },
  },
};

export const pageText = dictionary(source);
export type PageText = (typeof pageText)["en"];
