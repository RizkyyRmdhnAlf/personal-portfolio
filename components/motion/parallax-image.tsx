"use client";

import Image, { type ImageProps } from "next/image";
import { scroll } from "motion";
import { useEffect, useRef } from "react";
import { useMotionAllowed } from "./settings";

type ParallaxProps = Omit<ImageProps, "fill" | "width" | "height"> & {
  width: number;
  height: number;
};

export function ParallaxImage({ alt, width, height, ...props }: ParallaxProps) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();

  useEffect(() => {
    const target = frame.current;
    const layer = image.current;
    if (!allowed || !target || !layer) return;

    const stop = scroll((progress) => {
      layer.style.transform = `translateY(${12 - progress * 24}px)`;
    }, { target, offset: ["start end", "end start"] });
    return () => {
      stop();
      layer.style.removeProperty("transform");
    };
  }, [allowed]);

  return (
    <div ref={frame} className="overflow-hidden">
      <div ref={image} className="-my-[12px]">
        <Image sizes="100vw" {...props} alt={alt} width={width} height={height} style={{ width: "100%", height: "auto", ...props.style }} />
      </div>
    </div>
  );
}
