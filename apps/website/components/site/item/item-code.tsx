"use client";

import { A } from "@/components/docs/page";
import { SourceView } from "@/components/docs/source-view";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { InstallCommand } from "@/components/site/install";
import { CodeBlock } from "@/components/ui/code-block";
import type { ItemData, ItemKind } from "@/lib/item-data";
import { later } from "@/lib/later";

const GradientCode = later(() => import("@/components/site/gradients/controls").then((m) => m.GradientCode));

function Fold({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group/fold min-w-0">
      <summary className="flex h-12 cursor-pointer list-none items-center gap-2 rounded-full px-1 text-[14px] [overflow-wrap:anywhere] font-medium focus-ring-inset [&::-webkit-details-marker]:hidden">
        <ChevronDownIcon play="none" className="size-4 -rotate-90 text-ink-2 transition-transform duration-(--motion-base) group-open/fold:rotate-0 motion-reduce:transition-none" />
        {title}
      </summary>
      <div className="grid grid-cols-1 gap-3 pb-4">{children}</div>
    </details>
  );
}

export default function CodeParts({ kind, name, data, example }: { kind: ItemKind; name: string; data: ItemData; example: string }) {
  const parts = data.code.filter((one) => one.of === undefined || one.of === example || (kind === "screen" && !one.of));
  return (
    <div className="mx-auto grid max-w-[820px] grid-cols-1 gap-1 [&>*]:min-w-0">
      <Fold title="Install" open>
        <InstallCommand items={data.install} />
        <p className="px-1 text-[13.5px] text-ink-2">
          {data.install.startsWith("@plain-pro/") ? (
            <>
              It needs <A href="/account#pro">your key</A> in your project.
            </>
          ) : (
            <>
              New to Plain UI? <A href="/docs/installation">Add the registry first</A>.
            </>
          )}
        </p>
      </Fold>
      {kind === "gradient" && (
        <Fold title="Usage" open>
          <GradientCode name={name} />
        </Fold>
      )}
      {parts.map((one, n) => (
        <Fold key={`${one.of} ${one.label} ${one.file}`} title={one.file ?? one.label} open={n === 0 && kind !== "gradient"}>
          <CodeBlock code={one.code} html={one.html} />
        </Fold>
      ))}
      {data.source && (
        <Fold title="Code">
          <SourceView address={data.source} />
        </Fold>
      )}
    </div>
  );
}
