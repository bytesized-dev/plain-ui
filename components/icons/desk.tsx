import { Icon, settle, stamp, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "drawers", as: "body", d: "M8 4h5.5v8.5c0 .62-.38 1-1 1h-3.5c-.62 0-1-.38-1-1v-8.5Z", low: true, joined: true },
  { part: "top", as: "line", d: "M1.5 4h13M2.5 4.25V13.5" },
  { part: "line", as: "line", d: "M8.25 8.5h5", cut: true },
  { part: "handles", as: "line", d: "M10.4 6.25h.7M10.4 11h.7", cut: true, stone: true },
]

/* The drawers slide out towards you and are pushed shut. */
const sliding = stamp(0.22, "10.75px 8.75px")
const motion: IconMotion = {
  top: settle(0.4),
  drawers: sliding,
  line: sliding,
  handles: sliding,
}

function DeskIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="desk" {...props} />
}

export { DeskIcon }
