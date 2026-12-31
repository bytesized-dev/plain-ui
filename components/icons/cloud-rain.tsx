import { Icon, drift, fly, stretchY, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "cloud", as: "body", d: "M4.6 10C2.75 10 1.5 8.9 1.5 7.25c0-1.4.95-2.4 2.4-2.65C4.3 2.7 5.95 1.5 8.25 1.5c2.45 0 4.05 1.25 4.35 3.2 1.2.35 1.9 1.25 1.9 2.5 0 1.65-1.25 2.8-3.1 2.8Z", low: true },
  { part: "fall", as: "line", d: "M5.25 12l-.75 2.5M8.5 12l-.75 2.5M11.75 12L11 14.5", stone: true },
]

/* The cloud squeezes, the drops fall out of sight, and new ones come down after them. */
const motion: IconMotion = {
  cloud: [drift(1.2), stretchY(0.9, "8px 10px")],
  fall: fly(-1.3, 3.6, { duration: 900 }),
}

function CloudRainIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="cloud-rain" {...props} />
}

export { CloudRainIcon }
