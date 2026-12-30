import type { Metadata, Viewport } from "next";
import { Mukta } from "next/font/google";
import { BRAND_NAME } from "@/lib/brand";
import "./globals.css";

// Mukta carries Devanagari too, so Hindi papers match the rest of the app.
const ui = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ui", display: "swap" });

export const metadata: Metadata = {
  title: { default: BRAND_NAME, template: `%s | ${BRAND_NAME}` },
  description: "Turn your PDFs into organised MCQ practice for UPSC, SSC, Railway and Banking exams, with performance tracking and an AI mentor.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#08205c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ui.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
