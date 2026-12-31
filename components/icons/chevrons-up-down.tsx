import { Icon, pull, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "up", as: "line", d: "M4.75 5.75L7.55 2.95Q8 2.34 8.45 2.95L11.25 5.75", stone: true },
  { part: "down", as: "line", d: "M11.25 10.25L8.45 13.05Q8 13.66 7.55 13.05L4.75 10.25" },
]

/* The two are squeezed together and spring apart, the way a list opens from the middle. */
const motion: IconMotion = {
  up: pull("up", "8px 2.34px"),
  down: pull("down", "8px 13.66px"),
}

function ChevronsUpDownIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevrons-up-down" {...props} />
}

export { ChevronsUpDownIcon }
