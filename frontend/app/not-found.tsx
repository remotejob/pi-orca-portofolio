import type { Metadata } from "next";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh content-center bg-deep text-white">
      <div className="track w-full">
        <h1 className="station text-5xl font-bold tracking-tight">This page does not exist</h1>
        <p className="mt-5 text-xl text-panel-muted">The address may be mistyped, or the page has moved.</p>
        <Button asChild className="mt-8">
          <a href="/">Go to the home page</a>
        </Button>
      </div>
    </main>
  );
}
