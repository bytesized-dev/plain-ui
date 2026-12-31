"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon } from "@/components/icons/check";
import { DownloadIcon } from "@/components/icons/download";
import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";
import { ShuffleIcon } from "@/components/icons/shuffle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Gradient } from "@/components/ui/gradient";
import { toast } from "@/components/ui/toast";
import { proGradientPicture } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import { useEditor } from "./editor";
import { picture } from "./picture";
import { Words } from "./words";

const FILL = "size-full overflow-hidden";
const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 3];
/** How long the bar stays after the mouse stood still, in milliseconds. */
const RESTS = 2200;

/** The large gradient of the view. One of Pro is a picture, the small one of its card until the large one is here. */
export function GradientStage({ name, title, pro, small }: { name: string; title: string; pro?: boolean; small?: string }) {
  if (pro)
    return (
      <div data-item-thing className={FILL} style={{ background: `center / cover url(${small ?? proGradientPicture(name)})` }}>
        <span className="absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-fill/90 px-3 py-1 text-[13px] text-ink">Static preview</span>
        <img src={proGradientPicture(name, true)} width={1600} height={1164} alt={`The ${title} gradient`} className="size-full object-cover" />
      </div>
    );
  return <Live name={name} />;
}

/** Whether someone is at the picture. A mouse that stands still on it for a moment is not. */
function useAwake() {
  const [awake, setAwake] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = () => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAwake(false), RESTS);
  };
  useEffect(() => {
    timer.current = setTimeout(() => setAwake(false), RESTS);
    return () => clearTimeout(timer.current);
  }, []);
  return [awake, wake] as const;
}

function Live({ name }: { name: string }) {
  const { look, words, speed, pace, moving, move, setPace, shuffle, write } = useEditor(name);
  const [awake, wake] = useAwake();
  const [open, setOpen] = useState(false);

  return (
    <div onPointerMove={wake} onPointerDown={wake} className="relative size-full">
      <Gradient {...look} speed={speed} data-stage data-item-thing className={cn(FILL, "@container")}>
        {words && <Words words={words} look={look} onWrite={write} />}
      </Gradient>
      {/* One bar for what plays, as on a video. It goes away while the mouse rests, and stays for the keyboard and where there is no mouse. */}
      <div data-item-around className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <div
          role="group"
          aria-label="Gradient"
          className={cn("pointer-events-auto flex items-center gap-0.5 rounded-full border border-line bg-raised p-1 text-ink shadow-float transition-opacity duration-(--motion-slow) focus-within:opacity-100 hover:opacity-100", !awake && !open && "[@media(hover:hover)]:opacity-0")}
        >
          <Button variant="ghost" size="md" className="px-3 text-ink" onClick={shuffle}>
            <ShuffleIcon />
            Shuffle
          </Button>
          {/* Nothing moves for someone who asked for less motion, so there is nothing to pause. */}
          <span aria-hidden className="mx-0.5 h-4 w-px bg-line-strong motion-reduce:hidden" />
          <Button variant="ghost" size="icon-md" aria-label={moving ? "Pause" : "Play"} className="text-ink motion-reduce:hidden" onClick={() => move(!moving)}>
            {moving ? <PauseIcon /> : <PlayIcon />}
          </Button>
          <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="md" aria-label={`Speed: ${pace} times`} className="min-w-13 px-2.5 text-ink tabular-nums motion-reduce:hidden">
                {pace}x
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" className="min-w-28">
              <DropdownMenuRadioGroup value={String(pace)} onValueChange={(to) => setPace(Number(to))}>
                {SPEEDS.map((one) => (
                  <DropdownMenuRadioItem key={one} value={String(one)}>
                    {one}x
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

/** Saves what shows as a PNG. With words on it there are two ways to. It stands where other things have their save button. */
export function GradientDownload({ name, className }: { name: string; className?: string }) {
  const { look, words } = useEditor(name);
  const button = useRef<HTMLButtonElement>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [saved]);

  async function save(withWords: boolean) {
    try {
      const file = await picture(button.current!.closest("[data-item-panel]")!, withWords ? { calm: !!words?.calm, background: look.colors[0] } : undefined);
      if (!file) return void toast.error("This browser can't draw it, so there is no picture to save.");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `plain-gradient-${name}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      setSaved(true);
    } catch {
      toast.error("Could not save the picture. Try again.");
    }
  }
  const Drawn = saved ? CheckIcon : DownloadIcon;
  if (!words)
    return (
      <Button ref={button} variant="ghost" size="icon-md" aria-label="Save as PNG" data-tip="Save as PNG" className={className} onClick={() => void save(false)}>
        <Drawn />
      </Button>
    );
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button ref={button} variant="ghost" size="icon-md" aria-label="Save as PNG" data-tip="Save as PNG" className={className}>
          <Drawn />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => void save(true)}>PNG with the text</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void save(false)}>PNG without it</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
