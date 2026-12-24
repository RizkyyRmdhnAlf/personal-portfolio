import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { text } = await getText();
  return { title: text.notFound.title };
}

// proxy.ts sends unknown addresses here. Prerendering this page keeps the 404 status.
export default function UnknownAddress() {
  notFound();
}
