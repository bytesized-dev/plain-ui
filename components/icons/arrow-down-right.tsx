import { Icon, dart, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "shaft", as: "line", d: "M4 4l7.6 7.6" },
  { part: "head", as: "line", d: "M12 5.5V11c0 .65-.35 1-1 1H5.5", joined: true, stone: true },
]

/* It draws back, darts the way it points and springs home. Its tail is late all the way. */
const motion: IconMotion = dart("down-right", "12px 12px", 11.3)

function ArrowDownRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="arrow-down-right" {...props} />
}

export { ArrowDownRightIcon }
