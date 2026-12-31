import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { PlusIcon } from "@/components/icons/plus";
import { SearchIcon } from "@/components/icons/search";
import { SlidersIcon } from "@/components/icons/sliders";
import { TrashIcon } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export const metadata: Metadata = docMeta("/design-system/iconography");

const DEMOS = {
  icons: (
    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-line bg-surface p-5 text-ink-2 shadow-card">
      <SearchIcon className="size-4" />
      <PlusIcon className="size-4" />
      <SlidersIcon className="size-4" />
      <TrashIcon className="size-4" />
      <ChevronDownIcon className="size-4" />
      <CheckIcon className="size-4" />
      <span className="ml-auto flex items-center gap-2">
        <Button variant="secondary">
          <PlusIcon />
          New issue
        </Button>
        <Button variant="ghost" size="icon" aria-label="Settings">
          <SlidersIcon />
        </Button>
      </span>
    </div>
  ),
  focus: (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-surface p-5 shadow-card">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Input placeholder="Name" aria-label="Example input" className="w-40" />
      <Checkbox aria-label="Example checkbox" />
      <Switch aria-label="Example switch" />
    </div>
  ),
};

export default function Page() {
  return <DocPage href="/design-system/iconography" demos={DEMOS} />;
}
