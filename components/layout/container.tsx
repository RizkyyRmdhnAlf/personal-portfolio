import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[calc(80rem+2*var(--gutter))] px-(--gutter)",
        className,
      )}
      {...props}
    />
  );
}
