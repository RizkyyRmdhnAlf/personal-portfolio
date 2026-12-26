import { defaultLanguage, dictionary, isLanguage } from "@/lib/language";

// Interface text used in the browser. Text for server-rendered pages is in pages.ts, so it
// adds nothing to what visitors download.
const source = {
  siteTitle: { en: "Developer Portfolio", id: "Portofolio Developer" },
  summary: { en: "Summary", id: "Ringkasan" },
  done: { en: "Done", id: "Selesai" },
  close: { en: "Close", id: "Tutup" },
  all: { en: "All", id: "Semua" },
  loading: { en: "Loading", id: "Memuat" },
  newTab: { en: "(opens in a new tab)", id: "(terbuka di tab baru)" },
  themes: {
    time: { en: "Time of day", id: "Suasana waktu" },
    light: { en: "Light", id: "Terang" },
    dark: { en: "Dark", id: "Gelap" },
    system: { en: "System", id: "Sistem" },
  },
  background: { en: (name: string) => `${name} background`, id: (name: string) => `Latar ${name.toLowerCase()}` },
  timeOfDay: { en: (name: string) => `Time of day: ${name}`, id: (name: string) => `Suasana waktu: ${name}` },
  githubActivity: { en: "GitHub activity", id: "Aktivitas GitHub" },
  copyLink: { en: "Copy link", id: "Salin link" },
  linkCopied: { en: "Link copied", id: "Link disalin" },
  copyBlocked: { en: "Copying is blocked in this browser", id: "Browser ini memblokir penyalinan" },
  keyboardShortcuts: { en: "Keyboard shortcuts", id: "Pintasan keyboard" },

  bar: {
    skip: { en: "Skip to content", id: "Langsung ke isi" },
    back: { en: (name: string) => `Back to ${name}`, id: (name: string) => `Kembali ke ${name}` },
    home: { en: "Rizky OS, go to the desktop", id: "Rizky OS, buka desktop" },
    menus: { en: "Menus", id: "Menu" },
    search: { en: "Search", id: "Cari" },
    localTime: { en: "Your local time", id: "Waktu setempat Anda" },
    toDark: { en: "Switch to dark theme", id: "Ganti ke tema gelap" },
    toLight: { en: "Switch to light theme", id: "Ganti ke tema terang" },
    cookiesBlocked: { en: "Allow cookies to change the language", id: "Izinkan cookie untuk mengganti bahasa" },
  },

  menus: {
    file: { en: "File", id: "File" },
    edit: { en: "Edit", id: "Edit" },
    view: { en: "View", id: "Tampilan" },
    window: { en: "Window", id: "Jendela" },
    help: { en: "Help", id: "Bantuan" },
    open: { en: (name: string) => `Open ${name}`, id: (name: string) => `Buka ${name}` },
    backToDesktop: { en: "Back to desktop", id: "Kembali ke desktop" },
    print: { en: "Print…", id: "Cetak…" },
    openAsPage: { en: "Open as page", id: "Buka sebagai halaman" },
    openAsWindow: { en: "Open as window", id: "Buka sebagai jendela" },
    closeWindow: { en: "Close window", id: "Tutup jendela" },
    find: { en: "Find…", id: "Cari…" },
    copyNotes: { en: "Copy quick notes", id: "Salin catatan cepat" },
    notesCopied: { en: "Quick notes copied", id: "Catatan cepat disalin" },
    projectsAsGrid: { en: "Projects as grid", id: "Proyek sebagai grid" },
    projectsAsList: { en: "Projects as list", id: "Proyek sebagai daftar" },
    timeTheme: { en: "Theme by time of day", id: "Tema ikut suasana waktu" },
    lightTheme: { en: "Light theme", id: "Tema terang" },
    darkTheme: { en: "Dark theme", id: "Tema gelap" },
    systemTheme: { en: "Match system theme", id: "Ikuti tema sistem" },
    restoreSize: { en: "Restore size", id: "Pulihkan ukuran" },
    fillLeft: { en: "Fill left half", id: "Isi separuh kiri" },
    fillRight: { en: "Fill right half", id: "Isi separuh kanan" },
    minimizeAll: { en: "Minimize all", id: "Minimalkan semua" },
    closeAll: { en: "Close all", id: "Tutup semua" },
    minimized: { en: "Minimized", id: "Diminimalkan" },
    opened: { en: "Open", id: "Terbuka" },
    about: { en: (name: string) => `About ${name}`, id: (name: string) => `Tentang ${name}` },
    githubProfile: { en: "GitHub profile", id: "Profil GitHub" },
  },

  window: {
    minimize: { en: "Minimize", id: "Minimalkan" },
    maximize: { en: "Maximize", id: "Maksimalkan" },
    restore: { en: "Restore", id: "Pulihkan" },
    hint: {
      en: "Drag to move, or use the arrow keys. Shift with the arrow keys resizes. Press Enter to maximize or restore.",
      id: "Seret untuk memindahkan, atau pakai tombol panah. Shift dengan tombol panah mengubah ukuran. Tekan Enter untuk memaksimalkan atau memulihkan.",
    },
    noneOpen: { en: "No open windows to show", id: "Tidak ada jendela yang terbuka" },
  },

  dock: {
    minimizedWindows: { en: "Minimized windows", id: "Jendela yang diminimalkan" },
    restore: { en: "Restore", id: "Pulihkan" },
    openInFront: { en: "(open, in front)", id: "(terbuka, paling depan)" },
    open: { en: "(open)", id: "(terbuka)" },
    more: { en: "More", id: "Lainnya" },
  },

  desk: {
    turnCard: { en: "Turn the ID card over", id: "Balik kartu ID" },
    icons: { en: "Desktop", id: "Desktop" },
    aboutMe: { en: "About Me", id: "Tentang Saya" },
    menu: { en: "Desktop menu", id: "Menu desktop" },
    arrange: { en: "Arrange widgets", id: "Atur widget" },
    arranging: { en: "Arranging widgets", id: "Mengatur widget" },
    finish: { en: "Finish arranging", id: "Selesai mengatur" },
    tidy: { en: "Tidy widgets", id: "Rapikan widget" },
    tidied: { en: "Widgets are back in place", id: "Widget sudah kembali ke tempatnya" },
    alreadyTidy: { en: "Widgets are already in place", id: "Widget sudah rapi" },
    startSaver: { en: "Start screensaver", id: "Mulai screensaver" },
    saverWaits: { en: "Pause the music first", id: "Jeda musiknya dulu" },
    hidden: {
      en: (name: string) => `No room left for ${name}. Tidy widgets brings it back.`,
      id: (name: string) => `Tidak ada ruang lagi untuk ${name}. Rapikan widget menampilkannya lagi.`,
    },
    howToArrange: { en: "Drag a widget, or use Tab and the arrow keys", id: "Seret widget, atau pakai Tab dan tombol panah" },
    noRoom: { en: "There is no room for it there", id: "Tidak ada ruang di sana" },
    noRoomThatWay: { en: "There is no room in that direction", id: "Tidak ada ruang ke arah itu" },
    movedTo: {
      en: (name: string, col: number, row: number) => `${name}: column ${col}, row ${row}`,
      id: (name: string, col: number, row: number) => `${name}: kolom ${col}, baris ${row}`,
    },
    handle: {
      en: (name: string) => `Move ${name} with the arrow keys`,
      id: (name: string) => `Pindahkan ${name} dengan tombol panah`,
    },
  },

  clock: {
    label: { en: (place: string) => `Local time in ${place}`, id: (place: string) => `Waktu setempat di ${place}` },
    place: { en: (place: string, zone: string) => `in ${place} (${zone})`, id: (place: string, zone: string) => `di ${place} (${zone})` },
  },

  notes: {
    title: { en: "Quick notes", id: "Catatan cepat" },
    welcome: { en: "From Rizky", id: "Dari Rizky" },
    yours: { en: "Your notes", id: "Catatan Anda" },
    placeholder: { en: "Jot something down while you look around.", id: "Catat sesuatu sambil melihat-lihat." },
    hint: { en: "Yours only. Saved in this browser.", id: "Hanya tersimpan di browser ini." },
  },

  shortcuts: [
    {
      keys: { en: "Ctrl K or ⌘ K", id: "Ctrl K atau ⌘ K" },
      action: { en: "Search apps, projects, songs, and actions", id: "Mencari aplikasi, proyek, lagu, dan tindakan" },
    },
    {
      keys: "F3",
      action: { en: "Show all open windows in Mission Control", id: "Menampilkan semua jendela di Mission Control" },
    },
    { keys: "Enter", action: { en: "Open the selected desktop icon", id: "Membuka ikon desktop yang dipilih" } },
    {
      keys: "Esc",
      action: { en: "Close the window in front, a menu, or search", id: "Menutup jendela paling depan, menu, atau pencarian" },
    },
    {
      keys: { en: "Arrow keys", id: "Tombol panah" },
      action: {
        en: "Move a window while its title is focused, or move through a menu",
        id: "Memindahkan jendela saat judulnya mendapat fokus, atau berpindah di dalam menu",
      },
    },
    {
      keys: { en: "Shift + arrow keys", id: "Shift + tombol panah" },
      action: { en: "Resize a window while its title is focused", id: "Mengubah ukuran jendela saat judulnya mendapat fokus" },
    },
    {
      keys: { en: "Enter on a title", id: "Enter pada judul" },
      action: { en: "Maximize or restore the window", id: "Memaksimalkan atau memulihkan jendela" },
    },
  ],

  palette: {
    title: { en: "Command palette", id: "Panel perintah" },
    label: { en: "Search apps, projects, songs, actions, and settings", id: "Cari aplikasi, proyek, lagu, tindakan, dan pengaturan" },
    placeholder: { en: "Search or run a command", id: "Cari atau jalankan perintah" },
    toClose: { en: "to close", id: "untuk menutup" },
    results: { en: "Results", id: "Hasil" },
    count: {
      en: (count: number) => `${count} ${count === 1 ? "result" : "results"}`,
      id: (count: number) => `${count} hasil`,
    },
    nothing: { en: (query: string) => `Nothing matches “${query}”.`, id: (query: string) => `Tidak ada yang cocok dengan “${query}”.` },
    applications: { en: "Applications", id: "Aplikasi" },
    projects: { en: "Projects", id: "Proyek" },
    songs: { en: "Songs", id: "Lagu" },
    actions: { en: "Actions", id: "Tindakan" },
    pages: { en: "Pages", id: "Halaman" },
    settings: { en: "Settings", id: "Pengaturan" },
    switchTheme: { en: "Switch between light and dark", id: "Ganti antara terang dan gelap" },
    openLinkedIn: { en: "Open my LinkedIn profile", id: "Buka profil LinkedIn saya" },
    openGitHub: { en: "Open my GitHub profile", id: "Buka profil GitHub saya" },
    openInstagram: { en: "Open my Instagram profile", id: "Buka profil Instagram saya" },
    copyView: { en: "Copy a link to this view", id: "Salin link ke tampilan ini" },
    onePage: { en: "Everything on one page", id: "Semuanya dalam satu halaman" },
    minimizeAll: { en: "Minimize all windows", id: "Minimalkan semua jendela" },
    closeAll: { en: "Close all windows", id: "Tutup semua jendela" },
    theme: { en: (name: string) => `Theme: ${name}`, id: (name: string) => `Tema: ${name}` },
    accent: { en: (name: string) => `Accent: ${name}`, id: (name: string) => `Warna aksen: ${name}` },
    background: { en: (name: string) => `Background: ${name}`, id: (name: string) => `Latar: ${name}` },
    cursorOff: { en: "Turn off cursor effects", id: "Matikan efek kursor" },
    cursorOn: { en: "Turn on cursor effects", id: "Nyalakan efek kursor" },
    systemMotion: { en: "Follow the system motion setting", id: "Ikuti pengaturan animasi sistem" },
    asPage: { en: (name: string) => `${name} as a page`, id: (name: string) => `${name} sebagai halaman` },
  },

  settings: {
    intro: {
      en: "Make the workspace yours. Everything here is saved in this browser only.",
      id: "Atur ruang kerja ini sesuai selera Anda. Semuanya hanya disimpan di browser ini.",
    },
    language: { en: "Language", id: "Bahasa" },
    theme: { en: "Theme", id: "Tema" },
    themeNote: {
      en: "By time of day, it is light in the morning and during the day, and dark at night.",
      id: "Menurut suasana waktu, tema terang saat pagi dan siang, dan gelap saat malam.",
    },
    accent: { en: "Accent color", id: "Warna aksen" },
    background: { en: "Background", id: "Latar" },
    timeOfDay: { en: "Time of day", id: "Suasana waktu" },
    timeOfDayNote: {
      en: (place: string, zone: string) => `Automatic follows the time in ${place} (${zone}).`,
      id: (place: string, zone: string) => `Otomatis mengikuti waktu ${place} (${zone}).`,
    },
    dockSize: { en: "Dock size", id: "Ukuran dock" },
    cursor: { en: "Cursor effects", id: "Efek kursor" },
    cursorNote: {
      en: "A soft light and a small ring that follow the mouse. Never shown on touch screens.",
      id: "Cahaya lembut dan lingkaran kecil yang mengikuti mouse. Tidak pernah tampil di layar sentuh.",
    },
    screensaver: { en: "Screensaver", id: "Screensaver" },
    screensaverNote: {
      en: "The river and a large clock after two minutes without activity. It waits while music plays.",
      id: "Sungai dan jam besar setelah dua menit tanpa aktivitas. Tidak muncul saat musik diputar.",
    },
    motion: { en: "Reduce motion", id: "Kurangi animasi" },
    motionNote: {
      en: "Turns off animations here. If your system already asks for less motion, that is always respected.",
      id: "Mematikan animasi di situs ini. Kalau sistem Anda sudah meminta lebih sedikit animasi, itu selalu diikuti.",
    },
    reset: { en: "Reset windows and widgets", id: "Atur ulang jendela dan widget" },
    wasReset: { en: "Windows and widgets reset", id: "Jendela dan widget diatur ulang" },
    defaults: { en: "Restore the defaults", id: "Kembalikan pengaturan awal" },
  },

  explorer: {
    filter: { en: "Filter by category", id: "Saring menurut kategori" },
    allProjects: { en: "All projects", id: "Semua proyek" },
    count: {
      en: (count: number) => `${count} ${count === 1 ? "project" : "projects"}`,
      id: (count: number) => `${count} proyek`,
    },
    showing: {
      en: (count: number) => `Showing ${count} ${count === 1 ? "project" : "projects"}`,
      id: (count: number) => `Menampilkan ${count} proyek`,
    },
    search: { en: "Search projects", id: "Cari proyek" },
    technology: { en: "Technology", id: "Teknologi" },
    anyTechnology: { en: "Any technology", id: "Semua teknologi" },
    view: { en: "View", id: "Tampilan" },
    grid: { en: "Grid view", id: "Tampilan grid" },
    list: { en: "List view", id: "Tampilan daftar" },
    preview: { en: (title: string) => `Preview: ${title}`, id: (title: string) => `Pratinjau: ${title}` },
    openCaseStudy: { en: "Open case study", id: "Buka studi kasus" },
    noMatch: { en: "No projects match these filters.", id: "Tidak ada proyek yang cocok dengan filter ini." },
    clear: { en: "Clear the filters", id: "Hapus filter" },
  },

  terminal: {
    welcome: {
      en: "Welcome to Rizky OS. This terminal reads the portfolio, not your computer.",
      id: "Selamat datang di Rizky OS. Terminal ini membaca portofolio, bukan komputer Anda.",
    },
    start: { en: "Type help, or start with one of these:", id: "Ketik help, atau mulai dari salah satu ini:" },
    output: { en: "Terminal output", id: "Keluaran terminal" },
    input: { en: "Terminal command", id: "Perintah terminal" },
  },

  contact: {
    name: { en: "Your name", id: "Nama Anda" },
    nameError: { en: "Please enter your name.", id: "Silakan isi nama Anda." },
    email: { en: "Your email", id: "Email Anda" },
    emailError: { en: "Please enter a valid email address.", id: "Silakan isi alamat email yang benar." },
    message: { en: "Message", id: "Pesan" },
    messageError: { en: "Please write a message.", id: "Silakan tulis pesan." },
    subject: { en: (name: string) => `Message from ${name}`, id: (name: string) => `Pesan dari ${name}` },
    write: { en: "Write the email", id: "Tulis email" },
    opened: {
      en: "Your email app should open with this message. Send it from there.",
      id: "Aplikasi email Anda akan terbuka dengan pesan ini. Kirim dari sana.",
    },
    hint: {
      en: "This opens your own email app with the message filled in. It is only sent once you send it there.",
      id: "Tombol ini membuka aplikasi email Anda dengan pesan yang sudah terisi. Pesan baru terkirim setelah Anda mengirimnya dari sana.",
    },
    copy: { en: "Copy email", id: "Salin email" },
    send: { en: "Send email", id: "Kirim email" },
    copied: { en: "Email copied", id: "Email disalin" },
    copyFailed: { en: "Couldn't copy. Select the address above instead.", id: "Tidak bisa disalin. Pilih saja alamat di atas." },
  },

  music: {
    playlist: { en: (name: string) => `${name}'s playlist`, id: (name: string) => `Playlist ${name}` },
    count: { en: (count: number) => `${count} ${count === 1 ? "song" : "songs"}`, id: (count: number) => `${count} lagu` },
    playAll: { en: "Play all", id: "Putar semua" },
    play: { en: (title: string, artist: string) => `Play ${title} by ${artist}`, id: (title: string, artist: string) => `Putar ${title} dari ${artist}` },
    pauseSong: { en: (title: string, artist: string) => `Pause ${title} by ${artist}`, id: (title: string, artist: string) => `Jeda ${title} dari ${artist}` },
    nowPlaying: { en: (title: string, artist: string) => `Now playing ${title} by ${artist}`, id: (title: string, artist: string) => `Sedang memutar ${title} dari ${artist}` },
    openOnYouTube: { en: "Open on YouTube", id: "Buka di YouTube" },
    openSong: { en: (title: string) => `Open ${title} on YouTube`, id: (title: string) => `Buka ${title} di YouTube` },
    video: { en: "Video", id: "Video" },
    failed: { en: "This video can't be played here.", id: "Video ini tidak bisa diputar di sini." },
    controls: { en: "Player controls", id: "Kontrol pemutar" },
    shuffle: { en: "Shuffle", id: "Acak" },
    previous: { en: "Previous song", id: "Lagu sebelumnya" },
    pause: { en: "Pause", id: "Jeda" },
    next: { en: "Next song", id: "Lagu berikutnya" },
    repeat: {
      off: { en: "Repeat: off", id: "Ulang: mati" },
      all: { en: "Repeat: all songs", id: "Ulang: semua lagu" },
      one: { en: "Repeat: this song", id: "Ulang: lagu ini" },
    },
    position: { en: "Position in the song", id: "Posisi lagu" },
    positionOf: { en: (at: string, total: string) => `${at} of ${total}`, id: (at: string, total: string) => `${at} dari ${total}` },
    volume: { en: "Volume", id: "Volume" },
    mute: { en: "Mute", id: "Bisukan" },
    unmute: { en: "Unmute", id: "Bunyikan" },
  },

  printPdf: { en: "Print or save as PDF", id: "Cetak atau simpan sebagai PDF" },
};

export const desktopText = dictionary(source);
export type DesktopText = (typeof desktopText)["en"];

// For code outside React, such as a message after an action. Components use useText().
export function currentText() {
  const { lang } = document.documentElement;
  return desktopText[isLanguage(lang) ? lang : defaultLanguage];
}
