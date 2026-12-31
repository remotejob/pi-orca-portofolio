import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One stop on the line that runs down the page. */
export function Stop({
  id,
  title,
  className,
  last = false,
  children,
}: {
  id: string;
  title: string;
  className?: string;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-0", className)}>
      <div className="track">
        <div aria-hidden className={cn("line", last && "line-end")} />
        <div className="py-16 sm:py-24">
          <h2 id={`${id}-title`} className="station text-4xl font-bold tracking-tight sm:text-5xl">
            {title}
          </h2>
          <div className="mt-8 sm:mt-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
