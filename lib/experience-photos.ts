import { publicAssetExists } from "@/lib/assets";
import type { Experience } from "@/types/experience";

// The cover first, then the documentation. Only photos whose file is in public/.
export function getExperiencePhotos({ image, imageAlt, documentation = [] }: Experience) {
  return [...(image && imageAlt ? [{ image, imageAlt }] : []), ...documentation]
    .filter((photo) => publicAssetExists(photo.image));
}
