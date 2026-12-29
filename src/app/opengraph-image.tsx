import { meta } from "@/content";
import { previewImage, previewSize } from "@/lib/preview-image";

export const size = previewSize;
export const contentType = "image/png";
export const alt = meta.title;

export default function Image() {
  return previewImage({ title: meta.title, note: meta.name });
}
