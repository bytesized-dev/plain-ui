import { Icon, hop, open, pop, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "window", as: "body", d: "M4.25 2.5h7.5c1.71 0 2.75 1.05 2.75 2.75v5.5c0 1.71-1.04 2.75-2.75 2.75h-7.5c-1.7 0-2.75-1.04-2.75-2.75v-5.5c0-1.7 1.05-2.75 2.75-2.75Z", low: true, joined: true },
  { part: "address", as: "line", d: "M1.5 6.5h13", lined: true },
  { part: "address", as: "body", d: "M4.25 2.5h7.5c1.85 0 2.75.9 2.75 2.75V6.5h-13V5.25C1.5 3.4 2.4 2.5 4.25 2.5Z", over: true, filled: true },
  { part: "one", as: "dot", d: "M4.9 4.5a.65 .65 0 1 1 -1.3 0a.65 .65 0 1 1 1.3 0Z", cut: true, stone: true },
  { part: "two", as: "dot", d: "M7.15 4.5a.65 .65 0 1 1 -1.3 0a.65 .65 0 1 1 1.3 0Z", cut: true, stone: true },
]

/* The window opens, the page loads along its bar and the dots jump one after the other. */
const opening = pop(0.88)
const motion: IconMotion = {
  window: opening,
  address: [opening, open({ scaleX: -0.85 }, "1.5px 6.5px")],
  one: [opening, ...hop(1, "4.25px 5.2px")],
  two: [opening, ...hop(1, "6.5px 5.2px", { delay: 110 })],
}

function AppWindowIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="app-window" {...props} />
}

export { AppWindowIcon }
