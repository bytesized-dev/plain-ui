import { Icon, draw, settle, stretchY, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "axis", as: "line", d: "M1.5 1.5v9.75c0 2.1 1.15 3.25 3.25 3.25h9.75" },
  { part: "line", as: "line", d: "M4.75 10.25l2.4-3.1c.35-.45.85-.5 1.25-.1l1 .95c.4.4.95.35 1.3-.15L14 3.5", stone: true },
]

/* The line is drawn again from left to right. */
const motion: IconMotion = {
  line: [draw(), stretchY(1.3, "8px 10.3px", { delay: 80 })],
  axis: settle(0.6, { delay: 310 }),
}

function LineChartIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="line-chart" {...props} />
}

export { LineChartIcon }
