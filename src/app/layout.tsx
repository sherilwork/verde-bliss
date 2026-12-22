import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

// One typeface for the page and the carton print (the engine reads --font-face).
const face = Host_Grotesk({ subsets: ["latin"], variable: "--font-face", display: "swap" });

export const metadata: Metadata = { title: SITE.title, description: SITE.description };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={face.variable}>
      <body>{children}</body>
    </html>
  );
}
