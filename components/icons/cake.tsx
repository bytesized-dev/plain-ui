import { Icon, press, stretchY, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "candle", as: "line", d: "M8 7.25V5.5" },
  { part: "flame", as: "body", d: "M8 .9C8.9 1.7 9.4 2.4 9.4 3.1C9.4 3.95 8.8 4.5 8 4.5C7.2 4.5 6.6 3.95 6.6 3.1C6.6 2.4 7.1 1.7 8 .9Z", stone: true },
  { part: "cake", as: "body", d: "M4.75 7.25h6.5c1.5 0 2.25.75 2.25 2.25v5h-11v-5c0-1.5.75-2.25 2.25-2.25Z", low: true, joined: true },
  { part: "icing", as: "line", d: "M2.75 10.5c.9.8 1.75.8 2.65 0s1.75-.8 2.6 0 1.75.8 2.65 0 1.7-.8 2.6 0", cut: true },
  { part: "plate", as: "line", d: "M1.5 14.5h13" },
]

/* Someone blows: the flame ducks and dances, and stays on. */
const giving = press(0.08, "8px 14.5px")
const motion: IconMotion = {
  candle: giving,
  flame: [giving, swing(28, "8px 4.5px"), stretchY(0.65, "8px 4.5px")],
  cake: giving,
  icing: giving,
  plate: giving,
}

function CakeIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="cake" {...props} />
}

export { CakeIcon }
