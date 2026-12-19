export type TechnologyCategory =
  | "Programming Languages"
  | "Web Development"
  | "Database"
  | "Data Science and Visualization"
  | "Cloud and Infrastructure"
  | "Big Data and Parallel Computing"
  | "Internet of Things"
  | "Development Tools"
  | "Development Methodology";

export type Technology = {
  id: string;
  name: string;
  category: TechnologyCategory;
  relatedProjects?: readonly string[];
  optionalIcon?: string;
};
