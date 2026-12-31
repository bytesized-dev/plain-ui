import { Icon, type IconDrawing, type IconMotion, type IconMove, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "body", as: "body", d: "M1.75 7.5C1.75 6 4.25 5 8 5s6.25 1 6.25 2.5v4c0 1.75-2.4 3-6.25 3s-6.25-1.25-6.25-3Z", low: true, joined: true },
  { part: "skin", as: "line", d: "M1.9 8c.75 1.1 3.1 1.75 6.1 1.75s5.35-.65 6.1-1.75", cut: true },
  { part: "sticks", as: "line", d: "M2 1.5l3 2.25M14 1.5l-3 2.25", stone: true },
]

/* The sticks beat it. */
const struck: IconMove = { to: { y: 0.8 }, curve: "beat", duration: 950, delay: 20 }
const motion: IconMotion = {
  sticks: { to: { y: 1.4 }, curve: "beat", duration: 950 },
  body: struck,
  skin: struck,
}

function DrumIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="drum" {...props} />
}

export { DrumIcon }
