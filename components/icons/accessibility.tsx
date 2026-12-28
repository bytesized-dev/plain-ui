import { Icon, nudge, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "rider", as: "dot", d: "M8.1 2.6a1.35 1.35 0 1 1 -2.7 0a1.35 1.35 0 1 1 2.7 0Z" },
  { part: "rider", as: "line", d: "M6.75 5.75V9.5h3.6c.6 0 1 .25 1.25.8l1.15 2.5c.2.45.5.7 1 .7h.75" },
  { part: "wheel", as: "line", d: "M4.35 7.9A3.65 3.65 0 1 0 9.4 12.2", stone: true },
]

/* The rider leans in and rolls forward, and the wheel goes with them. */
const motion: IconMotion = {
  rider: nudge(1.1, 0),
  wheel: nudge(1.1, 0, { delay: 45 }),
}

function AccessibilityIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="accessibility" {...props} />
}

export { AccessibilityIcon }
