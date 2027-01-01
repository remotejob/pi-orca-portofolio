import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Связаться со мной — Алексей Базукин",
};

export default function Page() {
  return <ContactPage locale="ru" />;
}
