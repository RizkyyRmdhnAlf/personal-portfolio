// Broad groups used by the project archive filter. `category` keeps the detailed label.
export type ProjectFilterCategory = "web" | "iot" | "data" | "cloud";

export type Project = {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  description?: string;
  category: string;
  filterCategory: ProjectFilterCategory;
  year?: number;
  technologies?: readonly string[];
  methodologies?: readonly string[];
  coverImage?: string;
  imageAlt?: string;
  featured: boolean;
  repositoryUrl?: string;
  demoUrl?: string;
  contribution?: string;
  status?: string;
};
