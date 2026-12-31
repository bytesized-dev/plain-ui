import { Icon, settle, stamp, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "paper", as: "body", d: "M8 12.5H4.25c-1.85 0-2.75-.9-2.75-2.75v-5C1.5 2.9 2.4 2 4.25 2h7.5c1.85 0 2.75.9 2.75 2.75V6.5", lined: true },
  { part: "paper", as: "body", d: "M4.25 2h7.5c1.85 0 2.75.9 2.75 2.75v5c0 1.85-.9 2.75-2.75 2.75h-7.5c-1.85 0-2.75-.9-2.75-2.75v-5C1.5 2.9 2.4 2 4.25 2Z", low: true, filled: true },
  { part: "lines", as: "line", d: "M4.5 5.25h5M4.5 8h2.5", cut: true },
  { part: "tails", as: "line", d: "M10.5 11.75v2.75l1.25-.75 1.25.75v-2.75", over: true, stone: true },
  { part: "seal", as: "body", d: "M14 9.75a2.25 2.25 0 1 1 -4.5 0a2.25 2.25 0 1 1 4.5 0Z", over: true, stone: true },
]

/* The seal is lifted and stamped on, and the paper gives. */
const giving = settle(1, { delay: 590, duration: 480 })
const motion: IconMotion = {
  paper: giving,
  lines: giving,
  tails: stamp(0.5, "11.75px 9.75px"),
  seal: stamp(0.5, "11.75px 9.75px"),
}

function CertificateIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="certificate" {...props} />
}

export { CertificateIcon }
