import { Icon, hop, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "bobble", as: "dot", d: "M9.1 2.1a1.1 1.1 0 1 1 -2.2 0a1.1 1.1 0 1 1 2.2 0Z", stone: true },
  { part: "hat", as: "body", d: "M7.71 3.89C7.89 3.49 8.11 3.49 8.29 3.89L12.38 12.88C12.76 13.73 12.43 14.25 11.5 14.25L4.5 14.25C3.57 14.25 3.24 13.73 3.62 12.88Z", low: true, joined: true },
  { part: "stripes", as: "line", d: "M6.25 7.6l4.1 2.4M4.6 11l4.5 3", cut: true },
]

/* It is thrown up and lands, and its bobble wags. */
const put = hop(1.8, "8px 14px")
const motion: IconMotion = {
  bobble: [...put, swing(-14, "8px 14px", { delay: 40 })],
  hat: put,
  stripes: put,
}

function PartyHatIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="party-hat" {...props} />
}

export { PartyHatIcon }
