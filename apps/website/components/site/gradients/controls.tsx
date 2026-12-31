"use client";

import { useId, useState } from "react";

import { MinusIcon } from "@/components/icons/minus";
import { PlusIcon } from "@/components/icons/plus";
import { RefreshCwIcon } from "@/components/icons/refresh-cw";
import { Seg } from "@/components/site/look";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { Gradient } from "@/components/ui/gradient";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PALETTES, SHAPES, SURFACES, gradientCode, gradientPrompt, textColor } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import { useEditor } from "./editor";

const CARDS = "grid grid-cols-3 gap-x-2.5 gap-y-3";
const CARD = "aspect-[16/11] w-full rounded-lg";

/** One choice as a small picture of what it does to the gradient beside it, with its name under it. */
function Card({ label, on, onPick, children }: { label: string; on: boolean; onPick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className="group/card block min-w-0 cursor-pointer text-left text-ink-2 outline-none transition-colors hover:text-ink aria-pressed:text-ink">
      <span className={cn("block rounded-lg outline-offset-2 group-focus-visible/card:focus-outline", on && "outline-2 outline-ink")}>{children}</span>
      <span className="mt-2 block truncate text-[12.5px]">{label}</span>
    </button>
  );
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

function Row({ title, value, children }: { title: string; value: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div className="grid grid-cols-[58px_minmax(0,1fr)_38px] items-center gap-2 text-[14px]">
      <span id={id}>{title}</span>
      {children(id)}
      <span className="text-right text-[13px] text-ink-2 tabular-nums">{value}</span>
    </div>
  );
}

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="-mb-2 flex h-7 items-center justify-between text-[13px] text-ink-2">
      {title}
      {children}
    </div>
  );
}

const DOT = "relative size-7 overflow-hidden rounded-full border border-line-strong";

