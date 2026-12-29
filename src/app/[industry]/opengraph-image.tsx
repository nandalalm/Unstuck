import { notFound } from "next/navigation";
import { industries } from "@/content";
import { imageCopy } from "@/content/copy";
import { previewImage, previewSize } from "@/lib/preview-image";

export const size = previewSize;
export const contentType = "image/png";
export const alt = imageCopy.industry;
export const dynamicParams = false;

export const generateStaticParams = () => industries.map((industry) => ({ industry: industry.slug }));

export default async function Image({ params }: { params: Promise<{ industry: string }> }) {
  const { industry: slug } = await params;
  const industry = industries.find((item) => item.slug === slug);
  if (!industry) notFound();
  return previewImage({ title: industry.name, note: imageCopy.industry, industry });
}
