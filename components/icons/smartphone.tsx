import { Icon, buzz, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "phone", as: "body", d: "M6 1.5h4c1.55 0 2.5 .95 2.5 2.5v8c0 1.55-.95 2.5-2.5 2.5h-4c-1.55 0-2.5-.95-2.5-2.5v-8c0-1.55 .95-2.5 2.5-2.5Z", low: true },
  { part: "button", as: "line", d: "M7 11.75h2", cut: true, stone: true },
]

/* It buzzes, takes a breath and buzzes again. */
const motion: IconMotion = {
  phone: buzz(13),
  button: buzz(13),
}

function SmartphoneIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="smartphone" {...props} />
}

export { SmartphoneIcon }
