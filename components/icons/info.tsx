import { Icon, hop, press, stretchY, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "ring", as: "body", d: "M14.5 8a6.5 6.5 0 1 1 -13 0a6.5 6.5 0 1 1 13 0Z", low: true },
  { part: "stem", as: "line", d: "M8 7.5v3.75", cut: true },
  { part: "dot", as: "dot", d: "M8.75 4.9a.75 .75 0 1 1 -1.5 0a.75 .75 0 1 1 1.5 0Z", cut: true, stone: true },
]

/* The dot squats, hops high off the stem and lands on it, and the sign gives. */
const giving = press(0.12, "8px 14.5px", { delay: 340 })
const motion: IconMotion = {
  dot: hop(2, "8px 6px"),
  stem: [giving, stretchY(0.75, "8px 11.25px")],
  ring: giving,
}

function InfoIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="info" {...props} />
}

export { InfoIcon }
