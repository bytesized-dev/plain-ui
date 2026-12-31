import { Icon, pull, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "up", as: "line", d: "M4.5 13.5v-11" },
  { part: "up", as: "line", d: "M1.75 5L4.05 2.7Q4.5 2.09 4.95 2.7L7.25 5" },
  { part: "down", as: "line", d: "M11.5 2.5v11", stone: true },
  { part: "down", as: "line", d: "M14.25 11L11.95 13.3Q11.5 13.91 11.05 13.3L8.75 11", stone: true },
]

/* One arrow shoots up as the other shoots down, a beat apart. */
const motion: IconMotion = {
  up: pull("up", "4.5px 2.09px"),
  down: pull("down", "11.5px 13.91px", { delay: 60 }),
}

function ArrowUpDownIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="arrow-up-down" {...props} />
}

export { ArrowUpDownIcon }
