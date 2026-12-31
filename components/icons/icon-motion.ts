import type { IconMove, IconPose } from "@/components/icons/icon"

/*
 * The moves every Plain icon is made of. A move says how far a part goes and
 * which curve takes it there and home, and icon-frame.tsx works out every frame
 * from that. So a move is a few numbers, and an icon can be a server component.
 *
 * A curve is a list of turning points: when, and how far, where 1 is all the way
 * and less than 0 is the wind-up before it. A part slows down into each point and
 * out of it again, so nothing starts, turns or stops hard. "up" and "down" are a
 * throw and a fall instead, the way weight pulls on a thing.
 */

type Point = readonly [at: number, value: number, how?: "up" | "down"]

const CURVES = {
  /** Winds up, goes, springs back past home and comes to rest. */
  act: [[0, 0], [0.19, -0.34], [0.44, 1], [0.66, -0.28], [0.84, 0.09], [1, 0]],
  /** Winds up, goes, stays there for a moment without standing still, and comes home. */
  hold: [[0, 0], [0.17, -0.3], [0.42, 1], [0.6, 0.92], [0.82, -0.17], [1, 0]],
  /** Winds up and swings until it has died down. */
  swing: [[0, 0], [0.13, -0.38], [0.33, 1], [0.53, -0.68], [0.71, 0.36], [0.87, -0.13], [1, 0]],
  /** Leaves the ground, hangs at the top, lands and gives one small bounce. */
  hop: [[0, 0], [0.2, 0], [0.43, 1, "up"], [0.64, 0, "down"], [0.76, 0.17, "up"], [0.88, 0, "down"], [1, 0]],
  /** Dropped or thrown: it comes down, bounces, and bounces once more. */
  bounce: [[0, 0], [0.12, 0], [0.33, 1, "up"], [0.52, 0, "down"], [0.65, 0.36, "up"], [0.78, 0, "down"], [0.87, 0.1, "up"], [0.96, 0, "down"], [1, 0]],
  /** What the weight does to a thing that hops: it ducks, stretches, lands flat and gives. */
  squash: [[0, 0], [0.18, 1], [0.32, -0.6], [0.46, 0], [0.62, -0.35], [0.73, 0.85], [0.86, -0.18], [1, 0]],
  /** It is knocked, so there is no wind-up: it gives, comes back a little too far and rests. */
  give: [[0, 0], [0.32, 1], [0.6, -0.2], [0.8, 0.06], [1, 0]],
  /** A fast shake that gets smaller. */
  shake: [[0, 0], [0.09, -0.28], [0.23, 1], [0.38, -0.85], [0.53, 0.6], [0.68, -0.32], [0.84, 0.13], [1, 0]],
  /** A telephone: it shakes, takes a breath, and shakes again, softer. */
  ring: [[0, 0], [0.07, -0.35], [0.15, 1], [0.23, -1], [0.31, 1], [0.38, -0.5], [0.45, 0], [0.54, 0], [0.61, -0.45], [0.69, 0.7], [0.77, -0.6], [0.85, 0.3], [0.93, -0.1], [1, 0]],
  /** One soft swell. For small dots, where more than that looks like jitter. */
  float: [[0, 0], [0.5, 1], [1, 0]],
  /** A lid: it opens, hangs, drops shut and bounces once. It never goes below shut. */
  lid: [[0, 0], [0.36, 1], [0.48, 0.96], [0.7, 0, "down"], [0.82, 0.22, "up"], [0.94, 0, "down"], [1, 0]],
  /** Two beats of a heart, the second one softer. */
  beat: [[0, 0], [0.16, -0.7], [0.36, 1], [0.55, -0.4], [0.74, 0.6], [0.9, -0.08], [1, 0]],
  /** Two blinks. */
  blink: [[0, 0], [0.2, 1], [0.42, 0], [0.54, 0], [0.76, 1], [1, 0]],
  /** A coin that turns over twice in the air. */
  coin: [[0, 0], [0.14, 0], [0.29, 1], [0.44, 0], [0.59, 1], [0.76, 0], [1, 0]],
  /** Winds back, goes all the way, runs a little past and stays there. */
  turn: [[0, 0], [0.18, -0.09], [0.68, 1.07], [0.86, 0.98], [1, 1]],
  /** Once round, for a small loop. */
  round: [],
  across: [],
} satisfies Record<string, readonly Point[]>

