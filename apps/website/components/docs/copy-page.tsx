"use client";

import { useState } from "react";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { FileTextIcon } from "@/components/icons/file-text";
import { useCloseOnLeave } from "@/components/site/leave";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { addressOf } from "@/lib/addresses";

import { PROVIDERS } from "./providers";

const CHATS = PROVIDERS.filter((one) => one.id === "claude" || one.id === "chatgpt");

async function load(address: string) {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`${address} answered ${answer.status}`);
  return answer.text();
}

/** The page as markdown: on the clipboard, in a new tab, or handed to a chat. */
export function CopyPage({ href }: { href: string }) {
  const [open, setOpen] = useState(false);
  useCloseOnLeave(open, setOpen);
  const markdown = `${href}.md`;
  const prompt = encodeURIComponent(`Read ${addressOf(markdown)} and use it to answer my questions about Plain UI.`);
  return (
    <div className="flex gap-px print:hidden">
      <CopyButton value={() => load(markdown)} variant="secondary" size="sm" className="rounded-r-none text-ink">
        Copy page
      </CopyButton>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon-sm" aria-label="More ways to read this page" className="rounded-l-none">
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem asChild>
            <a href={markdown} target="_blank" rel="noopener noreferrer">
              <FileTextIcon />
              View as markdown
              <ArrowUpRightIcon className="ml-auto text-ink-3" />
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Open in</DropdownMenuLabel>
          {CHATS.map((one) => (
            <DropdownMenuItem key={one.id} asChild>
              <a href={one.href(prompt)} target="_blank" rel="noopener noreferrer">
                <one.icon />
                {one.label}
              </a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
