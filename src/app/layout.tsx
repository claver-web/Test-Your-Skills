import type { Metadata, Viewport } from "next";
import { Montserrat, Mukta } from "next/font/google";
import { BRAND_NAME } from "@/lib/brand";
import "./globals.css";

// Mukta carries Devanagari too, so Hindi papers match the rest of the app.
const ui = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ui", display: "swap" });
// Only for the headline on the home page.
const hero = Montserrat({ subsets: ["latin"], weight: "800", variable: "--font-hero", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://test-your-skills.vercel.app"),
  openGraph: { siteName: BRAND_NAME, images: ["/art/hero-wide.webp"] },
  title: { default: BRAND_NAME, template: `%s | ${BRAND_NAME}` },
  description: "Turn your PDFs into organised MCQ practice for UPSC, SSC, Railway and Banking exams, with performance tracking and an AI mentor.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#030c26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${hero.variable} scroll-smooth`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
