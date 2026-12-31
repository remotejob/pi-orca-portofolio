import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { portfolio } from "@/lib/portfolio";
import "./globals.css";

const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen" });
const { name, role, lead } = portfolio.profile;

export const metadata: Metadata = {
  title: `${name}, ${role}`,
  description: `${lead} Projects, experience and a live AI demo.`,
  // Change to true when the site should appear in search results.
  robots: { index: false, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={familjen.variable}>
      <body>{children}</body>
    </html>
  );
}
