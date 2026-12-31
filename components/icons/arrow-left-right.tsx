import { Icon, pull, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "left", as: "line", d: "M13.5 4.5h-11" },
  { part: "left", as: "line", d: "M5 7.25L2.7 4.95Q2.09 4.5 2.7 4.05L5 1.75" },
  { part: "right", as: "line", d: "M2.5 11.5h11", stone: true },
  { part: "right", as: "line", d: "M11 8.75L13.3 11.05Q13.91 11.5 13.3 11.95L11 14.25", stone: true },
]

/* The two arrows are pressed together and shoot past each other. */
const motion: IconMotion = {
  left: pull("left", "2.09px 4.5px"),
  right: pull("right", "13.91px 11.5px", { delay: 60 }),
}

function ArrowLeftRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="arrow-left-right" {...props} />
}

export { ArrowLeftRightIcon }
