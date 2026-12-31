import { Icon, act, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "rest", as: "body", d: "M3 5h2.75c1 0 1.5.5 1.5 1.5v2.25H9.5c1 0 1.5.5 1.5 1.5V13c0 1-.5 1.5-1.5 1.5H3c-1 0-1.5-.5-1.5-1.5V6.5C1.5 5.5 2 5 3 5Z", low: true },
  { part: "loose", as: "body", d: "M11 1.5h2c.93 0 1.5 .57 1.5 1.5v2c0 .93-.57 1.5-1.5 1.5h-2c-.93 0-1.5-.57-1.5-1.5v-2c0-.93 .57-1.5 1.5-1.5Z", stone: true },
]

/* The loose block is pulled off its corner and snaps back. */
const motion: IconMotion = {
  loose: act({ x: 1.4, y: -1.4 }),
  rest: act({ x: -0.6, y: 0.6 }),
}

function BlocksIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="blocks" {...props} />
}

export { BlocksIcon }
