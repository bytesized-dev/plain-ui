import { Icon, lean, nudge, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "head", as: "dot", d: "M11.9 2.75a1.5 1.5 0 1 1 -3 0a1.5 1.5 0 1 1 3 0Z", stone: true },
  { part: "body", as: "line", d: "M3.25 6.75L5.75 4.9l3.4.85-2 3.9 2.9 1.95V14.5M7.1 9.7l-1.35 2.4H2.5M9.2 6l1.45 1.9h2.6" },
]

/* Off they go: they lean back, sprint and stop. */
const running = nudge(2.1, 0)
const motion: IconMotion = {
  head: [running, nudge(0, -0.9)],
  body: [running, lean(-9, "8px 14.5px")],
}

function RunnerIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="runner" {...props} />
}

export { RunnerIcon }
