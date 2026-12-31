import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { ModeSeg } from "@/components/site/look";
import { LIGHT_MODE } from "@/lib/light-mode";

export const metadata: Metadata = docMeta("/docs/dark-mode");

const ISLANDS = (
  <div className="grid gap-3 sm:grid-cols-2">
    {(["light", "dark"] as const).map((m) => (
      <div key={m} className={`${m} rounded-xl border border-line bg-page p-5 text-ink`}>
        <p className="font-mono text-[12.5px] text-ink-2">class=&quot;{m}&quot;</p>
        <p className="mt-2 font-medium">Always {m}</p>
        <p className="mt-1 text-[14px] text-ink-2">{LIGHT_MODE ? "This box ignores the switch above." : "This box ignores the mode of the page."}</p>
      </div>
    ))}
  </div>
);

export default function Page() {
  return <DocPage href="/docs/dark-mode" demos={{ mode: LIGHT_MODE ? <ModeSeg /> : null, islands: ISLANDS }} />;
}
