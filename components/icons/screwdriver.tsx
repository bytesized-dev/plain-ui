import { Icon, act, jiggle, nudge, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "shaft", as: "line", d: "M8.51 7.49l3.26-3.26M12.29 2.34l1.37 1.37l-1.44 .96l-.89-.89Z" },
  { part: "handle", as: "body", d: "M7.49 6.46l2.06 2.06c.43 .43 .43 .95 0 1.37l-3.43 3.43c-.85 .85-1.89 .85-2.74 0l-.69-.69c-.85-.85-.85-1.89 0-2.74l3.43-3.43c.43-.43 .95-.43 1.37 0Z", joined: true, stone: true },
  { part: "grip", as: "line", d: "M6.63 9.37l-2.06 2.06", cut: true },
]

/* It is pushed in and turned, a bit at a time. */
const turning = [nudge(1.3, -1.3), jiggle(11)]
const motion: IconMotion = {
  shaft: turning,
  handle: turning,
  grip: [...turning, act({ x: 0.9, y: 0.9 })],
}

function ScrewdriverIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="screwdriver" {...props} />
}

export { ScrewdriverIcon }
