import { Icon, act, swing, trail, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "bell", as: "body", d: "M8 2.51C10.32 2.51 11.87 4.14 11.87 6.47L11.87 7.15C11.87 8.53 12.21 9.48 12.9 10.34C13.33 10.85 13.07 11.54 12.39 11.54L8 11.54L3.61 11.54C2.93 11.54 2.67 10.85 3.1 10.34C3.79 9.48 4.13 8.53 4.13 7.15L4.13 6.47C4.13 4.14 5.68 2.51 8 2.51Z" },
  { part: "clapper", as: "line", d: "M6.5 14c.9.5 2.1.5 3 0", low: true },
  { part: "left", as: "line", d: "M1.75 5.75c.1-1.6.7-2.95 1.85-4", low: true, stone: true },
  { part: "right", as: "line", d: "M14.25 5.75c-.1-1.6-.7-2.95-1.85-4", low: true, stone: true },
]

/* The same swing as the bell, and the sound jumps out to both sides with the first stroke. */
const ringing = swing(16, "8px 2.5px")
const motion: IconMotion = {
  bell: ringing,
  clapper: [ringing, trail(ringing, 10, "8px 2.5px", 80)],
  left: act({ x: -1.5, y: -0.9 }),
  right: act({ x: 1.5, y: -0.9 }, undefined, { delay: 180 }),
}

function BellRingIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="bell-ring" {...props} />
}

export { BellRingIcon }
