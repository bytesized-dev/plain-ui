import { Icon, stretchY, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "ticket", as: "body", d: "M4 3.5h8c1.65 0 2.5.85 2.5 2.5v.35a1.75 1.75 0 0 0 0 3.3V10c0 1.65-.85 2.5-2.5 2.5H4c-1.65 0-2.5-.85-2.5-2.5v-.35a1.75 1.75 0 0 0 0-3.3V6C1.5 4.35 2.35 3.5 4 3.5Z", low: true },
  { part: "tear", as: "line", d: "M9.75 5.75v.75M9.75 7.65v.7M9.75 9.5v.75", cut: true, stone: true },
]

/* It is shown, shaken and torn. */
const tearing = swing(-13)
const motion: IconMotion = {
  ticket: tearing,
  tear: [tearing, stretchY(1.5, "9.8px 8px")],
}

function TicketIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="ticket" {...props} />
}

export { TicketIcon }