type IconCurve = keyof typeof CURVES

const TAU = 2 * Math.PI

/* A throw and a landing are sudden. This is the time, on each side, that softens them. */
const GIVE = 0.035

/** How far along its curve a part is. Time goes from 0 to 1. */
function valueAt(curve: IconCurve, at: number): number {
  if (curve !== "hop" && curve !== "bounce") return pointAt(curve, at)
  return [-1, -0.5, 0, 0.5, 1].reduce((sum, step) => sum + pointAt(curve, at + step * GIVE), 0) / 5
}

function pointAt(curve: IconCurve, at: number): number {
  if (at <= 0) return 0
  if (at >= 1) return CURVES[curve].at(-1)?.[1] ?? 0
  if (curve === "round" || curve === "across") {
    /* It speeds up and slows down along the loop, and never on the way. */
    const angle = TAU * at - 0.85 * Math.sin(TAU * at)
    return curve === "round" ? (1 - Math.cos(angle)) / 2 : Math.sin(angle)
  }
  const points: readonly Point[] = CURVES[curve]
  const next = points.findIndex(([time]) => time >= at)
  const [from, a] = points[next - 1]
  const [to, b, how] = points[next]
  const t = (at - from) / (to - from)
  const eased = how === "up" ? t * (2 - t) : how === "down" ? t * t : (1 - Math.cos(Math.PI * t)) / 2
  return a + (b - a) * eased
}

type Timing = Pick<IconMove, "delay" | "duration">

const CENTRE = "8px 8px"

/** The general move: it winds up, goes to a pose and settles at home. */
const act = (to: IconPose, origin = CENTRE, timing?: Timing): IconMove => ({ to, curve: "act", origin, duration: 900, ...timing })

/** The same, but it stays there for a moment. For what tips over, bends or looks. */
const hold = (to: IconPose, origin = CENTRE, timing?: Timing): IconMove => ({ to, curve: "hold", origin, duration: 1000, ...timing })

/** It draws back, goes to a point and comes home. */
const nudge = (x: number, y: number, timing?: Timing): IconMove => act({ x, y }, CENTRE, timing)

/*
 * The families. Icons that are one drawing turned another way are one motion turned
 * the same way, so each of these takes a direction and no numbers.
 */

/** The ways an icon can point. A slanted way is as long as a straight one. */
const WAYS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
  "up-left": [-Math.SQRT1_2, -Math.SQRT1_2],
  "up-right": [Math.SQRT1_2, -Math.SQRT1_2],
  "down-left": [-Math.SQRT1_2, Math.SQRT1_2],
  "down-right": [Math.SQRT1_2, Math.SQRT1_2],
} as const

type IconWay = keyof typeof WAYS

/* How far each family goes, in units of the grid. At 24px a unit is a pixel and a half. */
const REACH = { dart: 2.2, push: 2, pull: 1.8 } as const

/** The pose that scales a part along the way it points, or across it. */
const along = (way: IconWay, amount: number): IconPose => {
  const [x, y] = WAYS[way]
  return x && y ? { scaleX: amount, scaleY: amount } : x ? { scaleX: amount } : { scaleY: amount }
}
const across = (way: IconWay, amount: number): IconPose => {
  const [x, y] = WAYS[way]
  return x && y ? { scaleX: amount, scaleY: amount } : x ? { scaleY: amount } : { scaleX: amount }
}

/** It draws back, goes the way it points and springs home. */
const go = (way: IconWay, reach: number, timing?: Timing): IconMove => nudge(reach * WAYS[way][0], reach * WAYS[way][1], timing)

/** The head of an arrow folds its wings as it flies and spreads them as it lands. */
const flex = (way: IconWay, tip: string, timing?: Timing): IconMove => act(across(way, -0.2), tip, timing)

/** The far end of a line that is pulled by its tip: it is late, so the line gets longer, then shorter. */
const drag = (way: IconWay, reach: number, length: number, tip: string, timing?: Timing): IconMove => ({
  ...go(way, reach, timing),
  to: along(way, -reach / length),
  origin: tip,
  lag: 60,
})

