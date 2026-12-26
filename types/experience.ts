export type ExperienceCategory = "Organization" | "Academic Project" | "Education" | "Professional";

// Optional fields render only when confirmed information is added.
export type Experience = {
  id: string;
  title: string;
  organization: string;
  // Short names for tight places, such as the profile widget.
  short?: { title: string; organization: string };
  category: ExperienceCategory;
  startDate: number;
  endDate?: number | "Present";
  description: string;
  responsibilities?: readonly string[];
  activities?: readonly string[];
  skills?: readonly string[];
  contributions?: readonly string[];
  lessonsLearned?: readonly string[];
  // Slug of a project in data/projects.ts that documents this experience.
  relatedProject?: string;
  image?: string;
  imageAlt?: string;
  documentation?: readonly { image: string; imageAlt: string }[];
  featured?: boolean;
};
