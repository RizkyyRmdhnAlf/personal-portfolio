type Profile = {
  name: string;
  shortName: string;
  location?: string;
  introduction: string;
  biography: string[];
  about: string[];
  education: {
    university: string;
    field: string;
    startYear: number;
  };
  interests: string[];
  portrait: { src: string; width: number; height: number };
  aboutImage: { src: string; alt: string };
  githubUrl?: string;
  linkedinUrl?: string;
  email?: string;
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
  interests: [
    "Software Development",
    "Data & Visualization",
    "Internet of Things",
    "Cloud Computing",
  ],
  portrait: { src: "/images/profile/portrait.webp", width: 728, height: 1296 },
  aboutImage: { src: "/images/profile/about.webp", alt: `Portrait of ${name}` },
  githubUrl: "https://github.com/RizkyyRmdhnAlf",
};

const channels = [
  { label: "GitHub", href: profile.githubUrl },
  { label: "LinkedIn", href: profile.linkedinUrl },
  { label: "Email", href: profile.email && `mailto:${profile.email}` },
] as const;

export const socialLinks = channels.flatMap(({ label, href }) =>
  href ? [{ label, href }] : [],
);
