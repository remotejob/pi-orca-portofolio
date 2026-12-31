import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "field-sizing-content min-h-24 w-full resize-none rounded-md bg-card px-4 py-3 text-lg text-card-foreground placeholder:text-muted-foreground disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
