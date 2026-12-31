"use client";

import { useState } from "react";

import { PROVIDERS, copy } from "@/components/docs/providers";
import { loadSource } from "@/components/docs/source";
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { BracesIcon } from "@/components/icons/braces";
import { ClipboardIcon } from "@/components/icons/clipboard";
import { FileTextIcon } from "@/components/icons/file-text";
import { MessageTextIcon } from "@/components/icons/message-text";
import { MoreIcon } from "@/components/icons/more";
import { useCloseOnLeave } from "@/components/site/leave";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import type { ItemData, ItemKind } from "@/lib/item-data";

/** What else someone can take from an item: a prompt for an AI tool, its code and its files. */
export function ItemMore({ kind, name, of, data, size, className }: { kind: ItemKind; name: string; /** The example or the style that shows. */ of?: string; data?: ItemData; size: "icon-md" | "icon-lg"; className?: string }) {
  const [open, setOpen] = useState(false);
  useCloseOnLeave(open, setOpen);
  /* The parts of a whole app have no page as markdown, and a flow of one has several files. */
  const markdown = kind !== "part" && `/${kind}s/${name}.md`;
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size={size} aria-label="More ways to copy and open" className={className}>
          <MoreIcon />
        </Button>
      </DropdownMenuTrigger>
      {data && (
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>Open in</DropdownMenuLabel>
          {PROVIDERS.map((one) => (
            <DropdownMenuItem key={one.id} asChild>
              <a
                href={one.href(encodeURIComponent(data.prompt.link))}
                target="_blank"
                rel="noopener noreferrer"
                /* The link opens the tool. The click also puts the full prompt on the clipboard. */
                onClick={() =>
                  navigator.clipboard.writeText(data.prompt.full).then(
                    () => toast.success("Prompt copied", { description: `Paste it if ${one.label} opens with an empty box.` }),
                    () => {},
                  )
                }
              >
                <one.icon />
                {one.label}
              </a>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => copy(data.prompt.full, "Prompt copied")}>
            <MessageTextIcon />
            Copy a prompt
          </DropdownMenuItem>
          {(data.source || data.code.length > 0) && (
          <DropdownMenuItem onSelect={() => copy(data.source ? loadSource(data.source).then(({ text }) => text) : (data.code.find((one) => one.of === of) ?? data.code[0]).code, "Code copied")}>
            <ClipboardIcon />
            Copy the code
          </DropdownMenuItem>
          )}
          {(markdown || data.source) && <DropdownMenuSeparator />}
          {markdown && (
          <DropdownMenuItem asChild>
            <a href={markdown} target="_blank" rel="noopener noreferrer">
              <FileTextIcon />
              Page as markdown
              <ArrowUpRightIcon className="ml-auto text-ink-3" />
            </a>
          </DropdownMenuItem>
          )}
          {!data.install.includes(" ") && (
          <DropdownMenuItem asChild>
            <a href={`/r/${data.install.replace("@plain-ui/", "")}.json`} target="_blank" rel="noopener noreferrer">
              <BracesIcon />
              Registry JSON
              <ArrowUpRightIcon className="ml-auto text-ink-3" />
            </a>
          </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}
