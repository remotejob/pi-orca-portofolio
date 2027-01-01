import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Contact — Aleksey Bazukin",
};

export default function Page() {
  return <ContactPage locale="en" />;
}
