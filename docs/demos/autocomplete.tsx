"use client";

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete";
import { Label } from "@/components/ui/label";

const WORDS = ["button", "calendar", "chart", "chat", "checkout", "form", "menu", "sign in", "table"];

export default function AutocompleteDemo() {
  return (
    <div className="grid w-full max-w-[260px] gap-1.5">
      <Label htmlFor="autocomplete-word">Look for</Label>
      <Autocomplete items={WORDS}>
        <AutocompleteInput id="autocomplete-word" placeholder="Type what you need" />
        <AutocompleteContent>
          <AutocompleteEmpty>No part has that name. Press Enter to look anyway.</AutocompleteEmpty>
          <AutocompleteList>
            {(word: string) => (
              <AutocompleteItem key={word} value={word}>
                {word}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <p className="text-[13px] text-ink-2">Any text is allowed. The list only suggests.</p>
    </div>
  );
}
