import { Icon, press, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "letter", as: "line", d: "M4.5 2.5h4a2.75 2.75 0 0 1 0 5.5h-4M4.5 2.5v11" },
  { part: "letter", as: "line", d: "M4.5 8h4.75a2.75 2.75 0 0 1 0 5.5H4.5", joined: true, stone: true },
]

/* The letter is struck by its key: it gets fat and springs back. */
const motion: IconMotion = {
  letter: press(0.26, "8px 13.5px"),
}

function BoldIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="bold" {...props} />
}

export { BoldIcon }
