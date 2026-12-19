export type Experience = {
  id: string;
  title: string;
  organization: string;
  category: "Organization" | "Academic Project" | "Education";
  startDate: number;
  endDate?: number | "Present";
  description: string;
  responsibilities?: readonly string[];
  activities?: readonly string[];
  skills?: readonly string[];
  image?: string;
  imageAlt?: string;
  documentation?: readonly { image: string; imageAlt: string }[];
  featured?: boolean;
};
