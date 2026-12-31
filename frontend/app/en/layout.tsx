import type { ReactNode } from "react";
import { Document, pageMetadata } from "@/components/document";

export const metadata = pageMetadata("en");

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <Document locale="en">{children}</Document>;
}
