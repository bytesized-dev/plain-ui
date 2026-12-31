import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "front", as: "line", d: "M7.5 11.75L4.2 8.45Q3.59 8 4.2 7.55L7.5 4.25", stone: true },
  { part: "back", as: "line", d: "M12.5 11.75L9.2 8.45Q8.59 8 9.2 7.55L12.5 4.25" },
]

/* Two chevrons, one push after the other. */
const motion: IconMotion = {
  front: push("left", "3.59px 8px"),
  back: push("left", "8.59px 8px", { delay: 120 }),
}

function ChevronsLeftIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevrons-left" {...props} />
}

export { ChevronsLeftIcon }
