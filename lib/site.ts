import { profile } from "@/data/profile";

export const siteTitle = `${profile.name} | Developer Portfolio`;
export const pageTitle = (title: string) => `${title} | ${profile.name}`;
