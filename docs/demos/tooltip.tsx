"use client";

import { LinkIcon } from "@/components/icons/link";
import { CodeIcon } from "@/components/icons/code";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function TooltipDemo() {
  return (
    <div className="flex gap-1.5">
      {[
        { icon: <CodeIcon />, label: "Copy code", key: "C" },
        { icon: <BookmarkIcon />, label: "Save", key: "S" },
        { icon: <LinkIcon />, label: "Copy link", key: "L" },
      ].map((t) => (
        <Tooltip key={t.label}>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="icon" aria-label={t.label}>
              {t.icon}
            </Button>
          </TooltipTrigger>
          <TooltipContent shortcut={t.key}>{t.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
