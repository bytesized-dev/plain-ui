"use client";

import { MonitorIcon } from "@/components/icons/monitor";
import { SmartphoneIcon } from "@/components/icons/smartphone";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const ROW = "flex items-center justify-between gap-6 text-ink-2";

export default function ToggleGroupDemo() {
  return (
    <div className="grid w-full max-w-[280px] gap-3">
      <div className={ROW}>
        Theme
        <ToggleGroup type="single" defaultValue="dark" aria-label="Theme">
          <ToggleGroupItem value="light">Light</ToggleGroupItem>
          <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className={ROW}>
        Window
        <ToggleGroup type="single" defaultValue="computer" aria-label="Window">
          <ToggleGroupItem value="computer" aria-label="Computer">
            <MonitorIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="phone" aria-label="Phone">
            <SmartphoneIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className={ROW}>
        Show
        <ToggleGroup type="multiple" defaultValue={["free", "pro"]} aria-label="Show">
          <ToggleGroupItem value="free">Free</ToggleGroupItem>
          <ToggleGroupItem value="pro">Pro</ToggleGroupItem>
          <ToggleGroupItem value="new">New</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}
