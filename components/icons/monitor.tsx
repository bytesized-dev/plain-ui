import { Icon, press, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "screen", as: "body", d: "M4 2.5h8c1.55 0 2.5 .95 2.5 2.5v4c0 1.55-.95 2.5-2.5 2.5h-8c-1.55 0-2.5-.95-2.5-2.5v-4c0-1.55 .95-2.5 2.5-2.5Z", joined: true },
  { part: "stand", as: "line", d: "M8 11.5v3M5.5 14.5h5", low: true, stone: true },
]

/* The screen is pushed down on its stand and springs up. */
const dipping = press(0.2, "8px 14.5px")
const motion: IconMotion = {
  screen: dipping,
  stand: dipping,
}

function MonitorIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="monitor" {...props} />
}

export { MonitorIcon }
