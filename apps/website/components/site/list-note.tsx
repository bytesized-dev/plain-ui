import { cn } from "@/lib/utils";

/** What stands in the place of a list that has nothing to show: one sentence, and a small button beside it that helps. */
export function ListNote({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("flex min-h-40 flex-wrap items-start gap-3 text-[15.5px] text-ink-2", className)} {...props} />;
}
