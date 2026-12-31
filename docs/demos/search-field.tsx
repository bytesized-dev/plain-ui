"use client";

import { useState } from "react";

import { ComponentIcon } from "@/components/icons/component";
import { SearchField } from "@/components/ui/search-field";

const PARTS = ["Button", "Command menu", "Data table", "Date picker", "Dialog", "Trend chart"];

export default function SearchFieldDemo() {
  const [query, setQuery] = useState("");
  const found = PARTS.filter((i) => i.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="w-full max-w-[300px]">
      <SearchField value={query} onValueChange={setQuery} placeholder="Search components" shortcut="/" aria-label="Search components" />
      <ul className="mt-2 grid text-[length:var(--fs-ui)]">
        {found.slice(0, 4).map((part) => (
          <li key={part} className="flex h-9 items-center gap-2 border-b border-line px-1 last:border-b-0">
            <ComponentIcon className="size-4 text-ink-3" />
            <span className="truncate">{part}</span>
          </li>
        ))}
        {found.length === 0 && <li className="py-4 text-center text-ink-2">No component matches.</li>}
      </ul>
    </div>
  );
}
