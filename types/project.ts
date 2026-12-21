// Broad groups used by the project archive filter. `category` keeps the detailed label.
export type ProjectFilterCategory = "web" | "iot" | "data" | "cloud";

// Width and height are the file's intrinsic size, used to reserve space before loading.
export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type ProjectLink = {
  // Accurate, specific labels such as "GitHub repository" or "Tableau Public dashboard".
  label: string;
  href: string;
};

export type ProjectFeature = {
  title: string;
  description?: string;
};

// A solution is only listed when it is documented.
export type ProjectChallenge = {
  challenge: string;
  solution?: string;
};

// Long-form fields are lists of paragraphs. Omit a field when it is unconfirmed.
type Paragraphs = readonly string[];

export type Project = {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  category: string;
  filterCategory: ProjectFilterCategory;
  year?: number;
  status?: string;
  projectType?: string;
  role?: string;
  teamSize?: number;
  technologies?: readonly string[];
  tools?: readonly string[];
  methodologies?: readonly string[];
  coverImage?: string;
  imageAlt?: string;
  featured: boolean;
  repositoryUrl?: string;
  demoUrl?: string;
  links?: readonly ProjectLink[];
  overview?: Paragraphs;
  problem?: Paragraphs;
  approach?: Paragraphs;
  contribution?: Paragraphs;
  developmentProcess?: Paragraphs;
  keyFeatures?: readonly ProjectFeature[];
  challenges?: readonly ProjectChallenge[];
  gallery?: readonly ProjectImage[];
  outcome?: Paragraphs;
  lessonsLearned?: Paragraphs;
};
