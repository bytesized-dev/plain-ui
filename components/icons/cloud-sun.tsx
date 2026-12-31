import { Icon, drift, nudge, twist, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "rays", as: "line", d: "M10.5 .9v.9M14.9 5.25H14M13.6 2.2l-.65.65M7.4 2.2l.65.65", stone: true },
  { part: "sun", as: "body", d: "M13.1 5.25a2.6 2.6 0 1 1 -5.2 0a2.6 2.6 0 1 1 5.2 0Z", low: true, joined: true },
  { part: "cloud", as: "body", d: "M4.22 14.1C2.62 14.1 1.49 13.01 1.49 11.54c0-1.3 .84-2.27 2.1-2.52C3.93 7.04 5.35 5.7 7.29 5.7c1.97 0 3.4 1.34 3.61 3.28c.92 .29 1.51 1.18 1.51 2.31c0 1.68-1.13 2.81-2.81 2.81Z", over: true },
]

/* The sun climbs out from behind the cloud and its rays turn. */
const climbing = nudge(1.1, -1.1)
const motion: IconMotion = {
  rays: [climbing, twist(30, "10.5px 5.25px")],
  sun: climbing,
  cloud: drift(-1.4),
}

function CloudSunIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="cloud-sun" {...props} />
}

export { CloudSunIcon }
