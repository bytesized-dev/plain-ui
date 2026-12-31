import { Icon, dart, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "shaft", as: "line", d: "M8 14v-11.75" },
  { part: "head", as: "line", d: "M4 6L7.55 2.45Q8 1.84 8.45 2.45L12 6", joined: true, stone: true },
]

/* It draws back, darts the way it points and springs home. Its tail is late all the way. */
const motion: IconMotion = dart("up", "8px 2.2px", 11.8)

function ArrowUpIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="arrow-up" {...props} />
}

export { ArrowUpIcon }
