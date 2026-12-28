"use client";

import { useState } from "react";

import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";
import { ShuffleIcon } from "@/components/icons/shuffle";
import { Button } from "@/components/ui/button";
import { Gradient, type GradientShape } from "@/components/ui/gradient";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const SHAPES: GradientShape[] = ["corner", "ribbon", "horizon", "mesh", "orb", "linear"];
const SURFACES = [
  { value: "ribbed", label: "Ribbed" },
  { value: "grain", label: "Grain" },
  { value: "dither", label: "Dither" },
  { value: "clean", label: "Clean" },
] as const;
type Surface = (typeof SURFACES)[number]["value"];

/* From the background to the brightest light. */
const PALETTES = [
  ["#04060f", "#13209a", "#2b50ff", "#9db8ff"],
  ["#0d0406", "#7a1420", "#f0512e", "#ffc27a"],
  ["#03100c", "#0a5c46", "#2fc98a", "#e2f7a8"],
  ["#0a0614", "#4b1d8f", "#e0559b", "#ffd0a8"],
  ["#060709", "#2a3f5c", "#e8a15c", "#fff1d6"],
];

export default function GradientDemo() {
  const [surface, setSurface] = useState<Surface>("ribbed");
  const [turn, setTurn] = useState(0);
  const [moving, setMoving] = useState(false);
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <Gradient
        shape={SHAPES[turn % SHAPES.length]}
        surface={surface}
        colors={PALETTES[turn % PALETTES.length]}
        seed={turn + 1}
        speed={moving ? 1 : 0}
        className="aspect-[16/10] w-full rounded-(--card-radius)"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup type="single" value={surface} onValueChange={(value) => value && setSurface(value as Surface)} aria-label="Surface">
          {SURFACES.map(({ value, label }) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setMoving(!moving)}>
            {moving ? <PauseIcon /> : <PlayIcon />}
            {moving ? "Pause" : "Move"}
          </Button>
          <Button variant="secondary" onClick={() => setTurn(turn + 1)}>
            <ShuffleIcon />
            Shuffle
          </Button>
        </div>
      </div>
    </div>
  );
}
