"use client";

import { CopyButton } from "@/components/ui/copy-button";
import { toast } from "@/components/ui/toast";
import { RUNNERS } from "@/lib/install";
import { cn } from "@/lib/utils";

/** Copies the command that installs something. */
export function CopyInstall({ item, title, className }: { item: string; title: string; className?: string }) {
  return (
    <CopyButton
      size="md"
      variant="default"
      /* The one that the terminal under the preview shows first. */
      value={`${RUNNERS.pnpm} shadcn@latest add ${item}`}
      copiedLabel="Copied"
      failedLabel="Not copied"
      aria-description={`Installs the ${title}`}
      onCopyError={() => toast.error("Could not reach the clipboard")}
      className={cn("h-9 px-4 text-[14px] text-primary-foreground", className)}
    >
      Copy command
    </CopyButton>
  );
}
