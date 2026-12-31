import { Icon, dart, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "shaft", as: "line", d: "M4 12l7.6-7.6" },
  { part: "head", as: "line", d: "M5.5 4H11c.65 0 1 .35 1 1v5.5", joined: true, stone: true },
]

/* It draws back, darts the way it points and springs home. Its tail is late all the way. */
const motion: IconMotion = dart("up-right", "12px 4px", 11.3)

function ArrowUpRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="arrow-up-right" {...props} />
}

export { ArrowUpRightIcon }
