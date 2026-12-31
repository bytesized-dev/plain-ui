"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { CheckIcon } from "@/components/icons/check";
import { DownloadIcon } from "@/components/icons/download";
import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";
import { ShuffleIcon } from "@/components/icons/shuffle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Gradient } from "@/components/ui/gradient";
import { toast } from "@/components/ui/toast";
import { drawnAt, proGradientPicture, type GradientLook } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import { settle, useClock, useEditor } from "./editor";
import { picture } from "./picture";
import { ProLive } from "./pro-live";
import { Words } from "./words";

const FILL = "size-full overflow-hidden";
const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 3];
/** How long the bar stays after the mouse stood still, in milliseconds. */
const RESTS = 2200;

/** The large gradient of the view. */
export function GradientStage({ name, title, pro, small, leaving = false }: { name: string; title: string; pro?: boolean; small?: string; /** On its way back into its card. */ leaving?: boolean }) {
  return pro ? <Pro name={name} title={title} small={small} leaving={leaving} /> : <Live name={name} leaving={leaving} />;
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

/** What the card shows, under the large one until that is drawn, so it grows out of its card with no other picture in between. */
function FromCard({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const card = document.querySelector<HTMLCanvasElement>(`[data-item="${name}"] canvas`);
    if (!card?.width || !card.height) return;
    canvas.width = card.width;
    canvas.height = card.height;
    canvas.getContext("2d")?.drawImage(card, 0, 0);
  }, [name]);
  return <canvas ref={ref} data-from-card aria-hidden className="pointer-events-none absolute inset-0 -z-20 size-full" />;
}

/** One of Pro: the small picture of its card until the large one is here, and the live one over both once that runs. */
function Pro({ name, title, small, leaving }: { name: string; title: string; small?: string; leaving: boolean }) {
  const { look, words, write } = useEditor(name);
  const [awake, wake] = useAwake();
  const [here, setHere] = useState(false);
  return (
    <div onPointerMove={wake} onPointerDown={wake} className="relative size-full">
      <div data-item-thing data-stage={here ? "" : undefined} className={cn(FILL, "relative isolate @container")} style={{ background: `center / cover url(${small ?? proGradientPicture(name)})` }}>
        <img src={proGradientPicture(name, true)} width={1600} height={1000} alt={`The ${title} gradient`} className="size-full object-cover" />
        <ProLive name={name} leaving={leaving} onHere={setHere} />
        {here && !leaving && words && <Words words={words} look={look} onWrite={write} />}
      </div>
      {here && <Bar name={name} awake={awake} />}
    </div>
  );
}

function Live({ name, leaving }: { name: string; leaving: boolean }) {
  const { look: set, words, speed, write } = useEditor(name);
  const look = set as GradientLook;
  const [awake, wake] = useAwake();
  const clock = useClock(name);
  useLayoutEffect(() => {
    if (leaving) settle(name);
  }, [leaving, name]);

  return (
    <div onPointerMove={wake} onPointerDown={wake} className="relative size-full">
      <Gradient {...look} drawnAt={drawnAt(look.surface)} clock={clock} speed={leaving ? 0 : speed} data-stage data-item-thing className={cn(FILL, "@container")}>
        <FromCard name={name} />
        {words && <Words words={words} look={look} onWrite={write} />}
      </Gradient>
      <Bar name={name} awake={awake} />
    </div>
  );
}

/** What plays, as on a video. It goes away while the mouse rests, and stays for the keyboard and where there is no mouse. */
function Bar({ name, awake }: { name: string; awake: boolean }) {
  const { moving, pace, move, setPace, shuffle } = useEditor(name);
  const [open, setOpen] = useState(false);
  return (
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
