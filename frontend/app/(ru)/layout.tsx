import type { ReactNode } from "react";
import { Document, pageMetadata } from "@/components/document";

export const metadata = pageMetadata("ru");

export default function RussianLayout({ children }: { children: ReactNode }) {
  return <Document locale="ru">{children}</Document>;
}
