import { Icon, nudge, stretch, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "top", as: "line", d: "M2 5.5h12" },
  { part: "bottom", as: "line", d: "M2 10.5h8", stone: true },
]

/* The lines are pressed together and spring apart, and the short one runs on. */
const motion: IconMotion = {
  top: nudge(0, 1.5),
  bottom: [nudge(0, -1.5), stretch(1.45, "2px 10.5px", { delay: 60 })],
}

function MenuIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="menu" {...props} />
}

export { MenuIcon }
