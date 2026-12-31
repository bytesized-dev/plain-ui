import { Icon, nudge, stretch, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "topleft", as: "line", d: "M1.5 4.5H8", low: true },
  { part: "topright", as: "line", d: "M12.3 4.5h2.2", low: true },
  { part: "lowleft", as: "line", d: "M1.5 11.5h2.2", low: true },
  { part: "lowright", as: "line", d: "M8 11.5h6.5", low: true },
  { part: "one", as: "body", d: "M12 4.5a2 2 0 1 1 -4 0a2 2 0 1 1 4 0Z", joined: true, stone: true },
  { part: "two", as: "body", d: "M8 11.5a2 2 0 1 1 -4 0a2 2 0 1 1 4 0Z", joined: true, stone: true },
]

/* The two knobs slide past each other, and their lines go with them. */
const motion: IconMotion = {
  topleft: stretch(0.63, "1.5px 4.5px"),
  one: nudge(-2.4, 0),
  topright: stretch(2.09, "14.5px 4.5px"),
  lowleft: stretch(2.09, "1.5px 11.5px", { delay: 60 }),
  two: nudge(2.4, 0, { delay: 60 }),
  lowright: stretch(0.63, "14.5px 11.5px", { delay: 60 }),
}

function SlidersIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="sliders" {...props} />
}

export { SlidersIcon }