/** An arrow with a shaft: it draws back, darts and springs home, and its tail is late all the way. */
const dart = (way: IconWay, tip: string, length: number, timing?: Timing) => ({
  shaft: [go(way, REACH.dart, timing), drag(way, REACH.dart, length, tip, timing)],
  head: [go(way, REACH.dart, timing), flex(way, tip, timing)],
})

/** An arrow without a shaft: the same, a little shorter. */
const push = (way: IconWay, tip: string, timing?: Timing): IconMove[] => [go(way, REACH.push, timing), flex(way, tip, timing)]

/** One end of something that is pulled apart: it is squeezed first, then goes its own way. */
const pull = (way: IconWay, tip: string, timing?: Timing): IconMove[] => [go(way, REACH.pull, timing), flex(way, tip, timing)]

/** The line between two ends that are pulled apart. Give it its length, so that it stays joined to both. */
const span = (length: number, origin = CENTRE, timing?: Timing): IconMove => stretch(1 + (2 * REACH.pull) / length, origin, timing)

/** It sinks under a knock and comes back up. For what another part lands on. */
const settle = (y: number, timing?: Timing): IconMove => ({ to: { y }, curve: "give", duration: 680, ...timing })

/** It shrinks or grows and comes back to size. */
const pop = (scale: number, origin = CENTRE, timing?: Timing): IconMove => act({ scaleX: scale - 1, scaleY: scale - 1 }, origin, timing)

/** The same, from side to side only. */
const stretch = (scale: number, origin = CENTRE, timing?: Timing): IconMove => act({ scaleX: scale - 1 }, origin, timing)

/** The same, up and down only. */
const stretchY = (scale: number, origin = CENTRE, timing?: Timing): IconMove => act({ scaleY: scale - 1 }, origin, timing)

/** It leans over from its foot and stands up again. */
const lean = (skew: number, origin = CENTRE, timing?: Timing): IconMove => act({ skew }, origin, timing)

/** It is wound up by an angle and comes back. */
const twist = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => act({ rotate }, origin, timing)

/** It swings on a point and dies down. */
const swing = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => sway({ rotate }, origin, timing)

/** The swing for something that is not turned: it goes from side to side. */
const sway = (to: IconPose, origin = CENTRE, timing?: Timing): IconMove => ({ to, curve: "swing", origin, duration: 1000, ...timing })

/** It floats to one side, then to the other, and comes to rest. */
const drift = (x: number, timing?: Timing): IconMove => sway({ x }, CENTRE, timing)

/** It shakes fast, less each time. */
const jiggle = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => ({ to: { rotate }, curve: "shake", origin, duration: 800, ...timing })

/** Quick strokes back and forth, the way a pen fills in a line. */
const scribble = (timing?: Timing): IconMove => ({ to: { x: -1.5, y: 1 }, curve: "shake", duration: 900, ...timing })

/** It gets flat under its weight and wider by nearly as much. The origin is what it stands on. */
const squash = (amount: number, origin: string, timing?: Timing): IconMove => ({
  to: { scaleX: 0.7 * amount, scaleY: -amount },
  curve: "squash",
  origin,
  duration: 900,
  ...timing,
})

/** It ducks, jumps, hangs, and lands with its weight. The origin is what it stands on. */
const hop = (height: number, origin = CENTRE, timing?: Timing): IconMove[] => [
  { to: { y: -height }, curve: "hop", duration: 900, ...timing },
  squash(0.12, origin, timing),
]

/** It is thrown up and bounces until it lies still. */
const bounce = (height: number, timing?: Timing): IconMove => ({ to: { y: -height }, curve: "bounce", duration: 1000, ...timing })

/** Something heavy lands on it: it gets flat and wide, and springs back. The origin is what it stands on. */
const press = (amount: number, origin: string, timing?: Timing): IconMove => ({
  to: { scaleX: 0.4 * amount, scaleY: -amount },
  curve: "give",
  origin,
  duration: 760,
  ...timing,
})

