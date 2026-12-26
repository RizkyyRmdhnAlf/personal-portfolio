"use client";

import Image from "next/image";
import { useMotionAllowed } from "@/components/motion/settings";
import { useText } from "@/components/providers/language-provider";
import { IdCard } from "../lanyard/id-card";
import { useDesk } from "../launch";
import { useArea } from "../use-area";

// Rizky's ID card on its lanyard, in the profile widget. Only on the desk: smaller screens show the photo.
export function DeskIdCard({ portrait, ...card }: {
  portrait: { src: string; width: number; height: number };
  name: string;
  caption: string;
  role: string;
  status?: string;
}) {
  const { desk: text } = useText();
  const { width, height } = useArea();
  const desk = useDesk();
  const allowed = useMotionAllowed();
  const still = !desk || !allowed;
  return (
    <IdCard
      // A card that hangs still is only measured once, so another window size gets a new one.
      key={desk && !allowed ? `${width}x${height}` : "moving"}
      {...card}
      // The button around it has its own name, so this text would not be read.
      photo={<Image {...portrait} alt="" sizes="200px" loading="eager" />}
      label={text.turnCard}
      still={still}
      // It swings in past the edge of the widget. globals.css keeps it above the others meanwhile.
      className={still ? undefined : "swings-in"}
    />
  );
}
