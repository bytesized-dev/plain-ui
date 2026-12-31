import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "front", as: "line", d: "M8.5 4.25L11.8 7.55Q12.41 8 11.8 8.45L8.5 11.75", stone: true },
  { part: "back", as: "line", d: "M3.5 4.25L6.8 7.55Q7.41 8 6.8 8.45L3.5 11.75" },
]

/* Two chevrons, one push after the other. */
const motion: IconMotion = {
  front: push("right", "12.41px 8px"),
  back: push("right", "7.41px 8px", { delay: 120 }),
}

function ChevronsRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevrons-right" {...props} />
}

export { ChevronsRightIcon }