/** It goes to another pose like a door on its hinge, hangs there, falls back and bounces once. */
const open = (to: IconPose, origin = CENTRE, timing?: Timing): IconMove => ({ to, curve: "lid", origin, duration: 900, ...timing })

/** It is held up close and put down hard, like a stamp. */
const stamp = (amount: number, origin = CENTRE, timing?: Timing): IconMove => open({ scaleX: amount, scaleY: amount }, origin, timing)

/** It shakes like a telephone: twice, with a breath between. */
const buzz = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => ({ to: { rotate }, curve: "ring", origin, duration: 1000, ...timing })

/** It floats up and sinks back, with no knock. For small dots that go one after another. */
const wave = (height: number, timing?: Timing): IconMove => ({ to: { y: -height }, curve: "float", duration: 700, ...timing })

/** It goes round once in a small loop, like something that looks for something. */
const look = (radius: number, timing?: Timing): IconMove[] => [
  { to: { x: -radius }, curve: "across", duration: 900, ...timing },
  { to: { y: -2 * radius }, curve: "round", duration: 900, ...timing },
]

/** It winds back, turns and stays there. Use an angle that leaves the part looking the same. */
const turn = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => ({ to: { rotate }, curve: "turn", origin, duration: 900, ...timing })

/** A lid tips open on its corner, hangs, drops shut and bounces once. */
const tip = (rotate: number, origin = CENTRE, timing?: Timing): IconMove => ({ to: { y: -0.9, rotate }, curve: "lid", origin, duration: 900, ...timing })

/** Two beats, the second one softer. */
const beat = (origin = CENTRE, timing?: Timing): IconMove => ({ to: { scaleX: 0.2, scaleY: 0.2 }, curve: "beat", origin, duration: 950, ...timing })

/** Two quick blinks. */
const blink = (origin = CENTRE, timing?: Timing): IconMove => ({ to: { scaleY: -0.9 }, curve: "blink", origin, duration: 760, ...timing })

/** Tossed like a coin: it turns over in the air and lands. A sign on it is never seen back to front. */
const flip = (timing?: Timing): IconMove[] => [
  { to: { y: -2.4 }, curve: "hop", duration: 950, ...timing },
  { to: { scaleX: -0.94 }, curve: "coin", duration: 950, ...timing },
]

/**
 * What hangs on another part and is late: it leans back when that part sets off,
 * runs on when it stops, and is the last to rest. Give it the move of the part
 * that carries it, and the point where the two are joined.
 */
const trail = (move: IconMove, rotate: number, origin: string, lag = 70): IconMove => ({ ...move, to: { rotate }, origin, lag })

/** A line is wiped away and drawn again. */
const draw = (timing?: Timing): IconMove => ({ draw: true, duration: 560, ...timing })

/* Quick start, soft landing. The same curve as --motion-out. */
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"
/* Slow start, for a line that is wiped away. */
const EASE_IN = "cubic-bezier(0.5, 0, 0.9, 0.5)"

/** It draws back, leaves the icon and comes in again from behind. It fades, so its frames are its own. */
const fly = (x: number, y: number, timing?: Timing): IconMove => ({
  frames: [
    { transform: "translate(0px, 0px)", opacity: 1, easing: EASE_OUT },
    { transform: `translate(${-0.12 * x}px, ${-0.12 * y}px)`, opacity: 1, offset: 0.22, easing: EASE_IN },
    { transform: `translate(${x}px, ${y}px)`, opacity: 0, offset: 0.48, easing: "step-end" },
    { transform: `translate(${-0.8 * x}px, ${-0.8 * y}px)`, opacity: 0, offset: 0.49, easing: EASE_OUT },
    { transform: "translate(0px, 0px)", opacity: 1 },
  ],
  duration: 800,
  ...timing,
})

export { EASE_IN, EASE_OUT, REACH, valueAt }
export {
  act, beat, blink, bounce, buzz, dart, draw, drift, flip, fly, hold, hop, jiggle, lean, look, nudge, open, pop, press, pull, push, scribble, settle, span, squash, stamp, stretch, stretchY, sway, swing, tip, trail,
  turn, twist, wave,
}
export type { IconCurve, IconWay }
