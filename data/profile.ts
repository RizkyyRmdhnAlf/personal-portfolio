type Profile = {
  name: string;
  introduction: string;
  biography: string[];
  about: string;
  portrait: { src: string; width: number; height: number };
  github: string;
  linkedin?: string;
  email?: string;
  resume?: string;
};

export const profile: Profile = {
  name: "Rizky Ramadhan Alfarizi",
  introduction: "Informatics student / Indonesia",
  biography: [
    "I'm an Informatics student at Universitas Jambi with an interest in software development, data, and technology.",
    "I use this space to share my projects, experiences, and what I'm currently learning.",
  ],
  about: "At Universitas Jambi, I've worked on academic projects with classmates and served as Head of the PSDA Division in HMIF.",
  portrait: { src: "/images/profile/portrait.webp", width: 728, height: 1296 },
  github: "https://github.com/RizkyyRmdhnAlf",
};
