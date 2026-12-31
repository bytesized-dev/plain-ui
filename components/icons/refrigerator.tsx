import { Icon, open, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "fridge", as: "body", d: "M5.5 1.5h5c1.55 0 2.5 .95 2.5 2.5v8c0 1.55-.95 2.5-2.5 2.5h-5c-1.55 0-2.5-.95-2.5-2.5v-8c0-1.55 .95-2.5 2.5-2.5Z", low: true, joined: true },
  { part: "seam", as: "line", d: "M3.25 6.25h9.5", cut: true },
  { part: "handles", as: "line", d: "M5.75 3.75v.75M5.75 8.5v2.25", cut: true, stone: true },
]

/* The door swings open and falls shut. */
const opening = open({ scaleX: -0.42, skew: -3 }, "3px 14.5px")
const motion: IconMotion = {
  fridge: opening,
  seam: opening,
  handles: opening,
}

function RefrigeratorIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="refrigerator" {...props} />
}

export { RefrigeratorIcon }
