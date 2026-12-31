import type { Metadata } from "next";
import type { ReactNode } from "react";
import { golos } from "@/lib/font";
import { dictionaries, LANGUAGES, type Locale } from "@/lib/i18n";
import { portfolios } from "@/lib/portfolio";
import "@/app/globals.css";

const SITE = "https://portafolio-pi.alexitalialainen.workers.dev";

export function pageMetadata(locale: Locale): Metadata {
  const { name, role, lead } = portfolios[locale].profile;
  const languages = Object.fromEntries(LANGUAGES.map(({ locale, path }) => [locale, path]));
  return {
    metadataBase: new URL(SITE),
    title: `${name}, ${role}`,
    description: `${lead} ${dictionaries[locale].description}`,
    alternates: { languages: { ...languages, "x-default": languages.ru } },
    // Change to true when the site should appear in search results.
    robots: { index: false, follow: true },
  };
}

/** The outer HTML of every page. Each language has its own root layout, so `lang` is right in the exported file. */
export function Document({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} className={golos.variable}>
      <body>{children}</body>
    </html>
  );
}
