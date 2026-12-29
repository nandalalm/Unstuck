import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { LoadingBar } from "@/components/loading-bar";
import { BottomTabs } from "@/components/primary-tabs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { industries, meta } from "@/content";
import { siteCopy } from "@/content/copy";
import { allowSearchEngines, siteUrl } from "@/lib/site";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hanken",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: `${meta.name}: ${meta.title}`, template: `%s | ${meta.name}` },
  description: siteCopy.description,
  authors: [{ name: meta.author.name, url: meta.author.portfolio }],
  openGraph: { type: "website", siteName: meta.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  robots: allowSearchEngines ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0b3b36",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={hanken.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only z-40 rounded-xl bg-oat text-ink px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          {siteCopy.skip}
        </a>
        <SmoothScroll />
        <LoadingBar />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <BottomTabs industries={industries.map(({ slug }) => slug)} />
      </body>
    </html>
  );
}
