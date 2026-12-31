"use client";

import { SearchIcon } from "@/components/icons/search";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

const KEYS: [name: string, keys: string[]][] = [
  ["Move", ["↑", "↓"]],
  ["Open", ["↵"]],
  ["Close", ["Esc"]],
];

export default function KbdDemo() {
  return (
    <div className="grid w-full max-w-[280px] gap-2 text-ink-2">
      <div className="mb-1 flex h-10 items-center gap-2.5 rounded-pill border border-line px-3.5">
        <SearchIcon className="size-4" />
        <span className="flex-1">Search</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>
      {KEYS.map(([name, keys]) => (
        <div key={name} className="flex h-7 items-center justify-between px-3.5">
          {name}
          <KbdGroup>
            {keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </KbdGroup>
        </div>
      ))}
    </div>
  );
}
