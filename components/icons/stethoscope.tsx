import { Icon, beat, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "tubes", as: "line", d: "M4.75 1.5H4C3 1.5 2.5 2 2.5 3v3a3.75 3.75 0 0 0 7.5 0V3c0-1-.5-1.5-1.5-1.5h-.75", joined: true },
  { part: "hose", as: "line", d: "M6.25 9.75v1.5a3.25 3.25 0 0 0 6.5 0V9" },
  { part: "chest", as: "body", d: "M14.5 7.25a1.75 1.75 0 1 1 -3.5 0a1.75 1.75 0 1 1 3.5 0Z", joined: true, stone: true },
]

/* It swings round your neck and the chest piece listens. */
const listening = swing(11, "6.25px 1.5px")
const motion: IconMotion = {
  tubes: listening,
  hose: listening,
  chest: [listening, beat("12.75px 9px")],
}

function StethoscopeIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="stethoscope" {...props} />
}

export { StethoscopeIcon }
