"use client"

import { Gradient, type GradientSurface } from "@/components/ui/gradient"

export function WordsOnTop() {
  return (
    <Gradient
      shape="ribbon"
      surface="grain"
      colors={["#0a0614", "#4b1d8f", "#e0559b", "#ffd0a8"]}
      seed={4}
      calm="start"
      className="flex min-h-72 w-full max-w-2xl flex-col justify-end rounded-(--card-radius) p-7 text-white"
    >
      <h3 className="max-w-xs text-[28px] leading-tight font-semibold text-balance">Your notes, in one quiet place</h3>
      <p className="mt-2 max-w-xs text-[length:var(--fs-ui)] text-white/85">Write on any device and find it again in seconds.</p>
    </Gradient>
  )
}

export function Covers() {
  const projects = ["Field guide", "Autumn release", "Payments", "Atlas", "Onboarding", "Night shift"]
  return (
    <ul aria-label="Projects" className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3">
      {projects.map((name, n) => (
        <li key={name} className="grid gap-2 text-[length:var(--fs-ui)] font-medium">
          <Gradient shape="mesh" surface="dither" texture={0.2} seed={n + 2} className="aspect-[4/3] rounded-(--radius)" />
          {name}
        </li>
      ))}
    </ul>
  )
}

const contour: GradientSurface = {
  name: "contour",
  code: `
vec3 surface(vec2 p) {
  float t = field(p);
  float lines = abs(fract(t * mix(8.0, 40.0, amount)) - 0.5) * 2.0;
  return ramp(t * smoothstep(0.35, 0.75, lines));
}`,
}

export function OwnSurface() {
  return (
    <Gradient
      shape="mesh"
      surface={contour}
      colors={["#03100c", "#0a5c46", "#2fc98a", "#e2f7a8"]}
      texture={0.3}
      seed={7}
      className="h-72 w-full max-w-2xl rounded-(--card-radius)"
    />
  )
}
