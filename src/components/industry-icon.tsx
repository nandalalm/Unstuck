import type { ReactNode } from "react";

const icons: Record<string, ReactNode> = {
  restaurants: <path pathLength={1} d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2.5-3-5.5S15.3 3 17 3Z" />,
  textile: <path pathLength={1} d="m8 3-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-1 2.5-7 2.5-8 0Z" />,
  travel: <path pathLength={1} d="M4 8h16v12H4zM9 8V4h6v4M9 8v12M15 8v12" />,
  clinics: <path pathLength={1} d="M4 4h16v16H4zM12 8v8M8 12h8" />,
  education: <path pathLength={1} d="m2 9 10-5 10 5-10 5zM6 11v6c3 2.5 9 2.5 12 0v-6M22 9v6" />,
  "real-estate": <path pathLength={1} d="M5 21V3h9v18M14 9h5v12M3 21h18M8 7h3M8 11h3M8 15h3" />,
  supermarkets: <path pathLength={1} d="M2 4h3l3 11h10l3-8H6M9 20h.01M17 20h.01" />,
  distribution: <path pathLength={1} d="M2 6h12v11H2zM14 10h4l4 4v3h-8zM6 20h.01M18 20h.01" />,
  automobile: <path pathLength={1} d="M3 17v-5l2-1 2-5h10l2 5 2 1v5zM5 11h14M6 17v3M18 17v3M7 14h.01M17 14h.01" />,
  manufacturing: <path pathLength={1} d="M3 21V10l6 4v-4l6 4V3h5v18zM8 17h.01M12 17h.01M16 17h.01" />,
};

export function IndustryIcon({ slug, className = "size-7" }: { slug: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[slug]}
    </svg>
  );
}
