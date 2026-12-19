export type Project = {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  description?: string;
  category: string;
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
