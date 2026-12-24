import Image from "next/image";
import { bio, profile } from "@/data/profile";
import { getLanguage } from "@/lib/text/server";
import { cn } from "@/lib/utils";

export async function Polaroid({ sizes, className }: { sizes: string; className?: string }) {
  const { portrait, location } = profile;
  const { portraitAlt } = bio[await getLanguage()];
  return (
    <figure className={cn(
      "rotate-[1.6deg] bg-(--photo) p-2 pb-1.5 text-(--art-ink) shadow-[0_14px_30px_-18px_rgb(var(--shadow)/0.7)] hover:rotate-0 motion-safe:transition-[rotate] motion-safe:duration-400 motion-safe:ease-(--ease)",
      className,
    )}>
      <Image
        {...portrait}
        alt={portraitAlt}
        sizes={sizes}
        className="aspect-[4/5] w-full object-cover object-[50%_40%]"
        preload
      />
      <figcaption className="pt-1.5 text-center font-mono text-[0.6875rem]">{location}</figcaption>
    </figure>
  );
}
