import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { DensitySeg } from "@/components/site/look";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = docMeta("/design-system/typography");

const DEMOS = {
  density: (
    <>
      <DensitySeg />
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface p-5 shadow-card">
        <Input placeholder="Search" aria-label="Example input" className="w-44" />
        <Button variant="secondary">Filter</Button>
        <Button>New issue</Button>
      </div>
    </>
  ),
};

export default function Page() {
  return <DocPage href="/design-system/typography" demos={DEMOS} />;
}
