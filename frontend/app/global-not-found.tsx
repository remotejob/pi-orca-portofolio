import type { Metadata } from "next";
import { Document } from "@/components/document";
import { Button } from "@/components/ui/button";
import { dictionaries } from "@/lib/i18n";

export const metadata: Metadata = { title: "Страница не найдена / Page not found" };

// One file answers every unknown address, so it speaks both languages.
export default function GlobalNotFound() {
  const ru = dictionaries.ru.notFound;
  const en = dictionaries.en.notFound;
  return (
    <Document locale="ru">
      <main className="grid min-h-dvh content-center bg-deep py-12 text-white">
        <div className="track w-full">
          <h1 className="station text-4xl font-bold tracking-tight sm:text-5xl">{ru.title}</h1>
          <p className="mt-5 text-xl text-panel-muted">{ru.text}</p>
          <Button asChild className="mt-8">
            <a href="/">{ru.home}</a>
          </Button>
          <div lang="en" className="mt-14">
            <h2 className="text-2xl font-bold sm:text-3xl">{en.title}</h2>
            <p className="mt-3 text-lg text-panel-muted">{en.text}</p>
            <Button asChild variant="outline" className="mt-6">
              <a href="/en/">{en.home}</a>
            </Button>
          </div>
        </div>
      </main>
    </Document>
  );
}
