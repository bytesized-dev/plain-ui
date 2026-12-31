import { Icon, act, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "play", as: "body", d: "M13.6 11.3C13.6 12.35 13.04 12.68 12.13 12.15L6.47 8.85C5.56 8.32 5.56 7.68 6.47 7.15L12.13 3.85C13.04 3.32 13.6 3.65 13.6 4.7Z", low: true },
  { part: "bar", as: "line", d: "M3 3.5v9", stone: true },
]

/* It darts like play, and knocks the bar on. */
const motion: IconMotion = {
  play: push("left", "5.8px 8px"),
  bar: act({ x: -1.8 }, undefined, { delay: 40 }),
}

function SkipBackIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="skip-back" {...props} />
}

export { SkipBackIcon }
