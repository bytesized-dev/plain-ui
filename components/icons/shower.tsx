import { Icon, fly, settle, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "pipe", as: "line", d: "M2.5 14.5V5C2.5 2.75 3.75 1.5 6 1.5s3.5 1.25 3.5 3.25" },
  { part: "head", as: "body", d: "M5.75 8c0-2 1.5-3.25 3.75-3.25S13.25 6 13.25 8Z", low: true, joined: true },
  { part: "water", as: "line", d: "M7 10.25v1.25M9.5 10.25v1.25M12 10.25v1.25M8.25 13.25v1.25M10.75 13.25v1.25", stone: true },
]

/* The water falls and more comes after it. */
const motion: IconMotion = {
  pipe: settle(0.4),
  head: [settle(0.4), swing(6, "9.5px 4.8px")],
  water: fly(0, 4, { duration: 900 }),
}

function ShowerIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="shower" {...props} />
}

export { ShowerIcon }
