"use client";

import { CopyButton } from "@/components/ui/copy-button";

export default function CopyButtonDemo() {
  const command = "npx shadcn@latest add @plain-ui/button";
  return (
    <div className="grid w-full max-w-[330px] gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Install</span>
        <CopyButton value="Add the Plain UI button to this page." variant="secondary" size="sm" className="text-ink">
          Copy prompt
        </CopyButton>
      </div>
      <div className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-line bg-canvas pr-1.5 pl-3.5 font-mono text-[12px]">
        <span className="min-w-0 flex-1 truncate">{command}</span>
        <CopyButton value={command} label="Copy command" />
      </div>
      <CopyButton value="https://plainui.dev/components/button" variant="outline" size="default" className="justify-self-start text-ink">
        Copy link
      </CopyButton>
    </div>
  );
}
