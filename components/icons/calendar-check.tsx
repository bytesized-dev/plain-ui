import { Icon, draw, hop, settle, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "page", as: "body", d: "M5.25 2.5h5.5c1.71 0 2.75 1.05 2.75 2.75v6.5c0 1.71-1.04 2.75-2.75 2.75h-5.5c-1.7 0-2.75-1.04-2.75-2.75v-6.5c0-1.7 1.05-2.75 2.75-2.75Z", low: true, joined: true },
  { part: "mark", as: "line", d: "M5.9 10.76l1.42 1.42 2.78 -3.15", cut: true, stone: true },
  { part: "line", as: "line", d: "M2.5 6.5h11", lined: true },
  { part: "line", as: "body", d: "M5.25 2.5h5.5c1.85 0 2.75.9 2.75 2.75V6.5h-11V5.25C2.5 3.4 3.4 2.5 5.25 2.5Z", over: true, filled: true },
  { part: "rings", as: "line", d: "M5.5 1.25v2.5M10.5 1.25v2.5", lined: true },
  { part: "rings", as: "line", d: "M5.5 1.25v2.5M10.5 1.25v2.5", over: true, filled: true },
]

/* The rings lift, the page gives as they land, and the tick is drawn on the day. */
const motion: IconMotion = {
  rings: hop(1.4, "8px 4px"),
  page: settle(0.9, { delay: 330 }),
  line: settle(0.9, { delay: 330 }),
  mark: [settle(0.9, { delay: 330 }), draw({ delay: 80 })],
}

function CalendarCheckIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="calendar-check" {...props} />
}

export { CalendarCheckIcon }
