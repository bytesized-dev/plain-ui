import { Icon, hop, stretchY, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "one", as: "line", d: "M4.75 1.5c-.75.9.75 1.6 0 2.75", stone: true },
  { part: "two", as: "line", d: "M8.75 1.5c-.75.9.75 1.6 0 2.75", stone: true },
  { part: "cup", as: "line", d: "M11.9 7.75H12.5a2 2 0 0 1 0 4H11.76", low: true },
  { part: "cup", as: "body", d: "M2 6.5h9.5v4c0 2.35-1.15 3.5-3.5 3.5H5.5C3.15 14 2 12.85 2 10.5Z", low: true, joined: true },
]

/* The cup is lifted and set down with its weight, and the steam bends one curl after the other. */
const lifted = hop(1.6, "7px 14px")
const motion: IconMotion = {
  cup: lifted,
  one: [...lifted, stretchY(1.25, "4.75px 4.25px", { delay: 60 }), swing(13, "4.75px 4.25px", { delay: 60 })],
  two: [...lifted, stretchY(1.25, "8.75px 4.25px", { delay: 140 }), swing(13, "8.75px 4.25px", { delay: 140 })],
}

function CoffeeIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="coffee" {...props} />
}

export { CoffeeIcon }
