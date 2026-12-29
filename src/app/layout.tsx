import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import "./globals.css";

// Both families are from Ek Type and carry Devanagari, so Hindi papers match the rest of the app.
const head = Baloo_2({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const ui = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ui", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ExamPrep AI", template: "%s | ExamPrep AI" },
  description: "Turn your PDFs into organised MCQ practice for UPSC, SSC, Railway and Banking exams, with performance tracking and an AI mentor.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${ui.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
