import { Icon, act, settle, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "tray", as: "line", d: "M1.5 10.5v.75c0 2.1 1.15 3.25 3.25 3.25h6.5c2.1 0 3.25-1.15 3.25-3.25v-.75" },
  { part: "arrow", as: "line", d: "M8 1.5v8.75", stone: true },
  { part: "arrow", as: "line", d: "M11.25 7.25L8.45 10.05Q8 10.66 7.55 10.05L4.75 7.25", stone: true },
]

/* The arrow draws back like every arrow, drops, and the tray gives under it. */
const motion: IconMotion = {
  arrow: act({ y: 2.2 }),
  tray: settle(1.6, { delay: 270 }),
}

function DownloadIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="download" {...props} />
}

export { DownloadIcon }
