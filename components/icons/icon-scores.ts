/*
 * What each icon sounds like: which recordings are played, and when. A hit is on
 * the moment the icon gets there, so the times come from its motion. Icons of one
 * family share their recordings. What differs is what differs in the picture: how
 * often, which way, how large. The gains are measured, so every icon is as loud
 * as the others.
 */

type IconCue = {
  /** The recording, a file in sounds/. */
  sound: string
  /** When its hit is heard, in milliseconds after the press. */
  at: number
  /** How loud it is. */
  gain?: number
  /** How high it is. 1 is as recorded. */
  rate?: number
  /** From -1 on the left to 1 on the right. */
  pan?: number
  /** It is held after this many milliseconds, the way a hand stops a bell. */
  hold?: number
}

type IconScore = readonly IconCue[]

const SCORES: Readonly<Record<string, IconScore>> = {
  /* Tick */
  check: [
    { sound: "pencil-short", at: 175, gain: 0.26 },
    { sound: "pencil-long", at: 285, gain: 0.46 },
  ],
  "check-check": [
    { sound: "pencil-short", at: 185, gain: 0.26, pan: -0.3 },
    { sound: "pencil-long", at: 280, gain: 0.47, pan: -0.15 },
    { sound: "pencil-short", at: 425, gain: 0.26, pan: 0.1 },
    { sound: "pencil-long", at: 520, gain: 0.45, pan: 0.3 },
  ],
  "circle-check": [
    { sound: "pencil-short", at: 185, gain: 0.26 },
    { sound: "pencil-long", at: 280, gain: 0.47 },
    { sound: "wood-knock", at: 396, gain: 0.14 },
  ],
  "calendar-check": [
    { sound: "pencil-short", at: 265, gain: 0.26 },
    { sound: "pencil-long", at: 360, gain: 0.47 },
    { sound: "card-lay", at: 576, gain: 0.28 },
  ],
  "package-check": [
    { sound: "pencil-short", at: 305, gain: 0.26 },
    { sound: "pencil-long", at: 400, gain: 0.47 },
    { sound: "book-pile", at: 576, gain: 0.33 },
  ],
  "list-checks": [
    { sound: "pencil-short", at: 185, gain: 0.21, pan: -0.2 },
    { sound: "pencil-long", at: 280, gain: 0.42, pan: -0.2 },
    { sound: "pencil-short", at: 310, gain: 0.21, pan: 0.2 },
    { sound: "pencil-long", at: 400, gain: 0.38, pan: 0.2 },
  ],
  shield: [
    { sound: "pencil-short", at: 185, gain: 0.26 },
    { sound: "pencil-long", at: 280, gain: 0.47 },
    { sound: "wood-knock", at: 396, gain: 0.19 },
  ],

  /* Arrows */
  "arrow-left": [
    { sound: "card-slide", at: 396, gain: 0.76, pan: -0.5 },
    { sound: "card-place", at: 171, gain: 0.19, pan: 0.15 },
  ],
  "arrow-right": [
    { sound: "card-slide", at: 396, gain: 0.76, pan: 0.5 },
    { sound: "card-place", at: 171, gain: 0.19, pan: -0.15 },
  ],
  "arrow-up": [
    { sound: "card-slide", at: 396, gain: 0.79, rate: 1.1 },
    { sound: "card-place", at: 171, gain: 0.2, rate: 1.1 },
  ],
  "arrow-down": [
    { sound: "card-slide", at: 396, gain: 0.73, rate: 0.92 },
    { sound: "card-place", at: 171, gain: 0.18, rate: 0.92 },
  ],
  "arrow-up-right": [
    { sound: "card-slide", at: 396, gain: 0.79, rate: 1.1, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.2, rate: 1.1, pan: -0.1 },
  ],
  "arrow-down-right": [
    { sound: "card-slide", at: 396, gain: 0.72, rate: 0.92, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.18, rate: 0.92, pan: -0.1 },
  ],
  "corner-down-left": [
    { sound: "card-slide", at: 396, gain: 0.73, rate: 0.92, pan: -0.4 },
    { sound: "card-place", at: 171, gain: 0.18, rate: 0.92, pan: 0.1 },
  ],
  undo: [
    { sound: "card-slide", at: 396, gain: 0.76, pan: -0.4 },
    { sound: "card-place", at: 171, gain: 0.19, pan: 0.1 },
  ],
  redo: [
    { sound: "card-slide", at: 396, gain: 0.76, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.19, pan: -0.1 },
  ],
  reply: [
    { sound: "card-slide", at: 396, gain: 0.76, pan: -0.4 },
    { sound: "card-place", at: 171, gain: 0.19, pan: 0.1 },
  ],
  "reply-all": [
    { sound: "card-slide", at: 396, gain: 0.63, pan: -0.5 },
    { sound: "card-slide", at: 456, gain: 0.5, rate: 1.06, pan: -0.2 },
    { sound: "card-place", at: 171, gain: 0.16 },
  ],
  forward: [
    { sound: "card-slide", at: 396, gain: 0.76, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.19, pan: -0.1 },
  ],
  "external-link": [
    { sound: "card-slide", at: 396, gain: 0.79, rate: 1.1, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.2, rate: 1.1, pan: -0.1 },
  ],
  share: [
    { sound: "card-place", at: 396, gain: 0.32 },
    { sound: "card-lay", at: 506, gain: 0.65, rate: 1.08, pan: 0.3 },
    { sound: "card-lay", at: 576, gain: 0.72, rate: 0.95, pan: 0.3 },
  ],
  split: [
    { sound: "card-slide", at: 396, gain: 0.57, rate: 1.06, pan: -0.4 },
    { sound: "card-slide", at: 456, gain: 0.61, pan: 0.4 },
  ],

  /* Chevrons */
  "chevron-left": [
    { sound: "card-slide", at: 396, gain: 0.83, rate: 1.18, pan: -0.4 },
    { sound: "card-place", at: 171, gain: 0.21, rate: 1.2 },
  ],
  "chevron-right": [
    { sound: "card-slide", at: 396, gain: 0.82, rate: 1.18, pan: 0.4 },
    { sound: "card-place", at: 171, gain: 0.21, rate: 1.2 },
  ],
  "chevron-up": [
    { sound: "card-slide", at: 396, gain: 0.85, rate: 1.28 },
    { sound: "card-place", at: 171, gain: 0.21, rate: 1.3 },
  ],
  "chevron-down": [
    { sound: "card-slide", at: 396, gain: 0.79, rate: 1.1 },
    { sound: "card-place", at: 171, gain: 0.2, rate: 1.1 },
  ],
  "chevrons-left": [
    { sound: "card-slide", at: 396, gain: 0.7, rate: 1.2, pan: -0.2 },
    { sound: "card-slide", at: 516, gain: 0.82, rate: 1.15, pan: -0.5 },
  ],
  "chevrons-right": [
    { sound: "card-slide", at: 396, gain: 0.69, rate: 1.2, pan: 0.2 },
    { sound: "card-slide", at: 516, gain: 0.81, rate: 1.15, pan: 0.5 },
  ],

  /* Pulled apart */
  "arrow-left-right": [
    { sound: "card-slide", at: 396, gain: 0.59, pan: -0.5 },
    { sound: "card-slide", at: 456, gain: 0.59, rate: 1.06, pan: 0.5 },
  ],
  "arrow-up-down": [
    { sound: "card-slide", at: 396, gain: 0.58, rate: 1.1 },
    { sound: "card-slide", at: 456, gain: 0.58, rate: 0.94 },
  ],
  "chevrons-up-down": [
    { sound: "card-slide", at: 396, gain: 0.73, rate: 1.25 },
    { sound: "card-slide", at: 401, gain: 0.46, rate: 1.05 },
  ],
  "move-horizontal": [
    { sound: "card-slide", at: 396, gain: 0.64, pan: -0.45 },
    { sound: "card-slide", at: 406, gain: 0.45, rate: 1.08, pan: 0.45 },
  ],
  expand: [
    { sound: "card-slide", at: 396, gain: 0.64, pan: -0.45 },
    { sound: "card-slide", at: 406, gain: 0.45, rate: 1.08, pan: 0.45 },
  ],
  maximize: [
    { sound: "card-slide", at: 396, gain: 0.54, rate: 1.1, pan: -0.4 },
    { sound: "card-slide", at: 436, gain: 0.61, rate: 1.04, pan: 0.4 },
  ],
  minimize: [
    { sound: "card-slide", at: 396, gain: 0.5, rate: 0.96, pan: -0.3 },
    { sound: "card-slide", at: 436, gain: 0.57, rate: 0.9, pan: 0.3 },
  ],
  code: [
    { sound: "keyboard-key", at: 330, gain: 0.58, pan: -0.3 },
    { sound: "keyboard-key", at: 396, gain: 0.35, rate: 1.08, pan: 0.3 },
    { sound: "keyboard-key", at: 530, gain: 0.26 },
  ],
  braces: [
    { sound: "keyboard-key", at: 396, gain: 0.54, pan: -0.3 },
    { sound: "keyboard-key", at: 406, gain: 0.32, rate: 1.1, pan: 0.3 },
    { sound: "keyboard-key", at: 594, gain: 0.16 },
  ],
  shuffle: [
    { sound: "card-slide", at: 396, gain: 0.57, pan: -0.4 },
    { sound: "card-slide", at: 466, gain: 0.67, rate: 1.08, pan: 0.4 },
  ],
  repeat: [
    { sound: "card-slide", at: 396, gain: 0.54, pan: 0.4 },
    { sound: "card-slide", at: 456, gain: 0.63, rate: 1.08, pan: -0.4 },
  ],

  /* Round and round */
  "refresh-cw": [
    { sound: "ratchet", at: 326, gain: 0.39, pan: 0.3 },
    { sound: "ratchet", at: 390, gain: 0.49, rate: 1.04 },
    { sound: "ratchet", at: 454, gain: 0.55, rate: 0.98, pan: -0.3 },
    { sound: "ratchet", at: 542, gain: 0.65, rate: 0.9 },
  ],
  "rotate-cw": [
    { sound: "ratchet", at: 326, gain: 0.39, pan: 0.3 },
    { sound: "ratchet", at: 390, gain: 0.49, rate: 1.04 },
    { sound: "ratchet", at: 454, gain: 0.55, rate: 0.98, pan: -0.3 },
    { sound: "ratchet", at: 542, gain: 0.65, rate: 0.9 },
  ],
  "rotate-ccw": [
    { sound: "ratchet", at: 326, gain: 0.39, rate: 0.94, pan: -0.3 },
    { sound: "ratchet", at: 390, gain: 0.48, rate: 0.98 },
    { sound: "ratchet", at: 454, gain: 0.55, rate: 0.92, pan: 0.3 },
    { sound: "ratchet", at: 542, gain: 0.64, rate: 0.85 },
  ],
  history: [
    { sound: "clock-tick", at: 326, gain: 0.28, rate: 0.9, pan: -0.3 },
    { sound: "clock-tick", at: 390, gain: 0.38 },
    { sound: "clock-tick", at: 454, gain: 0.38, rate: 0.9, pan: 0.3 },
    { sound: "clock-tick", at: 542, gain: 0.47, rate: 0.8 },
  ],
  loader: [
    { sound: "ratchet", at: 290, gain: 0.42, rate: 1.1 },
    { sound: "ratchet", at: 346, gain: 0.48, rate: 1.1 },
    { sound: "ratchet", at: 403, gain: 0.55, rate: 1.1 },
    { sound: "ratchet", at: 482, gain: 0.69 },
  ],
  "circle-dashed": [
    { sound: "ratchet", at: 308, gain: 0.43, rate: 1.15 },
    { sound: "ratchet", at: 368, gain: 0.5, rate: 1.15 },
    { sound: "ratchet", at: 428, gain: 0.57, rate: 1.15 },
    { sound: "ratchet", at: 512, gain: 0.72, rate: 1.05 },
  ],
  command: [
    { sound: "keyboard-key", at: 308, gain: 0.25 },
    { sound: "keyboard-key", at: 368, gain: 0.28, rate: 1.08 },
    { sound: "keyboard-key", at: 428, gain: 0.31, rate: 1.05 },
    { sound: "keyboard-key", at: 512, gain: 0.61 },
  ],
  percent: [
    { sound: "lever", at: 308, gain: 0.36, rate: 1.1 },
    { sound: "lever", at: 368, gain: 0.36, rate: 1.15 },
    { sound: "lever", at: 428, gain: 0.44, rate: 1.1 },
    { sound: "lever", at: 512, gain: 0.89, rate: 1.05 },
  ],
  "at-sign": [
    { sound: "ratchet", at: 326, gain: 0.31 },
    { sound: "ratchet", at: 390, gain: 0.37 },
    { sound: "ratchet", at: 454, gain: 0.43 },
    { sound: "keyboard-key", at: 542, gain: 0.61 },
  ],

  /* Trays */
  download: [
    { sound: "card-slide", at: 396, gain: 0.61, rate: 0.92 },
    { sound: "wood-knock", at: 488, gain: 0.49 },
  ],
  upload: [
    { sound: "card-slide", at: 396, gain: 0.79, rate: 1.1 },
    { sound: "wood-knock", at: 218, gain: 0.39 },
  ],
  "file-up": [
    { sound: "paper-flick", at: 396, gain: 0.8 },
    { sound: "card-lay", at: 594, gain: 0.32 },
  ],
  inbox: [
    { sound: "card-lay", at: 218, gain: 0.19 },
    { sound: "drawer-wood", at: 436, gain: 0.47 },
  ],
  archive: [
    { sound: "book-cover", at: 324, gain: 0.27, rate: 1.2 },
    { sound: "book-down", at: 630, gain: 0.55 },
    { sound: "book-down", at: 846, gain: 0.19 },
  ],

  /* Doors */
  "log-in": [
    { sound: "card-slide", at: 396, gain: 0.76, pan: 0.4 },
    { sound: "wood-knock", at: 596, gain: 0.45 },
  ],
  "log-out": [
    { sound: "card-slide", at: 396, gain: 0.74, pan: 0.5 },
    { sound: "wood-knock", at: 496, gain: 0.33 },
  ],
  "door-open": [
    { sound: "door-shut", at: 420, gain: 0.29 },
    { sound: "door-handle", at: 600, gain: 0.38 },
  ],

  /* Signs */
  plus: [
    { sound: "button-press", at: 334, gain: 0.43, rate: 1.2 },
    { sound: "button-press", at: 517, gain: 1.2 },
  ],
  minus: [
    { sound: "button-press", at: 334, gain: 1.1, rate: 0.85 },
    { sound: "button-press", at: 144, gain: 0.32 },
  ],
  x: [
    { sound: "button-press", at: 334, gain: 0.4, rate: 1.2 },
    { sound: "button-press", at: 517, gain: 1.2, rate: 0.95 },
  ],
  "circle-plus": [
    { sound: "button-press", at: 396, gain: 0.41, rate: 1.2 },
    { sound: "button-press", at: 612, gain: 1.2 },
  ],
  "circle-x": [
    { sound: "button-press", at: 396, gain: 0.41, rate: 1.2 },
    { sound: "button-press", at: 612, gain: 1.2, rate: 0.95 },
  ],
  "circle-dot": [
    { sound: "button-press", at: 396, gain: 1.2 },
    { sound: "button-press", at: 594, gain: 0.43, rate: 1.15 },
  ],
  "folder-plus": [
    { sound: "drawer-wood", at: 396, gain: 0.47 },
    { sound: "button-press", at: 612, gain: 0.78 },
  ],
  "calendar-plus": [
    { sound: "card-lay", at: 576, gain: 0.5 },
    { sound: "button-press", at: 612, gain: 1.0 },
  ],
  "calendar-x": [
    { sound: "card-lay", at: 576, gain: 0.5 },
    { sound: "button-press", at: 612, gain: 1.0, rate: 0.95 },
  ],
  "user-plus": [
    { sound: "step-heel", at: 396, gain: 0.58 },
    { sound: "button-press", at: 612, gain: 1.2 },
  ],
  "user-minus": [
    { sound: "step-heel", at: 396, gain: 0.49 },
    { sound: "button-press", at: 406, gain: 0.57, rate: 0.85 },
  ],
  "zoom-in": [
    { sound: "clock-tick", at: 320, gain: 0.26 },
    { sound: "clock-tick", at: 396, gain: 0.51 },
    { sound: "window-tap", at: 396, gain: 0.2 },
  ],
  "zoom-out": [
    { sound: "clock-tick", at: 320, gain: 0.23, rate: 0.9 },
    { sound: "clock-tick", at: 396, gain: 0.47, rate: 0.88 },
    { sound: "window-tap", at: 396, gain: 0.19, rate: 0.9 },
  ],
  variable: [
    { sound: "keyboard-key", at: 396, gain: 0.3 },
    { sound: "typewriter-key", at: 612, gain: 0.75 },
  ],

  /* Player */
  play: [
    { sound: "lever", at: 171, gain: 0.29, rate: 1.2 },
    { sound: "lever", at: 396, gain: 0.82 },
    { sound: "wood-knock", at: 396, gain: 0.25 },
  ],
  pause: [
    { sound: "lever", at: 396, gain: 0.63 },
    { sound: "lever", at: 466, gain: 0.78, rate: 0.95 },
  ],
  "skip-back": [
    { sound: "lever", at: 396, gain: 0.56, pan: -0.3 },
    { sound: "lever", at: 436, gain: 0.7, rate: 0.95, pan: -0.4 },
  ],
  "skip-forward": [
    { sound: "lever", at: 396, gain: 0.57, pan: 0.3 },
    { sound: "lever", at: 436, gain: 0.72, rate: 0.95, pan: 0.4 },
  ],

  /* Bells */
  bell: [
    { sound: "bell-large", at: 330, gain: 0.38, pan: -0.3 },
    { sound: "bell-large", at: 530, gain: 0.17, pan: 0.3 },
    { sound: "bell-large", at: 710, gain: 0.068, pan: -0.1 },
  ],
  "bell-ring": [
    { sound: "bell-large", at: 330, gain: 0.37, rate: 1.1, pan: -0.3 },
    { sound: "bell-large", at: 530, gain: 0.26, rate: 1.1, pan: 0.3 },
    { sound: "bell-large", at: 710, gain: 0.17, rate: 1.1, pan: -0.3 },
    { sound: "bell-large", at: 870, gain: 0.074, rate: 1.1 },
  ],
  "bell-off": [
    { sound: "pencil-long", at: 300, gain: 0.27 },
    { sound: "bell-large", at: 450, gain: 0.35, hold: 140 },
    { sound: "wood-knock", at: 650, gain: 0.18 },
  ],
  "service-bell": [
    { sound: "soft-ding", at: 396, gain: 0.36 },
    { sound: "metal-click", at: 396, gain: 0.11 },
  ],

  /* Warnings */
  "triangle-alert": [
    { sound: "door-knock", at: 330, gain: 0.43, pan: -0.2 },
    { sound: "door-knock", at: 530, gain: 0.3, pan: 0.2 },
  ],
  error: [
    { sound: "door-knock", at: 330, gain: 0.46, rate: 1.08, pan: -0.2 },
    { sound: "door-knock", at: 530, gain: 0.32, rate: 1.08, pan: 0.2 },
  ],
  "circle-help": [
    { sound: "door-knock", at: 330, gain: 0.31 },
    { sound: "wood-knock", at: 387, gain: 0.18, rate: 1.2 },
    { sound: "door-knock", at: 530, gain: 0.22, rate: 1.05 },
    { sound: "wood-knock", at: 576, gain: 0.44 },
  ],
  info: [
    { sound: "wood-knock", at: 387, gain: 0.25, rate: 1.2 },
    { sound: "wood-knock", at: 576, gain: 0.49 },
    { sound: "wood-knock", at: 792, gain: 0.15 },
  ],
  "cloud-alert": [
    { sound: "door-knock", at: 330, gain: 0.41, rate: 0.92, pan: -0.2 },
    { sound: "wood-knock", at: 387, gain: 0.17 },
    { sound: "door-knock", at: 530, gain: 0.29, rate: 0.92, pan: 0.2 },
    { sound: "wood-knock", at: 576, gain: 0.21 },
  ],

  /* Hearts */
  heart: [
    { sound: "heart-lub", at: 342, gain: 0.48 },
    { sound: "heart-dub", at: 703, gain: 0.31 },
  ],
  "heart-pulse": [
    { sound: "pencil-long", at: 250, gain: 0.17 },
    { sound: "heart-lub", at: 342, gain: 0.47 },
    { sound: "heart-dub", at: 703, gain: 0.31 },
  ],
  activity: [
    { sound: "heart-lub", at: 500, gain: 0.48 },
    { sound: "heart-dub", at: 714, gain: 0.27 },
  ],
  stethoscope: [
    { sound: "heart-lub", at: 342, gain: 0.48 },
    { sound: "heart-dub", at: 703, gain: 0.31 },
    { sound: "metal-click", at: 530, gain: 0.12 },
  ],
  brain: [
    { sound: "wood-knock", at: 396, gain: 0.4, rate: 1.3 },
    { sound: "clave", at: 396, gain: 0.23 },
    { sound: "clave", at: 594, gain: 0.13, rate: 1.12 },
  ],
  hospital: [
    { sound: "heart-lub", at: 243, gain: 0.48 },
    { sound: "heart-dub", at: 396, gain: 0.29 },
  ],
  "first-aid-kit": [
    { sound: "metal-latch", at: 576, gain: 0.56 },
    { sound: "book-cover", at: 576, gain: 0.28 },
    { sound: "metal-latch", at: 387, gain: 0.14, rate: 1.2 },
  ],

  /* Stars */
  star: [
    { sound: "glass-tap", at: 342, gain: 0.43 },
    { sound: "glass-tap", at: 703, gain: 0.24 },
  ],
  sparkles: [
    { sound: "glass-tap", at: 342, gain: 0.49, rate: 1.1 },
    { sound: "glass-tap", at: 496, gain: 0.29, rate: 1.3 },
    { sound: "glass-tap", at: 703, gain: 0.24, rate: 1.1 },
  ],

  /* Locks */
  lock: [
    { sound: "metal-latch", at: 330, gain: 0.57, pan: -0.2 },
    { sound: "wood-knock", at: 330, gain: 0.26, rate: 1.3 },
    { sound: "metal-click", at: 530, gain: 0.23, pan: 0.2 },
  ],
  unlock: [
    { sound: "metal-click", at: 130, gain: 0.24 },
    { sound: "metal-latch", at: 330, gain: 0.68, rate: 1.1, pan: -0.2 },
    { sound: "metal-click", at: 530, gain: 0.34, pan: 0.2 },
  ],
  key: [
    { sound: "key-in", at: 130, gain: 0.17, pan: -0.2 },
    { sound: "key-turn", at: 330, gain: 0.39 },
    { sound: "key-in", at: 530, gain: 0.23, pan: 0.2 },
  ],
  fingerprint: [
    { sound: "window-tap", at: 342, gain: 0.46 },
    { sound: "metal-latch", at: 396, gain: 0.53 },
  ],

  /* Bin */
  trash: [
    { sound: "paper-crumple", at: 324, gain: 0.25, pan: 0.25 },
    { sound: "lid-open", at: 630, gain: 0.56 },
    { sound: "lid-shut", at: 846, gain: 0.2 },
  ],

  /* Lines and rows */
  menu: [
    { sound: "card-place", at: 396, gain: 0.55 },
    { sound: "card-lay", at: 456, gain: 0.78 },
  ],
  list: [
    { sound: "card-lay", at: 396, gain: 0.6, rate: 1.08 },
    { sound: "card-lay", at: 456, gain: 0.6 },
    { sound: "card-lay", at: 516, gain: 0.66, rate: 0.94 },
  ],
  "list-ordered": [
    { sound: "card-lay", at: 396, gain: 0.65, rate: 1.05 },
    { sound: "card-lay", at: 466, gain: 0.72, rate: 0.95 },
  ],
  "align-left": [
    { sound: "card-lay", at: 396, gain: 0.77, pan: -0.3 },
    { sound: "card-place", at: 456, gain: 0.54 },
    { sound: "card-place", at: 496, gain: 0.39 },
  ],
  "align-center": [
    { sound: "card-lay", at: 396, gain: 0.77 },
    { sound: "card-place", at: 456, gain: 0.54 },
    { sound: "card-place", at: 496, gain: 0.38 },
  ],
  "align-right": [
    { sound: "card-lay", at: 396, gain: 0.77, pan: 0.3 },
    { sound: "card-place", at: 456, gain: 0.54 },
    { sound: "card-place", at: 496, gain: 0.38 },
  ],
  rows: [
    { sound: "card-lay", at: 396, gain: 0.86 },
    { sound: "card-lay", at: 594, gain: 0.26 },
  ],
  columns: [
    { sound: "card-lay", at: 396, gain: 0.89, rate: 1.08 },
    { sound: "card-lay", at: 594, gain: 0.27, rate: 1.08 },
  ],
  table: [
    { sound: "card-lay", at: 396, gain: 0.77 },
    { sound: "card-lay", at: 476, gain: 0.54, rate: 1.08 },
  ],
  grid: [
    { sound: "card-lay", at: 396, gain: 0.64, pan: -0.3 },
    { sound: "card-lay", at: 456, gain: 0.64, rate: 1.05, pan: 0.3 },
    { sound: "card-lay", at: 516, gain: 0.64, pan: -0.3 },
    { sound: "card-lay", at: 626, gain: 0.8, rate: 0.95, pan: 0.3 },
  ],
  layout: [
    { sound: "card-lay", at: 396, gain: 0.54 },
    { sound: "card-lay", at: 446, gain: 0.54, rate: 1.06, pan: -0.3 },
    { sound: "card-lay", at: 496, gain: 0.67, rate: 0.95, pan: 0.3 },
  ],
  kanban: [
    { sound: "card-lay", at: 396, gain: 0.71, pan: -0.3 },
    { sound: "card-lay", at: 456, gain: 0.6, rate: 1.06 },
    { sound: "card-lay", at: 516, gain: 0.5, rate: 0.96, pan: 0.3 },
  ],
  dashboard: [
    { sound: "card-lay", at: 396, gain: 0.86 },
    { sound: "card-place", at: 594, gain: 0.34 },
  ],
  "panel-left": [{ sound: "drawer-wood", at: 396, gain: 0.49, rate: 1.15, pan: -0.4 }],
  "panel-right": [{ sound: "drawer-wood", at: 396, gain: 0.47, rate: 1.15, pan: 0.4 }],
  sliders: [
    { sound: "lever", at: 396, gain: 0.65, rate: 1.15, pan: -0.3 },
    { sound: "lever", at: 456, gain: 0.81, rate: 1.05, pan: 0.3 },
  ],
  filter: [
    { sound: "card-lay", at: 396, gain: 0.68, rate: 0.94 },
    { sound: "card-lay", at: 456, gain: 0.61 },
    { sound: "card-lay", at: 507, gain: 0.53, rate: 1.08 },
  ],
  "grip-vertical": [
    { sound: "card-place", at: 171, gain: 0.34 },
    { sound: "card-lay", at: 396, gain: 0.86 },
  ],
  more: [
    { sound: "wood-knock", at: 350, gain: 0.4, rate: 1.2, pan: -0.3 },
    { sound: "wood-knock", at: 440, gain: 0.4, rate: 1.2 },
    { sound: "wood-knock", at: 580, gain: 0.5, rate: 1.2, pan: 0.3 },
  ],
  hash: [
    { sound: "card-lay", at: 396, gain: 0.61, pan: -0.3 },
    { sound: "card-lay", at: 446, gain: 0.68, pan: 0.3 },
  ],
  square: [
    { sound: "card-lay", at: 396, gain: 0.86 },
    { sound: "card-lay", at: 594, gain: 0.3 },
  ],
  "app-window": [
    { sound: "card-place", at: 324, gain: 0.51 },
    { sound: "card-lay", at: 630, gain: 0.86 },
  ],

  /* Text keys */
  bold: [{ sound: "typewriter-key", at: 243, gain: 0.76 }],
  italic: [{ sound: "typewriter-key", at: 396, gain: 0.77 }],
  underline: [
    { sound: "typewriter-key", at: 387, gain: 0.67 },
    { sound: "pencil-long", at: 330, gain: 0.29 },
    { sound: "card-place", at: 576, gain: 0.33 },
  ],
  strikethrough: [
    { sound: "pencil-long", at: 280, gain: 0.48 },
    { sound: "typewriter-key", at: 486, gain: 0.42 },
  ],
  type: [{ sound: "typewriter-key", at: 396, gain: 0.77 }],
  quote: [
    { sound: "typewriter-key", at: 387, gain: 0.6 },
    { sound: "typewriter-key", at: 467, gain: 0.67, rate: 1.06 },
    { sound: "card-place", at: 576, gain: 0.27 },
    { sound: "card-place", at: 656, gain: 0.27, rate: 1.06 },
  ],
  terminal: [
    { sound: "keyboard-key", at: 396, gain: 0.53 },
    { sound: "keyboard-key", at: 442, gain: 0.37, rate: 1.1 },
  ],

  /* Code */
  "git-branch": [
    { sound: "chip-lay", at: 396, gain: 0.73 },
    { sound: "chip-lay", at: 546, gain: 0.91, rate: 0.92 },
  ],
  "git-commit": [
    { sound: "chip-lay", at: 171, gain: 0.27 },
    { sound: "chip-lay", at: 396, gain: 0.89 },
  ],
  "git-merge": [
    { sound: "chip-lay", at: 396, gain: 0.73 },
    { sound: "chip-lay", at: 546, gain: 0.91, rate: 0.92 },
  ],
  "git-pull-request": [
    { sound: "chip-lay", at: 396, gain: 0.64 },
    { sound: "chip-lay", at: 476, gain: 0.8, rate: 0.92 },
  ],
  webhook: [
    { sound: "chip-lay", at: 330, gain: 0.73 },
    { sound: "chip-lay", at: 530, gain: 0.91, rate: 0.92 },
  ],
  component: [
    { sound: "chip-lay", at: 396, gain: 0.57 },
    { sound: "chips-touch", at: 612, gain: 1.1 },
  ],

  /* Files and paper */
  file: [
    { sound: "paper-flick", at: 378, gain: 0.81 },
    { sound: "card-place", at: 486, gain: 0.41 },
  ],
  "file-text": [
    { sound: "paper-flick", at: 378, gain: 0.31 },
    { sound: "pencil-long", at: 320, gain: 0.37, pan: -0.2 },
    { sound: "pencil-long", at: 430, gain: 0.42, pan: 0.2 },
  ],
  "file-code": [
    { sound: "paper-flick", at: 378, gain: 0.44 },
    { sound: "keyboard-key", at: 396, gain: 0.52 },
  ],
  copy: [
    { sound: "page-turn", at: 396, gain: 0.95 },
    { sound: "card-lay", at: 594, gain: 0.38 },
  ],
  clipboard: [
    { sound: "page-turn", at: 387, gain: 0.45 },
    { sound: "clip-snap", at: 576, gain: 0.9 },
    { sound: "clip-snap", at: 699, gain: 0.27 },
  ],
  receipt: [
    { sound: "paper-rip", at: 402, gain: 0.41 },
    { sound: "paper-rip", at: 502, gain: 0.29, rate: 1.1 },
  ],
  certificate: [
    { sound: "stapler", at: 630, gain: 0.45 },
    { sound: "book-down", at: 630, gain: 0.36 },
    { sound: "card-place", at: 324, gain: 0.18 },
  ],
  ticket: [
    { sound: "paper-rip", at: 330, gain: 0.41 },
    { sound: "paper-flick", at: 396, gain: 0.16 },
    { sound: "paper-flick", at: 530, gain: 0.2 },
  ],
  "book-open": [{ sound: "page-turn", at: 396, gain: 0.95 }],
  library: [
    { sound: "book-down", at: 330, gain: 0.54, pan: -0.3 },
    { sound: "book-cover", at: 530, gain: 0.38, pan: 0.3 },
  ],
  map: [
    { sound: "paper-flick", at: 171, gain: 0.38 },
    { sound: "page-turn", at: 396, gain: 0.95 },
  ],
  "swatch-book": [
    { sound: "cards-riffle", at: 252, gain: 0.54, rate: 1.35 },
    { sound: "card-lay", at: 530, gain: 0.22 },
  ],
  bookmark: [
    { sound: "paper-flick", at: 387, gain: 0.33 },
    { sound: "book-down", at: 576, gain: 0.55 },
    { sound: "book-down", at: 792, gain: 0.16 },
  ],
  "id-card": [
    { sound: "card-lay", at: 330, gain: 0.82, rate: 0.9 },
    { sound: "card-lay", at: 530, gain: 0.41, rate: 0.95 },
  ],

  /* Folders and drawers */
  folder: [
    { sound: "page-turn", at: 396, gain: 0.62, rate: 0.9 },
    { sound: "book-cover", at: 396, gain: 0.39 },
  ],
  "folder-open": [
    { sound: "page-turn", at: 396, gain: 0.77, rate: 0.9 },
    { sound: "book-cover", at: 478, gain: 0.43 },
  ],
  briefcase: [
    { sound: "belt-buckle", at: 387, gain: 0.14 },
    { sound: "book-cover", at: 576, gain: 0.47 },
    { sound: "belt-buckle", at: 576, gain: 0.24 },
  ],
  toolbox: [
    { sound: "metal-click", at: 387, gain: 0.12 },
    { sound: "weight-down", at: 576, gain: 0.29 },
    { sound: "metal-latch", at: 576, gain: 0.33 },
    { sound: "metal-click", at: 657, gain: 0.14 },
  ],

  /* Pens */
  pencil: [
    { sound: "pencil-short", at: 207, gain: 0.38, pan: -0.2 },
    { sound: "pencil-long", at: 342, gain: 0.47, pan: 0.2 },
    { sound: "pencil-long", at: 477, gain: 0.33, pan: -0.1 },
  ],
  "square-pen": [
    { sound: "pencil-short", at: 171, gain: 0.24 },
    { sound: "pencil-long", at: 396, gain: 0.47 },
  ],
  "paint-roller": [
    { sound: "marker-board", at: 330, gain: 0.97, pan: -0.2 },
    { sound: "marker-board", at: 530, gain: 0.68, rate: 0.95, pan: 0.2 },
    { sound: "marker-board", at: 710, gain: 0.39 },
  ],
  palette: [
    { sound: "marker-line", at: 330, gain: 0.43, pan: -0.2 },
    { sound: "marker-line", at: 530, gain: 0.26, rate: 1.08, pan: 0.2 },
  ],
  ruler: [
    { sound: "wood-knock", at: 330, gain: 0.48, rate: 1.1, pan: -0.2 },
    { sound: "wood-knock", at: 530, gain: 0.29, rate: 1.2, pan: 0.2 },
  ],

  /* Talk */
  message: [
    { sound: "laptop-key", at: 340, gain: 0.45 },
    { sound: "laptop-key", at: 440, gain: 0.45, rate: 1.06 },
    { sound: "laptop-key", at: 530, gain: 0.3 },
    { sound: "laptop-key", at: 580, gain: 0.5, rate: 0.96 },
  ],
  "message-text": [
    { sound: "laptop-key", at: 342, gain: 0.54 },
    { sound: "laptop-key", at: 462, gain: 0.48, rate: 1.06 },
    { sound: "laptop-key", at: 530, gain: 0.38, rate: 0.96 },
  ],
  mail: [
    { sound: "paper-flick", at: 387, gain: 0.31 },
    { sound: "book-cover", at: 576, gain: 0.51 },
    { sound: "card-place", at: 792, gain: 0.15 },
  ],
  send: [
    { sound: "paper-flick", at: 384, gain: 0.75 },
    { sound: "card-place", at: 384, gain: 0.3 },
    { sound: "card-lay", at: 576, gain: 0.45 },
  ],
  megaphone: [
    { sound: "hands-clap", at: 330, gain: 0.59 },
    { sound: "hands-clap", at: 466, gain: 0.41, rate: 1.06 },
    { sound: "hands-clap", at: 530, gain: 0.3 },
  ],
  phone: [
    { sound: "phone-bell", at: 150, gain: 0.17, pan: -0.25 },
    { sound: "phone-bell", at: 230, gain: 0.14, pan: 0.25 },
    { sound: "phone-bell", at: 310, gain: 0.14, pan: -0.25 },
    { sound: "phone-bell", at: 690, gain: 0.12, pan: 0.1 },
    { sound: "phone-bell", at: 770, gain: 0.1, pan: -0.1 },
  ],
  smartphone: [
    { sound: "phone-buzz", at: 150, gain: 0.18 },
    { sound: "phone-buzz", at: 230, gain: 0.15 },
    { sound: "phone-buzz", at: 310, gain: 0.17 },
    { sound: "phone-buzz", at: 690, gain: 0.13 },
    { sound: "phone-buzz", at: 770, gain: 0.092 },
  ],
  smile: [
    { sound: "person-giggle", at: 184, gain: 0.39 },
    { sound: "person-giggle", at: 304, gain: 0.19, rate: 1.05 },
    { sound: "person-giggle", at: 424, gain: 0.23, rate: 0.92 },
  ],

  /* People */
  user: [
    { sound: "step-heel", at: 330, gain: 0.49 },
    { sound: "step-heel", at: 396, gain: 0.43, rate: 1.06 },
    { sound: "step-heel", at: 530, gain: 0.24 },
  ],
  users: [
    { sound: "step-heel", at: 396, gain: 0.48, pan: -0.2 },
    { sound: "step-heel", at: 446, gain: 0.39, rate: 1.1, pan: 0.25 },
  ],
  hand: [
    { sound: "hands-clap", at: 330, gain: 0.59 },
    { sound: "hands-clap", at: 530, gain: 0.3, rate: 1.05 },
  ],
  "thumbs-up": [
    { sound: "knuckle-crack", at: 330, gain: 0.88, rate: 1.08 },
    { sound: "knuckle-crack", at: 530, gain: 0.44, rate: 1.15 },
  ],
  "thumbs-down": [
    { sound: "knuckle-crack", at: 330, gain: 0.81, rate: 0.85 },
    { sound: "knuckle-crack", at: 530, gain: 0.4, rate: 0.8 },
  ],
  runner: [
    { sound: "step-tile", at: 171, gain: 0.34, pan: -0.2 },
    { sound: "step-tile", at: 396, gain: 0.68, pan: 0.2 },
    { sound: "step-tile", at: 594, gain: 0.31, rate: 1.05, pan: 0.3 },
  ],
  accessibility: [
    { sound: "wheel-spin", at: 180, gain: 0.53 },
    { sound: "step-tile", at: 396, gain: 0.45 },
  ],
  bot: [
    { sound: "relay-click", at: 152, gain: 0.34 },
    { sound: "metal-click", at: 218, gain: 0.43 },
    { sound: "metal-click", at: 396, gain: 0.86 },
    { sound: "relay-click", at: 578, gain: 0.34 },
  ],

  /* Devices */
  monitor: [
    { sound: "window-tap", at: 243, gain: 0.62 },
    { sound: "power-switch", at: 243, gain: 0.25 },
  ],
  laptop: [
    { sound: "book-cover", at: 324, gain: 0.49, rate: 1.1 },
    { sound: "laptop-key", at: 630, gain: 0.39 },
    { sound: "laptop-key", at: 846, gain: 0.17 },
  ],
  tablet: [
    { sound: "window-tap", at: 330, gain: 0.64, rate: 1.05 },
    { sound: "window-tap", at: 530, gain: 0.35, rate: 1.1 },
  ],
  printer: [
    { sound: "printer-feed", at: 396, gain: 0.27 },
    { sound: "card-lay", at: 594, gain: 0.11 },
  ],
  cpu: [
    { sound: "relay-click", at: 396, gain: 0.36 },
    { sound: "relay-click", at: 612, gain: 0.72 },
  ],
  server: [
    { sound: "panel-switch", at: 396, gain: 0.44, pan: -0.25 },
    { sound: "panel-switch", at: 456, gain: 0.55, rate: 0.94, pan: 0.25 },
  ],
  database: [
    { sound: "weight-down", at: 243, gain: 0.35, rate: 1.1 },
    { sound: "panel-switch", at: 243, gain: 0.14 },
  ],
  "hard-drive": [
    { sound: "disk-spin", at: 243, gain: 0.75 },
    { sound: "relay-click", at: 396, gain: 0.66 },
  ],
  save: [
    { sound: "lever", at: 218, gain: 0.14 },
    { sound: "lever", at: 456, gain: 0.14 },
    { sound: "door-latch", at: 516, gain: 0.29 },
  ],
  "qr-code": [
    { sound: "card-lay", at: 396, gain: 0.58, pan: -0.3 },
    { sound: "card-lay", at: 456, gain: 0.66, rate: 1.05, pan: 0.3 },
    { sound: "card-lay", at: 516, gain: 0.66, rate: 1.1, pan: -0.3 },
    { sound: "card-lay", at: 626, gain: 0.83, rate: 0.95, pan: 0.3 },
  ],

  /* Switches and current */
  zap: [
    { sound: "lighter-spark", at: 171, gain: 0.36 },
    { sound: "gas-ignite", at: 396, gain: 0.71 },
  ],
  plug: [
    { sound: "power-switch", at: 396, gain: 0.67 },
    { sound: "wood-knock", at: 396, gain: 0.2 },
    { sound: "power-switch", at: 594, gain: 0.23, rate: 1.1 },
  ],
  "plug-sparkle": [
    { sound: "power-switch", at: 396, gain: 0.75 },
    { sound: "lighter-spark", at: 692, gain: 0.45 },
  ],
  lamp: [
    { sound: "metal-click", at: 330, gain: 0.2 },
    { sound: "lamp-switch", at: 396, gain: 0.57 },
    { sound: "metal-click", at: 530, gain: 0.17, rate: 1.1 },
    { sound: "lamp-switch", at: 594, gain: 0.23, rate: 1.1 },
  ],
  wifi: [
    { sound: "clock-tick", at: 387, gain: 0.44 },
    { sound: "clock-tick", at: 476, gain: 0.44 },
    { sound: "clock-tick", at: 606, gain: 0.55 },
  ],
  settings: [
    { sound: "ratchet", at: 253, gain: 0.37 },
    { sound: "ratchet", at: 303, gain: 0.44 },
    { sound: "ratchet", at: 353, gain: 0.5 },
    { sound: "ratchet", at: 421, gain: 0.62 },
  ],
  gauge: [
    { sound: "clock-tick", at: 130, gain: 0.21 },
    { sound: "clock-tick", at: 330, gain: 0.54 },
    { sound: "clock-tick", at: 530, gain: 0.38 },
    { sound: "clock-tick", at: 710, gain: 0.21 },
  ],

  /* Look and see */
  eye: [
    { sound: "window-tap", at: 396, gain: 0.72, rate: 1.1 },
    { sound: "pen-cap", at: 396, gain: 0.29 },
  ],
  "eye-off": [
    { sound: "pencil-long", at: 300, gain: 0.48 },
    { sound: "window-tap", at: 496, gain: 0.55 },
  ],
  search: [
    { sound: "window-tap", at: 320, gain: 0.32, rate: 1.1 },
    { sound: "window-tap", at: 450, gain: 0.64 },
  ],
  locate: [
    { sound: "clock-tick", at: 326, gain: 0.31 },
    { sound: "clock-tick", at: 390, gain: 0.37 },
    { sound: "clock-tick", at: 454, gain: 0.43 },
    { sound: "window-tap", at: 612, gain: 0.62 },
  ],
  target: [
    { sound: "dart-hit", at: 396, gain: 0.23, rate: 1.15 },
    { sound: "dart-hit", at: 446, gain: 0.57 },
    { sound: "dart-hit", at: 496, gain: 0.17, rate: 1.2 },
  ],
  image: [
    { sound: "wood-knock", at: 330, gain: 0.48, pan: -0.2 },
    { sound: "wheels-roll", at: 420, gain: 0.19, rate: 1.3 },
    { sound: "wood-knock", at: 530, gain: 0.29, rate: 1.1, pan: 0.2 },
  ],
  camera: [
    { sound: "shutter-open", at: 396, gain: 0.64 },
    { sound: "shutter-close", at: 594, gain: 0.48 },
  ],
  video: [
    { sound: "ratchet", at: 171, gain: 0.24 },
    { sound: "shutter-close", at: 396, gain: 0.48 },
    { sound: "ratchet", at: 594, gain: 0.19 },
  ],
  sunglasses: [
    { sound: "pen-cap", at: 387, gain: 0.56 },
    { sound: "clip-snap", at: 576, gain: 0.9 },
    { sound: "clip-snap", at: 792, gain: 0.28 },
  ],

  /* Sound and music */
  volume: [
    { sound: "bongo", at: 396, gain: 0.23, rate: 0.9 },
    { sound: "bongo", at: 456, gain: 0.31 },
    { sound: "bongo", at: 526, gain: 0.39, rate: 1.1 },
  ],
  "volume-off": [
    { sound: "bongo", at: 396, gain: 0.26, hold: 90 },
    { sound: "heavy-switch", at: 612, gain: 0.41 },
  ],
  mic: [
    { sound: "bongo", at: 576, gain: 0.41, rate: 1.3 },
    { sound: "bongo", at: 792, gain: 0.12, rate: 1.35 },
    { sound: "metal-click", at: 387, gain: 0.1 },
  ],
  music: [
    { sound: "piano-note", at: 576, gain: 0.2 },
    { sound: "piano-note", at: 626, gain: 0.18, rate: 1.26 },
  ],
  headphones: [
    { sound: "rim-click", at: 342, gain: 0.33 },
    { sound: "tom-drum", at: 342, gain: 0.23 },
    { sound: "rim-click", at: 703, gain: 0.2 },
    { sound: "tom-drum", at: 703, gain: 0.16 },
  ],
  vinyl: [
    { sound: "record-scratch", at: 326, gain: 0.48 },
    { sound: "record-scratch", at: 454, gain: 0.34, rate: 0.9 },
    { sound: "rim-click", at: 612, gain: 0.29 },
  ],
  drum: [
    { sound: "snare-drum", at: 342, gain: 0.44 },
    { sound: "tom-drum", at: 342, gain: 0.22 },
    { sound: "snare-drum", at: 703, gain: 0.24 },
    { sound: "tom-drum", at: 703, gain: 0.15 },
  ],
  guitar: [
    { sound: "string-pluck", at: 184, gain: 0.19 },
    { sound: "string-pluck", at: 194, gain: 0.15, rate: 1.26 },
    { sound: "string-pluck", at: 204, gain: 0.15, rate: 1.5 },
    { sound: "string-pluck", at: 304, gain: 0.074, rate: 1.26 },
    { sound: "string-pluck", at: 424, gain: 0.065 },
  ],
  piano: [
    { sound: "piano-note", at: 396, gain: 0.2 },
    { sound: "piano-note", at: 471, gain: 0.12, rate: 1.5 },
    { sound: "piano-note", at: 546, gain: 0.2, rate: 1.26 },
  ],

  /* Weather */
  cloud: [
    { sound: "cloth-rustle", at: 330, gain: 0.35, rate: 0.95 },
    { sound: "cloth-rustle", at: 380, gain: 0.5, rate: 0.9, pan: -0.3 },
    { sound: "cloth-rustle", at: 580, gain: 0.3, pan: 0.3 },
  ],
  "cloud-rain": [
    { sound: "rain-roof", at: 432, gain: 0.35, pan: -0.2 },
    { sound: "water-drop", at: 432, gain: 0.24, rate: 0.9, pan: 0.3 },
    { sound: "water-drop", at: 648, gain: 0.28, rate: 1.1, pan: -0.3 },
  ],
  "cloud-sun": [
    { sound: "bird-chirp", at: 330, gain: 0.22, pan: 0.3 },
    { sound: "bird-chirp", at: 396, gain: 0.28, rate: 1.08 },
    { sound: "bird-chirp", at: 530, gain: 0.17, rate: 1.12, pan: 0.3 },
  ],
  sun: [
    { sound: "bird-chirp", at: 326, gain: 0.32, rate: 0.95 },
    { sound: "bird-chirp", at: 454, gain: 0.22, rate: 1.08 },
    { sound: "bird-chirp", at: 612, gain: 0.25 },
    { sound: "bird-chirp", at: 774, gain: 0.13, rate: 1.05 },
  ],
  moon: [
    { sound: "owl-hoot", at: 330, gain: 0.27 },
    { sound: "owl-hoot", at: 530, gain: 0.14, rate: 0.94 },
    { sound: "glass-tap", at: 692, gain: 0.095, rate: 1.3 },
    { sound: "glass-tap", at: 854, gain: 0.054, rate: 1.4 },
  ],
  snowflake: [
    { sound: "snow-step", at: 390, gain: 0.38 },
    { sound: "ice-cubes", at: 612, gain: 0.49 },
  ],
  droplet: [
    { sound: "water-drop", at: 576, gain: 0.52, rate: 0.8 },
    { sound: "water-drop", at: 387, gain: 0.13, rate: 1.1 },
    { sound: "water-drop", at: 792, gain: 0.15, rate: 0.9 },
  ],
  umbrella: [
    { sound: "flag-flap", at: 396, gain: 0.54 },
    { sound: "flag-flap", at: 594, gain: 0.32, rate: 1.15 },
    { sound: "clip-snap", at: 396, gain: 0.16 },
  ],
  leaf: [
    { sound: "leaves-rustle", at: 330, gain: 0.38, rate: 1.05, pan: -0.3 },
    { sound: "leaves-rustle", at: 530, gain: 0.23, rate: 1.15, pan: 0.3 },
  ],
  tree: [
    { sound: "leaves-rustle", at: 330, gain: 0.38, pan: -0.3 },
    { sound: "leaves-rustle", at: 530, gain: 0.26, rate: 1.08, pan: 0.3 },
  ],
  flower: [
    { sound: "leaves-rustle", at: 390, gain: 0.3, rate: 1.3 },
    { sound: "leaves-rustle", at: 612, gain: 0.4, rate: 1.2 },
  ],

  /* Money and shops */
  "dollar-sign": [
    { sound: "coin", at: 190, gain: 0.27 },
    { sound: "coin", at: 276, gain: 0.23, rate: 1.1 },
    { sound: "coin", at: 561, gain: 0.23, rate: 1.1 },
    { sound: "coin", at: 608, gain: 0.76 },
    { sound: "coin", at: 836, gain: 0.31, rate: 1.05 },
  ],
  coins: [
    { sound: "coin", at: 190, gain: 0.19 },
    { sound: "coin", at: 276, gain: 0.22, rate: 1.1 },
    { sound: "coin", at: 561, gain: 0.19, rate: 1.1 },
    { sound: "coins-handful", at: 608, gain: 0.62 },
    { sound: "coins-settle", at: 722, gain: 0.44 },
  ],
  banknote: [
    { sound: "paper-flick", at: 330, gain: 0.81, pan: -0.2 },
    { sound: "paper-flick", at: 530, gain: 0.53, rate: 1.08, pan: 0.2 },
  ],
  wallet: [
    { sound: "leather-strap", at: 387, gain: 0.63 },
    { sound: "coins-settle", at: 576, gain: 0.9 },
  ],
  "credit-card": [
    { sound: "card-slide", at: 396, gain: 0.72, rate: 1.1, pan: 0.4 },
    { sound: "lever", at: 396, gain: 0.29 },
  ],
  "shopping-bag": [
    { sound: "bag-crinkle", at: 330, gain: 0.88, pan: -0.2 },
    { sound: "bag-crinkle", at: 530, gain: 0.57, rate: 1.08, pan: 0.2 },
  ],
  "shopping-cart": [
    { sound: "wheels-roll", at: 396, gain: 0.33 },
    { sound: "metal-click", at: 441, gain: 0.13, rate: 1.3 },
  ],
  handbag: [
    { sound: "leather-strap", at: 330, gain: 0.75, pan: -0.2 },
    { sound: "belt-buckle", at: 330, gain: 0.3 },
    { sound: "leather-strap", at: 530, gain: 0.49, rate: 1.08, pan: 0.2 },
  ],
  store: [{ sound: "register-open", at: 396, gain: 0.54 }],
  tag: [
    { sound: "card-lay", at: 330, gain: 0.88, rate: 1.1, pan: -0.2 },
    { sound: "card-place", at: 530, gain: 0.62, pan: 0.2 },
  ],
  package: [
    { sound: "book-pile", at: 576, gain: 0.56 },
    { sound: "book-pile", at: 792, gain: 0.17 },
    { sound: "card-lay", at: 387, gain: 0.14 },
  ],
  box: [
    { sound: "book-pile", at: 576, gain: 0.58, rate: 0.95 },
    { sound: "book-pile", at: 792, gain: 0.17 },
    { sound: "card-lay", at: 387, gain: 0.14 },
  ],
  gift: [
    { sound: "paper-crumple", at: 324, gain: 0.26, rate: 1.1 },
    { sound: "book-cover", at: 630, gain: 0.51 },
    { sound: "book-cover", at: 846, gain: 0.15 },
  ],

  /* Charts */
  "bar-chart": [
    { sound: "clave", at: 396, gain: 0.21, pan: -0.3 },
    { sound: "clave", at: 456, gain: 0.3 },
    { sound: "clave", at: 516, gain: 0.24, rate: 1.06, pan: 0.3 },
  ],
  "line-chart": [
    { sound: "pencil-long", at: 280, gain: 0.36 },
    { sound: "clave", at: 476, gain: 0.36 },
  ],
  "pie-chart": [{ sound: "knife-cut", at: 396, gain: 0.73 }],
  "trending-up": [
    { sound: "clave", at: 171, gain: 0.12 },
    { sound: "clave", at: 396, gain: 0.4, rate: 1.08 },
  ],
  "trending-down": [
    { sound: "clave", at: 171, gain: 0.11 },
    { sound: "clave", at: 396, gain: 0.37, rate: 0.92 },
  ],

  /* Places */
  home: [
    { sound: "door-knock", at: 576, gain: 0.43 },
    { sound: "door-knock", at: 792, gain: 0.13 },
  ],
  building: [
    { sound: "step-concrete", at: 396, gain: 0.39 },
    { sound: "step-concrete", at: 436, gain: 0.48, rate: 0.94 },
    { sound: "step-concrete", at: 594, gain: 0.17 },
  ],
  landmark: [{ sound: "gavel", at: 243, gain: 0.58 }],
  school: [
    { sound: "soft-ding", at: 243, gain: 0.12, rate: 1.5 },
    { sound: "soft-ding", at: 330, gain: 0.23, rate: 1.5, pan: -0.2 },
    { sound: "soft-ding", at: 530, gain: 0.092, rate: 1.55, pan: 0.2 },
  ],
  "map-pin": [
    { sound: "dart-hit", at: 576, gain: 0.59 },
    { sound: "dart-hit", at: 792, gain: 0.18 },
  ],
  globe: [
    { sound: "wheels-roll", at: 396, gain: 0.33, rate: 1.15 },
    { sound: "wood-knock", at: 396, gain: 0.13 },
  ],
  navigation: [
    { sound: "clock-tick", at: 171, gain: 0.22 },
    { sound: "clock-tick", at: 396, gain: 0.55 },
    { sound: "clock-tick", at: 594, gain: 0.28 },
  ],
  flag: [
    { sound: "flag-flap", at: 330, gain: 0.54, pan: -0.3 },
    { sound: "flag-flap", at: 530, gain: 0.37, rate: 1.06, pan: 0.3 },
    { sound: "flag-flap", at: 710, gain: 0.21, pan: -0.2 },
  ],

  /* On the way */
  car: [{ sound: "engine-start", at: 576, gain: 0.48 }],
  truck: [
    { sound: "engine-diesel", at: 396, gain: 0.43 },
    { sound: "door-latch", at: 441, gain: 0.17 },
  ],
  plane: [
    { sound: "soft-ding", at: 396, gain: 0.24, rate: 1.05 },
    { sound: "clip-snap", at: 171, gain: 0.12 },
  ],
  rocket: [
    { sound: "gas-ignite", at: 171, gain: 0.17 },
    { sound: "rocket-launch", at: 396, gain: 0.29 },
    { sound: "gas-ignite", at: 436, gain: 0.086 },
  ],

  /* Time */
  clock: [
    { sound: "clock-tick", at: 130, gain: 0.17, rate: 0.6, pan: 0.25 },
    { sound: "clock-tick", at: 330, gain: 0.39, rate: 0.55, pan: -0.25 },
    { sound: "clock-tick", at: 530, gain: 0.29, rate: 0.6, pan: 0.25 },
    { sound: "clock-tick", at: 710, gain: 0.15, rate: 0.55, pan: -0.15 },
  ],
  calendar: [
    { sound: "page-over", at: 387, gain: 0.85 },
    { sound: "card-lay", at: 447, gain: 0.43 },
    { sound: "card-lay", at: 576, gain: 0.6 },
    { sound: "card-place", at: 636, gain: 0.43 },
  ],

  /* Joined things */
  link: [
    { sound: "metal-click", at: 396, gain: 0.86 },
    { sound: "clip-snap", at: 594, gain: 0.52 },
  ],
  paperclip: [
    { sound: "clip-snap", at: 396, gain: 0.82 },
    { sound: "page-turn", at: 396, gain: 0.33 },
  ],
  pin: [
    { sound: "card-place", at: 324, gain: 0.24 },
    { sound: "dart-hit", at: 630, gain: 0.59 },
  ],
  puzzle: [
    { sound: "card-place", at: 324, gain: 0.36 },
    { sound: "clip-snap", at: 630, gain: 0.89 },
  ],
  blocks: [
    { sound: "wood-knock", at: 396, gain: 0.5, pan: 0.2 },
    { sound: "wood-knock", at: 594, gain: 0.25, rate: 1.15, pan: -0.2 },
  ],
  layers: [
    { sound: "card-lay", at: 387, gain: 0.25, rate: 1.1 },
    { sound: "card-lay", at: 508, gain: 0.25 },
    { sound: "book-cover", at: 576, gain: 0.51 },
  ],
  shapes: [
    { sound: "wood-knock", at: 486, gain: 0.29, rate: 1.2, pan: 0.3 },
    { sound: "wood-knock", at: 576, gain: 0.49 },
    { sound: "wood-knock", at: 760, gain: 0.15 },
  ],
  atom: [
    { sound: "chips-touch", at: 342, gain: 0.68 },
    { sound: "chips-touch", at: 454, gain: 0.57, rate: 1.05 },
    { sound: "chips-touch", at: 612, gain: 1.1 },
  ],

  /* Food */
  coffee: [
    { sound: "plate-set", at: 576, gain: 0.43 },
    { sound: "plate-set", at: 792, gain: 0.15, rate: 1.06 },
    { sound: "spoon-cup", at: 387, gain: 0.11 },
  ],
  tea: [
    { sound: "spoon-cup", at: 396, gain: 1.0 },
    { sound: "spoon-cup", at: 594, gain: 0.42, rate: 1.08 },
  ],
  wine: [
    { sound: "glasses-touch", at: 330, gain: 0.42, pan: -0.2 },
    { sound: "glasses-touch", at: 530, gain: 0.19, rate: 1.05, pan: 0.2 },
  ],
  utensils: [{ sound: "fork-plate", at: 396, gain: 0.49 }],
  pizza: [
    { sound: "knife-cut", at: 396, gain: 0.6, rate: 0.9 },
    { sound: "plate-set", at: 396, gain: 0.24 },
  ],
  burger: [
    { sound: "apple-bite", at: 396, gain: 0.54, rate: 0.9 },
    { sound: "bag-crinkle", at: 436, gain: 0.27 },
  ],
  cake: [
    { sound: "plate-set", at: 243, gain: 0.27 },
    { sound: "match-strike", at: 330, gain: 0.54 },
    { sound: "plate-set", at: 396, gain: 0.2 },
    { sound: "plate-set", at: 530, gain: 0.27, rate: 1.05 },
  ],
  apple: [
    { sound: "apple-bite", at: 387, gain: 0.56, rate: 1.1 },
    { sound: "ball-bounce", at: 576, gain: 0.56 },
  ],
  "chef-hat": [{ sound: "pot-lid", at: 396, gain: 0.46 }],

  /* Home */
  bed: [
    { sound: "bed-creak", at: 243, gain: 0.41 },
    { sound: "sofa-sit", at: 427, gain: 0.2 },
    { sound: "bed-creak", at: 616, gain: 0.2, rate: 1.1 },
  ],
  sofa: [{ sound: "sofa-sit", at: 243, gain: 0.21 }],
  armchair: [
    { sound: "sofa-sit", at: 243, gain: 0.21, rate: 1.08 },
    { sound: "bed-creak", at: 243, gain: 0.064 },
  ],
  desk: [
    { sound: "drawer-wood", at: 324, gain: 0.2, rate: 1.1 },
    { sound: "drawer-shut", at: 630, gain: 0.4 },
  ],
  bathtub: [
    { sound: "water-plop", at: 243, gain: 0.39 },
    { sound: "water-plop", at: 330, gain: 0.19, rate: 1.1 },
    { sound: "water-plop", at: 530, gain: 0.23, rate: 1.15 },
  ],
  shower: [
    { sound: "shower-run", at: 432, gain: 0.49 },
    { sound: "water-drop", at: 648, gain: 0.24 },
  ],
  refrigerator: [
    { sound: "fridge-open", at: 324, gain: 0.22 },
    { sound: "fridge-shut", at: 630, gain: 0.36 },
  ],
  "washing-machine": [{ sound: "washer-spin", at: 184, gain: 0.31 }],

  /* Clothes and rings */
  shirt: [
    { sound: "cloth-rustle", at: 330, gain: 0.53, pan: -0.2 },
    { sound: "cloth-pat", at: 530, gain: 0.32, pan: 0.2 },
  ],
  cap: [
    { sound: "cloth-pat", at: 330, gain: 0.55 },
    { sound: "cloth-pat", at: 530, gain: 0.22, rate: 1.1 },
  ],
  sneaker: [
    { sound: "step-tile", at: 342, gain: 0.69, pan: -0.2 },
    { sound: "step-tile", at: 703, gain: 0.41, rate: 1.05, pan: 0.2 },
  ],
  ring: [
    { sound: "coin-ring", at: 456, gain: 0.34, rate: 1.1 },
    { sound: "coin-ring", at: 576, gain: 0.97 },
    { sound: "coin-ring", at: 792, gain: 0.29, rate: 1.08 },
  ],
  "graduation-cap": [
    { sound: "book-down", at: 576, gain: 0.55 },
    { sound: "cloth-pat", at: 387, gain: 0.16 },
  ],
  "hard-hat": [
    { sound: "lid-open", at: 576, gain: 0.51 },
    { sound: "wood-knock", at: 576, gain: 0.25 },
    { sound: "lid-open", at: 792, gain: 0.15 },
  ],

  /* Play and sport */
  dice: [
    { sound: "dice-roll", at: 140, gain: 0.44 },
    { sound: "dice-land", at: 520, gain: 1.1 },
    { sound: "dice-roll", at: 780, gain: 0.6, rate: 1.05 },
    { sound: "dice-roll", at: 960, gain: 0.27, rate: 1.1 },
  ],
  basketball: [
    { sound: "ball-bounce", at: 520, gain: 0.56 },
    { sound: "ball-bounce", at: 780, gain: 0.31, rate: 1.04 },
    { sound: "ball-bounce", at: 960, gain: 0.14, rate: 1.08 },
  ],
  "soccer-ball": [
    { sound: "ball-kick", at: 140, gain: 0.56 },
    { sound: "ball-kick", at: 520, gain: 0.56, rate: 0.95 },
    { sound: "ball-kick", at: 780, gain: 0.28 },
    { sound: "ball-kick", at: 960, gain: 0.14, rate: 1.05 },
  ],
  dumbbell: [
    { sound: "weight-down", at: 360, gain: 0.32 },
    { sound: "metal-click", at: 360, gain: 0.097 },
    { sound: "weight-down", at: 740, gain: 0.19 },
  ],
  trophy: [
    { sound: "anvil-strike", at: 576, gain: 0.36, rate: 1.3 },
    { sound: "anvil-strike", at: 792, gain: 0.099, rate: 1.35 },
  ],

  /* Party */
  balloon: [{ sound: "rubber-squeak", at: 396, gain: 0.25 }],
  confetti: [
    { sound: "popper-bits", at: 330, gain: 0.47 },
    { sound: "paper-crumple", at: 396, gain: 0.19, rate: 1.2 },
    { sound: "popper-bits", at: 530, gain: 0.14, rate: 1.1 },
  ],
  "party-hat": [
    { sound: "cloth-pat", at: 370, gain: 0.38 },
    { sound: "popper-pop", at: 570, gain: 0.54, rate: 1.15 },
  ],
  "party-popper": [
    { sound: "popper-pop", at: 466, gain: 0.46 },
    { sound: "popper-bits", at: 466, gain: 0.18 },
  ],
  fireworks: [
    { sound: "match-strike", at: 171, gain: 0.083 },
    { sound: "popper-bang", at: 396, gain: 0.24 },
  ],

  /* Tools */
  hammer: [
    { sound: "hammer-nail", at: 330, gain: 0.87 },
    { sound: "hammer-nail", at: 530, gain: 0.31, rate: 1.1 },
    { sound: "hammer-nail", at: 710, gain: 0.52, rate: 1.03 },
  ],
  wrench: [
    { sound: "wrench-click", at: 130, gain: 0.88 },
    { sound: "wrench-click", at: 330, gain: 1.8 },
    { sound: "wrench-click", at: 530, gain: 1.1 },
    { sound: "wrench-click", at: 710, gain: 1.2 },
  ],
  screwdriver: [
    { sound: "screw-turn", at: 184, gain: 0.32 },
    { sound: "screw-turn", at: 396, gain: 0.19, rate: 1.08 },
  ],
  drill: [{ sound: "drill-run", at: 184, gain: 0.26 }],

  /* Animals */
  cat: [{ sound: "cat-meow", at: 330, gain: 0.16 }],
  dog: [
    { sound: "dog-bark", at: 330, gain: 0.26 },
    { sound: "dog-bark", at: 530, gain: 0.18, rate: 1.06 },
  ],
  bug: [
    { sound: "fingers-scuttle", at: 184, gain: 0.24 },
    { sound: "fingers-scuttle", at: 244, gain: 0.28, rate: 1.06 },
    { sound: "fingers-scuttle", at: 304, gain: 0.28 },
    { sound: "fingers-scuttle", at: 396, gain: 0.35, rate: 1.06 },
  ],

  /* Medicine */
  pill: [
    { sound: "bubble-wrap", at: 330, gain: 0.45 },
    { sound: "dice-roll", at: 530, gain: 0.16, rate: 1.3 },
  ],
  syringe: [
    { sound: "pen-click", at: 324, gain: 0.88 },
    { sound: "metal-click", at: 396, gain: 0.22 },
    { sound: "pen-click", at: 630, gain: 0.62, rate: 0.9 },
  ],
  thermometer: [
    { sound: "window-tap", at: 184, gain: 0.46, rate: 1.2 },
    { sound: "window-tap", at: 304, gain: 0.53, rate: 1.2 },
    { sound: "window-tap", at: 396, gain: 0.66, rate: 1.2 },
  ],
}

export { SCORES }
export type { IconCue, IconScore }
