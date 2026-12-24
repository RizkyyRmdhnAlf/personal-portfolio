import Image from "next/image";
import { publicAssetExists } from "@/lib/assets";
import { getText } from "@/lib/text/server";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";
import { ProjectArt } from "./project-art";

// The real cover when the file exists, otherwise the project's illustration.
export async function ProjectCover({ project, sizes, preload, className }: {
  project: Project;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  const { coverImage, imageAlt, title, slug } = project;
  const { text } = await getText();

  return (
    <div className={cn("relative aspect-video overflow-hidden bg-surface", className)}>
      {publicAssetExists(coverImage) ? (
        <Image
          src={coverImage}
          alt={imageAlt ?? text.projects.cover(title)}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      ) : (
        <ProjectArt slug={slug} className="absolute inset-0 size-full" />
      )}
    </div>
  );
}
