import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/types/project";

// Expects images that exist. Intrinsic sizes keep proportions and reserve space.
export function ProjectGallery({ images }: { images: readonly ProjectImage[] }) {
  const columns = images.length > 1;

  return (
    <ul className={cn(
      "grid gap-8 @2xl:gap-10",
      columns && "@2xl:grid-cols-2 @2xl:[&>li:last-child:nth-child(odd)]:col-span-2",
    )}>
      {images.map(({ src, alt, width, height, caption }) => (
        <li key={src}>
          <figure>
            <div className="gallery-image overflow-hidden rounded-sm bg-surface">
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes={columns
                  ? "(min-width: 1408px) 620px, (min-width: 768px) 50vw, 100vw"
                  : "(min-width: 1408px) 1280px, 100vw"}
                className="h-auto w-full"
              />
            </div>
            {caption && <figcaption className="mt-3 max-w-[68ch] text-sm text-muted-foreground">{caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}
