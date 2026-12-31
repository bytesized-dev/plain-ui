import { Icon, beat, pop, press, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "building", as: "body", d: "M5 1.5h6c1.55 0 2.5 .95 2.5 2.5v9.5c0 .62-.38 1-1 1h-9c-.62 0-1-.38-1-1v-9.5c0-1.55 .95-2.5 2.5-2.5Z", low: true, joined: true },
  { part: "cross", as: "line", d: "M8 3.75v3.5M6.25 5.5h3.5", cut: true, stone: true },
  { part: "door", as: "line", d: "M6 14.25V11.5c0-.65.35-1 1-1h2c.65 0 1 .35 1 1v2.75", cut: true },
]

/* The cross beats above the door. */
const giving = press(0.12, "8px 14.5px")
const motion: IconMotion = {
  building: giving,
  cross: [giving, beat("8px 5.5px"), pop(1.3, "8px 5.5px")],
  door: giving,
}

function HospitalIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="hospital" {...props} />
}

export { HospitalIcon }
