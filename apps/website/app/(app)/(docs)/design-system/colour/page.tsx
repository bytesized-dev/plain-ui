import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { SHADOWS } from "@/lib/design-tokens";

export const metadata: Metadata = docMeta("/design-system/colour");

function Samples() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 p-7 sm:grid-cols-4">
      {SHADOWS.map((sh) => (
        <div key={sh.cls} className="grid justify-items-center gap-3">
          <div aria-hidden className={`size-16 rounded-xl border border-line bg-surface ${sh.cls}`} />
          <p className="font-mono text-[12px] text-ink-2">{sh.cls}</p>
        </div>
      ))}
    </div>
  );
}

const DEMOS = {
  shadows: (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="light bg-canvas text-ink">
        <Samples />
      </div>
      <div className="dark border-t border-line bg-canvas text-ink">
        <Samples />
      </div>
    </div>
  ),
  stack: (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <div key={mode} className={`${mode} rounded-xl border border-line bg-canvas p-4 text-ink`}>
          <p className="font-mono text-[12px] text-ink-2">canvas</p>
          <div className="mt-3 rounded-lg border border-line bg-page p-4">
            <p className="font-mono text-[12px] text-ink-2">page</p>
            <div className="mt-3 rounded-lg border border-line bg-surface p-4 shadow-card">
              <p className="font-mono text-[12px] text-ink-2">surface</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  ),
};

export default function Page() {
  return <DocPage href="/design-system/colour" demos={DEMOS} />;
}
