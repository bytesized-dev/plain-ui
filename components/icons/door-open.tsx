import { Icon, hold, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "frame", as: "line", d: "M9 2.5h1.75c1.2 0 1.75.6 1.75 1.75V14.5M1.5 14.5h3M9.25 14.5h5.25" },
  { part: "door", as: "body", d: "M4.5 4c0-.85.35-1.3 1.15-1.55l2.6-.85c.5-.15.75 0 .75.55v12.5l-4.5-.15Z", low: true, joined: true },
  { part: "handle", as: "line", d: "M7 7.75V9", cut: true, stone: true },
]

/* The door falls shut, its handle dips and it swings open again. */
const swinging = hold({ scaleX: 0.778 }, "4.5px 8px")
const motion: IconMotion = {
  door: swinging,
  handle: [swinging, { to: { rotate: 38 }, curve: "give", origin: "7px 7.75px", delay: 430, duration: 420 }],
}

function DoorOpenIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="door-open" {...props} />
}

export { DoorOpenIcon }
