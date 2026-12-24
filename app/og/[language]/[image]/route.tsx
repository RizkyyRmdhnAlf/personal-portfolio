import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { getProject, projects } from "@/data/projects";
import { isLanguage, languages } from "@/lib/language";
import { HomeImage, ProjectImage, shareFonts } from "@/lib/share-image";
import { shareImageSize } from "@/lib/site";

export function generateStaticParams() {
  const images = ["home", ...projects.en.map(({ slug }) => slug)];
  return languages.flatMap(({ value }) => images.map((image) => ({ language: value, image: `${image}.png` })));
}

// The pictures shown when a page is shared, for example /og/en/home.png. All are made while building.
export async function GET(_request: Request, { params }: RouteContext<"/og/[language]/[image]">) {
  const { language, image } = await params;
  const name = image.match(/^(.+)\.png$/)?.[1];
  if (!isLanguage(language) || !name) notFound();
  const project = getProject(name, language);
  if (!project && name !== "home") notFound();

  return new ImageResponse(
    project ? <ProjectImage project={project} /> : <HomeImage language={language} />,
    { ...shareImageSize, fonts: shareFonts },
  );
}
