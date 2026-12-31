import { Icon, jiggle, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "dial", as: "line", d: "M3.4 13A6.5 6.5 0 1 1 12.6 13" },
  { part: "needle", as: "line", d: "M8.9 7.6l2.35-2.35", stone: true },
  { part: "hub", as: "body", d: "M9.25 8.5a1.25 1.25 0 1 1 -2.5 0a1.25 1.25 0 1 1 2.5 0Z", joined: true },
  { part: "ticks", as: "line", d: "M5.5 13h5" },
]

/* The needle swings up as the dial shakes with it, and settles. */
const revving = jiggle(5)
const motion: IconMotion = {
  dial: revving,
  needle: [revving, swing(-55, "8px 8.5px")],
  hub: revving,
  ticks: revving,
}

function GaugeIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="gauge" {...props} />
}

export { GaugeIcon }
