"use client";

import { useState } from "react";

import { ExpandIcon } from "@/components/icons/expand";
import { LinkIcon } from "@/components/icons/link";
import { MoreIcon } from "@/components/icons/more";
import { CodeIcon } from "@/components/icons/code";
import { TrashIcon } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DropdownMenuDemo() {
  const [saved, setSaved] = useState(true);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <MoreIcon />
          More
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem>
          <CodeIcon />
          Copy code
          <DropdownMenuShortcut>C</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <LinkIcon />
          Copy link
          <DropdownMenuShortcut>L</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <ExpandIcon />
          Open in a new tab
          <DropdownMenuShortcut>O</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem inset checked={saved} onCheckedChange={setSaved}>
          Save for later
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <TrashIcon />
          Remove from history
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
