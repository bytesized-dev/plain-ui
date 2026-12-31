import { Icon, press, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "tap", as: "line", d: "M3 8.25V3.6a2.1 2.1 0 0 1 4.1-.65M5.75 4.4L8.4 3", stone: true },
  { part: "tub", as: "body", d: "M2 8.25h12c.35 0 .5.15.5.5v.75c0 2.35-1.4 3.75-3.75 3.75h-5.5C2.9 13.25 1.5 11.85 1.5 9.5v-.75c0-.35.15-.5.5-.5Z", low: true, joined: true },
  { part: "feet", as: "line", d: "M4 13.4l-.5 1.1M12 13.4l.5 1.1" },
]

/* The tap swings and the tub gives as the water runs in. */
const filling = press(0.13, "8px 14.5px")
const motion: IconMotion = {
  tap: [filling, swing(-13, "3px 8.25px")],
  tub: filling,
  feet: filling,
}

function BathtubIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="bathtub" {...props} />
}

export { BathtubIcon }
