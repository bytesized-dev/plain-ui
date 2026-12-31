import { Icon, hop, pop, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "handle", as: "line", d: "M5.5 4.25V3.5c0-1.15.6-1.75 1.75-1.75h1.5c1.15 0 1.75.6 1.75 1.75v.75" },
  { part: "kit", as: "body", d: "M4.25 4.25h7.5c1.71 0 2.75 1.05 2.75 2.75v4.25c0 1.71-1.04 2.75-2.75 2.75h-7.5c-1.7 0-2.75-1.04-2.75-2.75v-4.25c0-1.7 1.05-2.75 2.75-2.75Z", low: true, joined: true },
  { part: "cross", as: "line", d: "M8 7.1v4M6 9.1h4", cut: true, stone: true },
]

/* It is picked up, dropped with a knock, and the cross lights up. */
const jumping = hop(1.4, "8px 14px")
const motion: IconMotion = {
  handle: jumping,
  kit: jumping,
  cross: [...jumping, pop(1.35, "8px 9.1px", { delay: 60 })],
}

function FirstAidKitIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="first-aid-kit" {...props} />
}

export { FirstAidKitIcon }
