import { Icon, nudge, turn, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "top", as: "body", d: "M8.49 1.84l1.06 1.06c.3 .3 .3 .69 0 .99l-1.06 1.06c-.3 .3-.69 .3-.99 0l-1.06-1.06c-.3-.3-.3-.69 0-.99l1.06-1.06c.3-.3 .69-.3 .99 0Z", stone: true },
  { part: "right", as: "body", d: "M13.09 6.44l1.06 1.06c.3 .3 .3 .69 0 .99l-1.06 1.06c-.3 .3-.69 .3-.99 0l-1.06-1.06c-.3-.3-.3-.69 0-.99l1.06-1.06c.3-.3 .69-.3 .99 0Z", low: true },
  { part: "bottom", as: "body", d: "M8.49 11.04l1.06 1.06c.3 .3 .3 .69 0 .99l-1.06 1.06c-.3 .3-.69 .3-.99 0l-1.06-1.06c-.3-.3-.3-.69 0-.99l1.06-1.06c.3-.3 .69-.3 .99 0Z", stone: true },
  { part: "left", as: "body", d: "M3.89 6.44l1.06 1.06c.3 .3 .3 .69 0 .99l-1.06 1.06c-.3 .3-.69 .3-.99 0l-1.06-1.06c-.3-.3-.3-.69 0-.99l1.06-1.06c.3-.3 .69-.3 .99 0Z", low: true },
]

/* The parts pull together, change places and spring apart. */
const turning = turn(180)
const motion: IconMotion = {
  top: [turning, nudge(0, 0.9)],
  right: [turning, nudge(-0.9, 0)],
  bottom: [turning, nudge(0, -0.9)],
  left: [turning, nudge(0.9, 0)],
}

function ComponentIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="component" {...props} />
}

export { ComponentIcon }
