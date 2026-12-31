"use client";

import { setIconSounds, useIconSounds } from "@/components/icons/icon-sounds";
import { VolumeIcon } from "@/components/icons/volume";
import { VolumeOffIcon } from "@/components/icons/volume-off";
import { PILL } from "@/components/site/filter-row";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Turns the sound of the icons on and off, for the whole site and the next visit. It is off until someone does.
 * `named` is for the row over a list, where it looks like the choices beside it and says what it is.
 */
export function IconSoundSwitch({ named, className }: { named?: boolean; className?: string }) {
  const { on } = useIconSounds();
  const Drawing = on ? VolumeIcon : VolumeOffIcon;
  const props = { "aria-label": "Sound", "aria-pressed": on, title: on ? "Turn the sound off" : "Turn the sound on", onClick: () => setIconSounds({ on: !on }) };
  if (named)
    return (
      <button type="button" {...props} className={cn(PILL, "gap-1.5", className)}>
        <Drawing play="none" />
        <span className="max-lg:hidden">Sound</span>
      </button>
    );
  return (
    <Button variant="ghost" size="icon-md" {...props} className={cn("rounded-full", className)}>
      <Drawing play="none" />
    </Button>
  );
}
