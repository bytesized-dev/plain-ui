import { Icon, stretch, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "line", as: "line", d: "M3 8h10", stone: true },
]

/* The line draws in to its middle and springs out past its ends. */
const motion: IconMotion = {
  line: stretch(0.4, "8px 8px", { duration: 760 }),
}

function MinusIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="minus" {...props} />
}

export { MinusIcon }
