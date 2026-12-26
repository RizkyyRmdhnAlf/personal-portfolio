import { dictionary } from "@/lib/language";

// Commands and file names are the same in both languages; what they print is not.
const source = {
  commands: {
    help: { en: "List the available commands", id: "Daftar perintah yang tersedia" },
    about: { en: "A short introduction", id: "Perkenalan singkat" },
    projects: {
      en: "List projects, or show one: projects educonnect",
      id: "Daftar proyek, atau detail satu proyek: projects educonnect",
    },
    open: { en: "Open a project or an app: open educonnect", id: "Buka proyek atau aplikasi: open educonnect" },
    skills: { en: "Technologies, grouped by category", id: "Teknologi menurut kategori" },
    education: { en: "Where and what I study", id: "Tempat dan bidang kuliah saya" },
    experience: { en: "Organizations and teamwork", id: "Organisasi dan kerja tim" },
    github: { en: "Recent public activity", id: "Aktivitas publik terbaru" },
    songs: { en: "List the songs, or play one: songs 2", id: "Daftar lagu, atau putar satu lagu: songs 2" },
    contact: { en: "Ways to reach me", id: "Cara menghubungi saya" },
    ls: { en: "List files and folders", id: "Daftar file dan folder" },
    cd: { en: "Change folder: cd projects, cd ..", id: "Pindah folder: cd projects, cd .." },
    cat: { en: "Read a file: cat about.txt", id: "Baca file: cat about.txt" },
    whoami: { en: "Show who this workspace belongs to", id: "Tampilkan pemilik ruang kerja ini" },
    neofetch: { en: "A summary of this system", id: "Ringkasan sistem ini" },
    theme: {
      en: "Change the theme: theme time, light, dark, or system",
      id: "Ganti tema: theme time, light, dark, atau system",
    },
    clear: { en: "Clear the screen", id: "Bersihkan layar" },
  },
  tips: {
    en: "Up and Down recall commands. Tab completes them.",
    id: "Panah atas dan bawah memanggil perintah sebelumnya. Tab melengkapinya.",
  },
  openCaseStudy: { en: "Open the case study", id: "Buka studi kasus" },
  readMore: { en: (app: string) => `Read more in ${app}`, id: (app: string) => `Selengkapnya di ${app}` },
  noProject: {
    en: (name: string) => `No project named "${name}". Type projects to list them.`,
    id: (name: string) => `Tidak ada proyek bernama "${name}". Ketik projects untuk melihat daftarnya.`,
  },
  projectsHint: {
    en: "Type projects followed by a name for details, or open and a name to open it.",
    id: "Ketik projects lalu namanya untuk melihat detail, atau open lalu namanya untuk membukanya.",
  },
  songsHint: {
    en: "Type songs followed by a number or a title to play it. The links open YouTube.",
    id: "Ketik songs lalu nomor atau judulnya untuk memutar lagu. Link di atas membuka YouTube.",
  },
  noSong: {
    en: (name: string) => `No song called "${name}". Type songs to list them.`,
    id: (name: string) => `Tidak ada lagu "${name}". Ketik songs untuk melihat daftarnya.`,
  },
  playing: {
    en: (title: string, artist: string) => `Playing ${title} by ${artist}.`,
    id: (title: string, artist: string) => `Memutar ${title} dari ${artist}.`,
  },
  openUsage: {
    en: "Usage: open followed by a project or an app, such as open educonnect",
    id: "Cara pakai: open lalu nama proyek atau aplikasi, misalnya open educonnect",
  },
  nothingToOpen: {
    en: (name: string) => `Nothing called "${name}" to open. Type projects or help.`,
    id: (name: string) => `Tidak ada "${name}" yang bisa dibuka. Ketik projects atau help.`,
  },
  opening: { en: (name: string) => `Opening ${name}.`, id: (name: string) => `Membuka ${name}.` },
  toPresent: { en: (year: number) => `${year} to present`, id: (year: number) => `${year} sampai sekarang` },
  githubDown: { en: "GitHub activity is unavailable right now.", id: "Aktivitas GitHub sedang tidak tersedia." },
  githubDetails: { en: "See the details in GitHub", id: "Lihat detailnya di GitHub" },
  repository: { en: "repository", id: "repository" },
  location: { en: "location", id: "lokasi" },
  projectCount: { en: (count: number) => `${count} projects`, id: (count: number) => `${count} proyek` },
  noFolder: { en: "no such folder", id: "folder tidak ditemukan" },
  noFile: { en: "no such file", id: "file tidak ditemukan" },
  isFolder: { en: "is a folder", id: "adalah folder" },
  catUsage: {
    en: "Usage: cat followed by a file. Type ls to see them.",
    id: "Cara pakai: cat lalu nama file. Ketik ls untuk melihat daftarnya.",
  },
  owner: { en: "owner", id: "pemilik" },
  studying: { en: "studying", id: "kuliah" },
  projects: { en: "projects", id: "proyek" },
  technologies: { en: "technologies", id: "teknologi" },
  theme: { en: "theme", id: "tema" },
  screen: { en: "screen", id: "layar" },
  themeSet: { en: (theme: string) => `Theme set to ${theme}.`, id: (theme: string) => `Tema diganti ke ${theme}.` },
  themeUsage: {
    en: "Usage: theme time, theme light, theme dark, or theme system",
    id: "Cara pakai: theme time, theme light, theme dark, atau theme system",
  },
  notFound: {
    en: (name: string) => `${name}: command not found. Type help to see what's available.`,
    id: (name: string) => `${name}: perintah tidak ditemukan. Ketik help untuk melihat daftarnya.`,
  },
};

export const terminalText = dictionary(source);
