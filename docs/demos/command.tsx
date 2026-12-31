"use client";

import { useState } from "react";

import { BlocksIcon } from "@/components/icons/blocks";
import { ComponentIcon } from "@/components/icons/component";
import { CopyIcon } from "@/components/icons/copy";
import { MoonIcon } from "@/components/icons/moon";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command";

export default function CommandDemo() {
  /* cmdk scrolls its selected item into view on mount, which would move the
     page. Starting with a value that matches nothing leaves it where it is. */
  const [value, setValue] = useState("-");
  return (
    <div className="w-full max-w-[340px] overflow-hidden rounded-xl border border-line shadow-pop">
      <Command label="Command menu" value={value} onValueChange={setValue}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Go to">
            <CommandItem>
              <ComponentIcon />
              Components
              <CommandShortcut>G C</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <BlocksIcon />
              Blocks
              <CommandShortcut>G B</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem>
              <CopyIcon />
              Copy install command
              <CommandShortcut>C</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <MoonIcon />
              Switch to dark
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}
