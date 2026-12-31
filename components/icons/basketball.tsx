import { Icon, bounce, squash, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "ball", as: "body", d: "M14.5 8a6.5 6.5 0 1 1 -13 0a6.5 6.5 0 1 1 13 0Z", low: true, joined: true },
  { part: "seams", as: "line", d: "M3.6 3.4c2.4 2.6 2.4 6.6 0 9.2M12.4 3.4c-2.4 2.6-2.4 6.6 0 9.2", cut: true },
  { part: "cross", as: "line", d: "M8 1.75v12.5M1.75 8h12.5", cut: true, joined: true, stone: true },
]

/* It bounces, twice, lower each time. */
const bouncing = [bounce(2.6), squash(0.12, "8px 14.5px", { duration: 1000 })]
const motion: IconMotion = {
  ball: bouncing,
  seams: bouncing,
  cross: bouncing,
}

function BasketballIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="basketball" {...props} />
}

export { BasketballIcon }