/** What can be set on a free gradient, one kind at a time. */
export function GradientControls({ name }: { name: string }) {
  const { look, words, changed, change, write, erase, reset, another } = useEditor(name);
  const [tab, setTab] = useState<"colour" | "style" | "text">("colour");
  const palette = look.colors.join();
  const last = look.colors.length - 1;

  return (
    <div className="grid content-start gap-5">
      <div className="flex items-center justify-between">
        <Seg label="What to change" value={tab} onChange={setTab} options={[{ value: "colour", label: "Colour" }, { value: "style", label: "Style" }, { value: "text", label: "Text" }]} />
        {changed && (
          <Button variant="ghost" size="sm" className="-me-2 px-2" onClick={reset}>
            Reset
          </Button>
        )}
      </div>

      {tab === "colour" && (
        <>
          <div role="group" aria-label="Colour" className={CARDS}>
            {PALETTES.map(({ id, label, colors }) => (
              <Card key={id} label={label} on={palette === id} onPick={() => change({ colors })}>
                <Gradient shape={look.shape} surface="clean" colors={colors} seed={look.seed} angle={look.angle} className={CARD} />
              </Card>
            ))}
          </div>
          <Head title="Your own, from background to light" />
          {/* The browser's own picker is under each one. */}
          <div role="group" aria-label="Your own colours" className="flex flex-wrap gap-1.5">
            {look.colors.map((color, n) => (
              <label key={n} className={cn(DOT, "has-focus-visible:focus-outline")} style={{ background: color }}>
                <span className="sr-only">{n === 0 ? "Background" : n === last ? "Brightest light" : `Colour ${n + 1}`}</span>
                <input type="color" value={color} onChange={(event) => change({ colors: look.colors.map((was, at) => (at === n ? event.target.value : was)) })} className="absolute inset-0 size-full cursor-pointer opacity-0" />
              </label>
            ))}
            <Button variant="outline" size="icon-sm" aria-label="Take the last colour away" disabled={last < 2} onClick={() => change({ colors: look.colors.slice(0, -1) })}>
              <MinusIcon />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Add a colour" disabled={last > 4} onClick={() => change({ colors: [...look.colors, look.colors[last]] })}>
              <PlusIcon />
            </Button>
          </div>
        </>
      )}

      {tab === "style" && (
        <div className="grid gap-4">
          <Head title="Shape">
            <Button variant="ghost" size="sm" className="-me-2 px-2" onClick={another}>
              <RefreshCwIcon />
              Vary
            </Button>
          </Head>
          <div role="group" aria-label="Shape" className={cn(CARDS, "gap-y-2.5")}>
            {SHAPES.map(({ id, label }) => (
              <Card key={id} label={label} on={look.shape === id} onPick={() => change({ shape: id })}>
                <Gradient shape={id} surface="clean" colors={look.colors} seed={look.seed} angle={look.angle} className={cn(CARD, "aspect-video")} />
              </Card>
            ))}
          </div>
          <div className="grid gap-2">
            <Row title="Turn" value={`${look.angle}°`}>
              {(id) => <Slider aria-labelledby={id} min={0} max={360} step={5} value={[look.angle]} onValueChange={([angle]) => change({ angle })} getValueText={(at) => `${at} degrees`} />}
            </Row>
            <Row title="Size" value={percent(look.size ?? 1)}>
              {(id) => <Slider aria-labelledby={id} min={0.4} max={2} step={0.05} value={[look.size ?? 1]} onValueChange={([size]) => change({ size })} getValueText={percent} />}
            </Row>
          </div>
          <Head title="Surface" />
          <div role="group" aria-label="Surface" className="grid grid-cols-4 gap-2.5">
            {SURFACES.map(({ id, label }) => (
              <Card key={id} label={id === "ribbed" ? "Ribbed" : label} on={look.surface === id} onPick={() => change({ surface: id })}>
                <Gradient shape={look.shape} surface={id} colors={look.colors} texture={0.05} seed={look.seed} angle={look.angle} className={cn(CARD, "aspect-video")} />
              </Card>
            ))}
          </div>
          <div className="grid gap-2">
            <Row title="Texture" value={look.surface === "clean" ? "None" : `${Math.round(look.texture * 100)}%`}>
              {(id) => <Slider aria-labelledby={id} min={0} max={1} step={0.05} value={[look.texture]} disabled={look.surface === "clean"} onValueChange={([texture]) => change({ texture })} getValueText={(at) => `${Math.round(at * 100)}%`} />}
            </Row>
            <Row title="Softness" value={percent(look.softness ?? 0.5)}>
              {(id) => <Slider aria-labelledby={id} min={0} max={1} step={0.05} value={[look.softness ?? 0.5]} onValueChange={([softness]) => change({ softness })} getValueText={percent} />}
            </Row>
            <Row title="Light" value={percent(look.brightness ?? 1)}>
              {(id) => <Slider aria-labelledby={id} min={0.4} max={2} step={0.05} value={[look.brightness ?? 1]} onValueChange={([brightness]) => change({ brightness })} getValueText={percent} />}
            </Row>
          </div>
        </div>
      )}

      {tab === "text" && !words && (
        <div className="grid justify-items-start gap-4 text-[14px] text-ink-2">
          <p>See it as the top of your page. Drag the text to move it, and pull a corner to make it larger.</p>
          <Button variant="outline" size="md" onClick={() => write({})}>
            <PlusIcon />
            Add text
          </Button>
        </div>
      )}
      {tab === "text" && words && (
        <>
          <div className="grid gap-2">
            <Input aria-label="Title" placeholder="Title" value={words.title} onChange={(event) => write({ title: event.target.value })} />
            <Textarea aria-label="Text" placeholder="Text" rows={2} value={words.text} onChange={(event) => write({ text: event.target.value })} className="min-h-0" />
          </div>
          <div className="grid gap-3.5">
            <Row title="Size" value={`${Math.round(words.size * 10)}`}>
              {(id) => <Slider aria-labelledby={id} min={2} max={14} step={0.1} value={[words.size]} onValueChange={([size]) => write({ size })} getValueText={(at) => String(Math.round(at * 10))} />}
            </Row>
            <Row title="Width" value={`${Math.round(words.width)}%`}>
              {(id) => <Slider aria-labelledby={id} min={20} max={100} step={1} value={[words.width]} onValueChange={([width]) => write({ width })} getValueText={(at) => `${Math.round(at)}%`} />}
            </Row>
          </div>
          <div className="grid gap-1.5">
            <Line label="Align">
              <Seg label="Align" value={words.align} onChange={(align) => write({ align })} options={[{ value: "left", label: "Left" }, { value: "center", label: "Middle" }, { value: "right", label: "Right" }]} />
            </Line>
            <Line label="Weight">
              <Seg label="Weight" value={String(words.weight)} onChange={(weight) => write({ weight: Number(weight) as 400 | 500 | 600 })} options={[{ value: "400", label: "Regular" }, { value: "500", label: "Medium" }, { value: "600", label: "Bold" }]} />
            </Line>
            <Line label="Colour">
              <div role="group" aria-label="Colour of the text" className="flex gap-1.5">
                {["#ffffff", "#000000", look.colors[last]].map((color, n) => (
                  <button key={n} type="button" aria-label={["White", "Black", "The brightest light"][n]} aria-pressed={textColor(words, look) === color} onClick={() => write({ color })} className={cn(DOT, "cursor-pointer outline-offset-2 focus-ring aria-pressed:outline-2 aria-pressed:outline-ink")} style={{ background: color }} />
                ))}
              </div>
            </Line>
            <Line label="Calm behind it">
              <Switch aria-label="Calm behind it" checked={words.calm} onCheckedChange={(calm) => write({ calm })} />
            </Line>
          </div>
          <Button variant="outline" size="md" onClick={erase}>
            Remove text
          </Button>
        </>
      )}
    </div>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3 text-[14px]">
      {label}
      {children}
    </div>
  );
}

/** The code and the prompt of what shows now. */
export function GradientCopies({ name, install }: { name: string; install: string }) {
  const { look, speed, words } = useEditor(name);
  return (
    <div className="flex gap-1.5">
      <CopyButton size="lg" variant="default" className="min-w-0 flex-1 px-3 text-primary-foreground" value={gradientCode(look, speed, words)}>
        Copy code
      </CopyButton>
      <CopyButton size="lg" variant="outline" className="min-w-0 flex-1 px-3 text-ink" value={gradientPrompt(look, speed, install, words)}>
        Copy prompt
      </CopyButton>
    </div>
  );
}

export function GradientCode({ name }: { name: string }) {
  const { look, speed, words } = useEditor(name);
  return <CodeBlock code={gradientCode(look, speed, words)} />;
}
