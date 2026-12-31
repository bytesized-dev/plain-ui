import { Icon, act, settle, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "tray", as: "line", d: "M1.5 10.5v.75c0 2.1 1.15 3.25 3.25 3.25h6.5c2.1 0 3.25-1.15 3.25-3.25v-.75" },
  { part: "arrow", as: "line", d: "M8 10.5V1.75", stone: true },
  { part: "arrow", as: "line", d: "M4.75 4.75L7.55 1.95Q8 1.34 8.45 1.95L11.25 4.75", stone: true },
]

/* The arrow pushes off from the tray and shoots up. */
const motion: IconMotion = {
  arrow: act({ y: -2.2 }),
  tray: settle(0.9),
}

function UploadIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="upload" {...props} />
}

export { UploadIcon }
