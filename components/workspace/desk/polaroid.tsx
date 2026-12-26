import Image from "next/image";
import { bio, profile } from "@/data/profile";
import { getLanguage } from "@/lib/text/server";
import { cn } from "@/lib/utils";

export async function Polaroid({ sizes, tall, className }: {
  sizes: string;
  // As high as its place, instead of a height that follows from the width.
  tall?: boolean;
  className?: string;
}) {
  const { portrait, location } = profile;
  const { portraitAlt } = bio[await getLanguage()];
  return (
    <figure className={cn(
      "rotate-[1.6deg] bg-(--photo) p-2 pb-1.5 text-(--art-ink) shadow-[0_14px_30px_-18px_rgb(var(--shadow)/0.7)] hover:rotate-0 motion-safe:transition-[rotate] motion-safe:duration-400 motion-safe:ease-(--ease)",
      tall && "flex flex-col",
      className,
    )}>
      <Image
        {...portrait}
        alt={portraitAlt}
        sizes={sizes}
        className={cn("w-full object-cover object-[50%_40%]", tall ? "h-0 min-h-44 grow desk:min-h-0" : "aspect-[4/5]")}
        preload
      />
      <figcaption className="pt-1.5 text-center font-mono text-[0.6875rem]">{location}</figcaption>
    </figure>
  );
}
