"use client";

import { Separator } from "@/components/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-[300px]">
      <p className="font-medium">Trend chart</p>
      <p className="mt-1 text-ink-2">A line over time, with a value where you point.</p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-3 text-ink-2">
        <span>Free</span>
        <Separator orientation="vertical" />
        <span>4 examples</span>
        <Separator orientation="vertical" />
        <span>1 file</span>
      </div>
    </div>
  );
}
