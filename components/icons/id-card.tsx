import { Icon, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "card", as: "body", d: "M4.25 2.5h7.5c1.71 0 2.75 1.05 2.75 2.75v5.5c0 1.71-1.04 2.75-2.75 2.75h-7.5c-1.7 0-2.75-1.04-2.75-2.75v-5.5c0-1.7 1.05-2.75 2.75-2.75Z", low: true },
  { part: "head", as: "body", d: "M6.85 6.4a1.35 1.35 0 1 1 -2.7 0a1.35 1.35 0 1 1 2.7 0Z", cut: true, stone: true },
  { part: "body", as: "line", d: "M3.75 10.9c.25-.95.85-1.4 1.75-1.4s1.5.45 1.75 1.4", cut: true },
  { part: "lines", as: "line", d: "M9.75 6.5h2M9.75 9.5h2", cut: true },
]

/* It hangs from a string and swings until it is still. */
const hanging = swing(11, "8px 1px")
const motion: IconMotion = {
  card: hanging,
  head: hanging,
  body: hanging,
  lines: hanging,
}

function IdCardIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="id-card" {...props} />
}

export { IdCardIcon }
