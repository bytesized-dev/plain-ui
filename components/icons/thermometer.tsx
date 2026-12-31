import { Icon, jiggle, stretchY, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "glass", as: "body", d: "M6 8.7V3.5a2 2 0 0 1 4 0v5.2a3.25 3.25 0 1 1-4 0Z", low: true },
  { part: "level", as: "line", d: "M8 5v6.25", cut: true, stone: true },
]

/* It is shaken, the line drops and climbs up the glass again. */
const shaking = jiggle(16, "8px 11.25px")
const motion: IconMotion = {
  glass: shaking,
  level: [shaking, stretchY(0.3, "8px 11.25px")],
}

function ThermometerIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="thermometer" {...props} />
}

export { ThermometerIcon }
