"use client";

import { BookmarkIcon } from "@/components/icons/bookmark";
import { PanelLeftIcon } from "@/components/icons/panel-left";
import { VolumeIcon } from "@/components/icons/volume";
import { Toggle } from "@/components/ui/toggle";

export default function ToggleDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Toggle variant="outline" className="rounded-full px-3.5" defaultPressed>
        <BookmarkIcon />
        Save for later
      </Toggle>
      <div className="flex items-center gap-1">
        <Toggle aria-label="Icon sounds" defaultPressed>
          <VolumeIcon />
        </Toggle>
        <Toggle aria-label="Sidebar">
          <PanelLeftIcon />
        </Toggle>
      </div>
    </div>
  );
}
