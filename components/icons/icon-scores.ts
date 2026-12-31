/*
 * What each icon sounds like: which recordings are played, and when. A hit is on
 * the moment the icon gets there, so the times come from its motion. Icons of one
 * family are made by one function here, so they share a sound. What differs is
 * what differs in the picture: how often, which way, how large.
 */

type IconCue = {
  /** The recording, a file in sounds/. */
  sound: string
  /** When its hit is heard, in milliseconds after the press. */
  at: number
  /** How loud it is, where 1 is the main movement. */
  gain?: number
  /** How high it is. 1 is as recorded. */
  rate?: number
  /** From -1 on the left to 1 on the right. */
  pan?: number
  /** It is held after this many milliseconds, the way a hand stops a bell. */
  hold?: number
}

type IconScore = readonly IconCue[]

/* The moments of the curves in icon-motion.ts, for a move of 900 milliseconds. */
const WOUND = 170
/** Fastest on the way out, furthest away, and fastest on the way home. */
const OUT = 285
const FAR = 396
const BACK = 495

/* Up is a little higher and down a little lower. Left and right are the same sound, on their own side. */
type Way = "up" | "down" | "left" | "right" | "up-left" | "up-right" | "down-left" | "down-right"
const pitch = (way: Way) => (way.startsWith("up") ? 1.15 : way.startsWith("down") ? 0.87 : 1)
const side = (way: Way) => (way.endsWith("left") ? -1 : way.endsWith("right") ? 1 : 0)

/** An arrow: air as it darts, and softer air as it springs home. */
const dart = (way: Way, { late = 0, light = 1, gain = 1, wide = 0.4 } = {}): IconScore => [
  { sound: "air", at: OUT + late, gain, rate: pitch(way) * light, pan: wide * side(way) },
  { sound: "air", at: BACK + late, gain: 0.3 * gain, rate: 0.9 * pitch(way) * light, pan: (-wide / 2) * side(way) },
]

/** A chevron is a small arrow, so it is the same air, lighter. */
const push = (way: Way, late = 0): IconScore => dart(way, { late, light: 1.3 })

/** Two arrows that part: one on each side. */
const part = (one: Way, two: Way, late = 0): IconScore => [...dart(one, { gain: 0.75, wide: 0.8 }), ...dart(two, { gain: 0.75, wide: 0.8, late, light: 1.06 })]

/** A tick, drawn with a pencil. It is the same one in every icon that has a tick. */
const tick = (late = 0, gain = 1): IconScore => [{ sound: "tick", at: 250 + late, gain }]

/** A bell that swings: it rings at the end of each swing. */
const ring = (gains: readonly number[], late = 0, hold?: number): IconScore =>
  [330, 530, 710].slice(0, gains.length).map((at, stroke) => ({ sound: "ding", at: at + late, gain: gains[stroke], pan: 0.3 * (-1) ** stroke, hold }))

/** Once round, and a small stop where it runs a little past. Two arrows go round twice as busy. */
const round = (way: 1 | -1, arrows = 1): IconScore => [
  ...Array.from({ length: arrows }, (_, one) => ({ sound: "spin", at: 385 + one * 130, gain: one ? 0.6 : 0.9, rate: way === 1 ? 1 : 0.92, pan: (one ? -0.35 : 0.35) * way })),
  { sound: "release", at: 612, gain: 0.5, rate: way === 1 ? 1.1 : 1 },
]

/** A key of a machine: it goes down as the icon winds up, and clicks as it gets there. */
const key = (at: number, rate = 1): IconScore => [
  { sound: "press", at: 140, gain: 0.3, rate },
  { sound: "release", at, rate },
]

const SCORES: Readonly<Record<string, IconScore>> = {
  "arrow-left": dart("left"),
  "arrow-right": dart("right"),
  "arrow-up": dart("up"),
  "arrow-down": dart("down"),
  "arrow-up-right": dart("up-right"),
  "arrow-down-right": dart("down-right"),
  "arrow-left-right": part("left", "right", 60),
  "arrow-up-down": part("up", "down", 60),
  "chevron-left": push("left"),
  "chevron-right": push("right"),
  "chevron-up": push("up"),
  "chevron-down": push("down"),
  "chevrons-left": [...push("left"), ...push("left", 120)],
  "chevrons-right": [...push("right"), ...push("right", 120)],
  "chevrons-up-down": part("up", "down"),
  "move-horizontal": part("left", "right"),
  expand: part("down-left", "up-right"),

  check: tick(),
  "check-check": [...tick(), ...tick(240)],
  "circle-check": [...tick(), { sound: "wood", at: FAR + 30, gain: 0.35, rate: 1.4 }],
  "calendar-check": [...tick(80), { sound: "page", at: 576, gain: 0.45 }],

  bell: ring([1, 0.38, 0.14]),
  "bell-ring": ring([1, 0.75, 0.45]),
  "bell-off": ring([0.9], 100, 70),

  trash: [
    { sound: "paper", at: 325, gain: 0.45, pan: 0.2 },
    { sound: "lid", at: 630 },
    { sound: "lid", at: 846, gain: 0.3, rate: 1.1 },
  ],
  heart: [
    { sound: "lub", at: 342 },
    { sound: "dub", at: 703, gain: 0.65 },
  ],
  lock: [
    { sound: "latch", at: 330, pan: 0.15 },
    { sound: "rattle", at: 530, gain: 0.4, pan: -0.15 },
    { sound: "rattle", at: 710, gain: 0.15 },
  ],
  unlock: [
    { sound: "bolt", at: 330, pan: -0.15 },
    { sound: "rattle", at: 530, gain: 0.4, rate: 1.2, pan: 0.15 },
    { sound: "rattle", at: 710, gain: 0.15, rate: 1.2 },
  ],

  play: key(FAR),
  "skip-forward": [...key(FAR), { sound: "release", at: FAR + 100, gain: 0.6, pan: 0.4 }],
  "skip-back": [...key(FAR), { sound: "release", at: FAR + 100, gain: 0.6, pan: -0.4 }],
  plus: key(517),
  x: key(517),
  minus: key(334, 0.84),
  menu: [
    { sound: "wood", at: FAR, gain: 1.15, rate: 1.5 },
    { sound: "wood", at: 594, gain: 0.3, rate: 1.7 },
  ],

  "rotate-cw": round(1),
  "rotate-ccw": round(-1),
  "refresh-cw": round(1, 2),

  download: [...dart("down", { gain: 0.7 }), { sound: "wood", at: FAR + 20 }],
  upload: [{ sound: "wood", at: WOUND, gain: 0.6, rate: 1.15 }, ...dart("up")],
}

export { SCORES }
export type { IconCue, IconScore }
