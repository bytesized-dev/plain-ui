type IconCue = {
  /** The recording, a file in sounds/. */
  sound: string
  /** When its hit is heard, in milliseconds after the press. */
  at: number
  /** How loud it is. */
  gain?: number
  /** How high it is. 1 is as recorded. */
  rate?: number
  /** Where it is heard, from -1 on the left to 1 on the right. */
  pan?: number
  /** Where it comes from, when it travels to `pan`. What goes out to the left is heard going left. */
  from?: number
  /** From -1, light, for what lifts off, to 1, heavy, for what lands. */
  weight?: number
  /** It is held after this many milliseconds, the way a hand stops a bell. */
  hold?: number
}

type IconScore = readonly IconCue[]

/*
 * What each icon sounds like: which recordings are played, and when. A hit is on
 * the moment the icon gets there, so the times come from its motion. All of them
 * lie in the same small wooden box. Icons of one family share a material, and each
 * has a recording, a place or a rhythm of its own, so they can be told apart. The
 * gains are measured, so every icon is as loud as the others.
 */
const SCORES: Readonly<Record<string, IconScore>> = {
  /* Arrows */
  "arrow-left": [
    { sound: "card-lay", at: 171, gain: 0.27, pan: 0.3 },
    { sound: "card-slide-soft", at: 396, gain: 0.7, from: 0.2, pan: -0.85 },
    { sound: "paper-flick", at: 396, gain: 0.27, from: 0.1, pan: -0.85 },
    { sound: "card-slide-soft", at: 594, gain: 0.2, rate: 0.96, pan: -0.68 },
  ],
  "arrow-right": [
    { sound: "card-place", at: 171, gain: 0.26, pan: -0.2 },
    { sound: "card-slide", at: 396, gain: 0.76, from: -0.2, pan: 0.85 },
    { sound: "wood-knock", at: 396, gain: 0.25, rate: 1.1, pan: 0.6 },
    { sound: "card-slide", at: 594, gain: 0.21, rate: 0.96, pan: 0.68 },
  ],
  "arrow-up": [
    { sound: "card-lay", at: 171, gain: 0.28, weight: 0.6 },
    { sound: "card-lift", at: 396, gain: 0.97, weight: -1 },
  ],
  "arrow-down": [
    { sound: "paper-flick", at: 171, gain: 0.11, weight: -0.6 },
    { sound: "card-slide-short", at: 396, gain: 0.44, weight: 0.8 },
    { sound: "table-knock", at: 396, gain: 0.26, weight: 0.6 },
    { sound: "card-slide-short", at: 594, gain: 0.15, rate: 0.96, weight: 0.8 },
  ],
  "arrow-up-right": [
    { sound: "wood-knock", at: 171, gain: 0.25, pan: -0.3, weight: 0.4 },
    { sound: "cards-gather", at: 396, gain: 0.78, from: -0.2, pan: 0.65, weight: -0.8 },
  ],
  "arrow-down-right": [
    { sound: "card-slide-stop", at: 396, gain: 0.72, from: -0.1, pan: 0.6, weight: 0.6 },
    { sound: "door-knock", at: 396, gain: 0.23, pan: 0.5, weight: 0.5 },
    { sound: "card-slide-stop", at: 594, gain: 0.2, rate: 0.96, pan: 0.48, weight: 0.6 },
  ],
  "corner-down-left": [
    { sound: "door-knock", at: 171, gain: 0.26, pan: 0.4, weight: 0.7 },
    { sound: "card-slide-soft", at: 396, gain: 0.78, from: 0.4, pan: -0.7, weight: 0.2 },
    { sound: "wood-knock", at: 446, gain: 0.15, pan: -0.7 },
  ],

  /* There and back */
  undo: [
    { sound: "page-over", at: 396, gain: 0.82, from: 0.5, pan: -0.75 },
    { sound: "card-snap", at: 446, gain: 0.5, pan: -0.75 },
    { sound: "page-over", at: 594, gain: 0.23, rate: 0.96, pan: -0.6 },
  ],
  redo: [
    { sound: "page-turn", at: 396, gain: 0.95, from: -0.5, pan: 0.75 },
    { sound: "card-place", at: 446, gain: 0.49, pan: 0.75 },
    { sound: "page-turn", at: 594, gain: 0.27, rate: 0.96, pan: 0.6 },
  ],
  reply: [
    { sound: "cards-away", at: 396, gain: 0.84, from: 0.3, pan: -0.8 },
    { sound: "cards-away", at: 594, gain: 0.23, rate: 0.96, pan: -0.64 },
  ],
  "reply-all": [
    { sound: "cards-away", at: 396, gain: 0.68, from: 0.1, pan: -0.45 },
    { sound: "cards-push", at: 456, gain: 0.66, from: 0.1, pan: -0.8 },
  ],
  forward: [
    { sound: "card-slide-rough", at: 396, gain: 0.62, from: -0.3, pan: 0.8 },
    { sound: "wood-knock", at: 396, gain: 0.24, pan: 0.5 },
    { sound: "card-slide-rough", at: 594, gain: 0.17, rate: 0.96, pan: 0.64 },
  ],
  "external-link": [
    { sound: "wood-knock", at: 171, gain: 0.37, pan: -0.2 },
    { sound: "cards-gather", at: 396, gain: 0.8, from: -0.1, pan: 0.7, weight: -0.7 },
  ],
  share: [
    { sound: "card-lay", at: 396, gain: 0.31, pan: -0.5 },
    { sound: "card-place", at: 506, gain: 0.8, from: 0.1, pan: 0.6, weight: -0.7 },
    { sound: "card-tap", at: 576, gain: 0.56, from: 0.1, pan: 0.6, weight: 0.7 },
  ],
  split: [
    { sound: "card-lay", at: 396, gain: 0.27 },
    { sound: "card-slide", at: 456, gain: 0.51, from: -0.05, pan: -0.7 },
    { sound: "card-lift", at: 456, gain: 0.66, from: 0.05, pan: 0.7 },
  ],

  /* Chevrons */
  "chevron-left": [
    { sound: "card-snap", at: 396, gain: 1.1, pan: -0.7 },
    { sound: "card-snap", at: 594, gain: 0.32, rate: 0.96, pan: -0.56 },
  ],
  "chevron-right": [
    { sound: "card-place", at: 396, gain: 1.0, pan: 0.7 },
    { sound: "card-place", at: 594, gain: 0.28, rate: 0.96, pan: 0.56 },
  ],
  "chevron-up": [{ sound: "card-tap", at: 396, gain: 0.69, weight: -1 }],
  "chevron-down": [
    { sound: "card-drop", at: 396, gain: 0.48, weight: 0.8 },
    { sound: "wood-knock", at: 396, gain: 0.29, weight: 0.5 },
    { sound: "card-drop", at: 594, gain: 0.13, rate: 0.96, weight: 0.8 },
  ],
  "chevrons-left": [
    { sound: "card-snap", at: 396, gain: 0.87, pan: -0.4 },
    { sound: "card-tap", at: 516, gain: 0.73, from: -0.3, pan: -0.8 },
  ],
  "chevrons-right": [
    { sound: "card-place", at: 396, gain: 0.87, pan: 0.4 },
    { sound: "card-drop", at: 516, gain: 0.67, from: 0.3, pan: 0.8 },
  ],

  /* Pulled apart */
  "arrow-left-right": [
    { sound: "card-slide-soft", at: 396, gain: 0.65, pan: -0.8 },
    { sound: "card-slide", at: 456, gain: 0.55, pan: 0.8 },
  ],
  "arrow-up-down": [
    { sound: "card-lift", at: 396, gain: 0.7, weight: -1 },
    { sound: "card-slide-short", at: 456, gain: 0.4, weight: 0.8 },
    { sound: "table-knock", at: 456, gain: 0.17, weight: 0.7 },
  ],
  "chevrons-up-down": [
    { sound: "card-tap", at: 396, gain: 0.5, weight: -1 },
    { sound: "card-drop", at: 401, gain: 0.36, weight: 1 },
  ],
  "move-horizontal": [
    { sound: "cards-push", at: 396, gain: 0.6, pan: -0.8 },
    { sound: "cards-gather", at: 406, gain: 0.43, pan: 0.8 },
    { sound: "leather-strap", at: 396, gain: 0.26 },
  ],
  expand: [
    { sound: "card-slide-long", at: 396, gain: 0.66, from: 0.1, pan: 0.7, weight: -0.7 },
    { sound: "card-slide-stop", at: 406, gain: 0.65, from: -0.1, pan: -0.7, weight: 0.7 },
  ],
  maximize: [
    { sound: "card-lift", at: 396, gain: 0.6, pan: 0.6, weight: -0.6 },
    { sound: "card-slide-short", at: 396, gain: 0.43, pan: -0.6, weight: 0.6 },
    { sound: "clip-snap", at: 436, gain: 0.37 },
  ],
  minimize: [
    { sound: "card-slide-soft", at: 396, gain: 0.47, from: -0.8, pan: -0.1 },
    { sound: "card-slide", at: 396, gain: 0.44, from: 0.8, pan: 0.1 },
    { sound: "door-knock", at: 436, gain: 0.28, weight: 0.6 },
  ],
  shuffle: [
    { sound: "cards-shuffle", at: 396, gain: 0.73, from: -0.7, pan: 0.7 },
    { sound: "cards-square", at: 466, gain: 0.65, from: 0.7, pan: -0.7 },
  ],
  repeat: [
    { sound: "page-over", at: 396, gain: 0.7, from: -0.7, pan: 0.7 },
    { sound: "page-turn", at: 456, gain: 0.74, from: 0.7, pan: -0.7 },
  ],

  /* Round and round */
  "refresh-cw": [
    { sound: "clock-tick", at: 326, gain: 0.32, pan: -0.6 },
    { sound: "ratchet", at: 326, gain: 0.38, pan: 0.6 },
    { sound: "clock-tick", at: 390, gain: 0.37, pan: -0.1, weight: -0.5 },
    { sound: "clock-tick", at: 454, gain: 0.42, pan: 0.6 },
    { sound: "ratchet", at: 454, gain: 0.38, pan: -0.6 },
    { sound: "clock-tick", at: 542, gain: 0.53, weight: 0.5 },
  ],
  "rotate-cw": [
    { sound: "ratchet", at: 326, gain: 0.49, pan: -0.7 },
    { sound: "ratchet", at: 390, gain: 0.56, weight: -0.6 },
    { sound: "ratchet", at: 454, gain: 0.63, pan: 0.7 },
    { sound: "ratchet", at: 542, gain: 0.71, weight: 0.6 },
    { sound: "wood-knock", at: 542, gain: 0.23 },
  ],
  "rotate-ccw": [
    { sound: "wrench-click", at: 326, gain: 0.84, pan: 0.7 },
    { sound: "wrench-click", at: 390, gain: 0.96, weight: -0.6 },
    { sound: "wrench-click", at: 454, gain: 1.1, pan: -0.7 },
    { sound: "wrench-click", at: 542, gain: 1.2, weight: 0.6 },
    { sound: "wood-knock", at: 542, gain: 0.25, rate: 0.9 },
  ],
  history: [
    { sound: "clock-escape", at: 326, gain: 0.27, pan: 0.7 },
    { sound: "clock-escape", at: 390, gain: 0.3, rate: 0.94, weight: -0.6 },
    { sound: "clock-escape", at: 454, gain: 0.34, pan: -0.7 },
    { sound: "clock-escape", at: 542, gain: 0.38, rate: 0.9, weight: 0.6 },
  ],
  loader: [
    { sound: "card-place", at: 290, gain: 0.56, weight: -0.8 },
    { sound: "card-snap", at: 346, gain: 0.68, pan: 0.7 },
    { sound: "card-tap", at: 403, gain: 0.52, weight: 0.7 },
    { sound: "card-drop", at: 482, gain: 0.57, pan: -0.7 },
  ],
  "circle-dashed": [
    { sound: "wood-knock", at: 308, gain: 0.33, rate: 1.25, weight: -0.8 },
    { sound: "wood-knock", at: 368, gain: 0.38, rate: 1.2, pan: 0.7 },
    { sound: "wood-knock", at: 428, gain: 0.44, rate: 1.2, weight: 0.7 },
    { sound: "wood-knock", at: 512, gain: 0.55, rate: 1.2, pan: -0.7 },
  ],

  /* In and out */
  download: [
    { sound: "card-slide", at: 396, gain: 0.42, weight: 0.5 },
    { sound: "book-cover", at: 488, gain: 0.55, weight: 0.3 },
  ],
  upload: [
    { sound: "book-cover", at: 218, gain: 0.27, weight: 0.4 },
    { sound: "card-lift", at: 396, gain: 0.97, weight: -1 },
  ],
  "file-up": [
    { sound: "card-lay", at: 594, gain: 0.14 },
    { sound: "paper-flick", at: 396, gain: 0.52, weight: -1 },
  ],
  inbox: [
    { sound: "card-lay", at: 218, gain: 0.28, from: -0.3, pan: 0 },
    { sound: "drawer-wood", at: 436, gain: 0.41, weight: 0.3 },
  ],
  archive: [
    { sound: "book-down", at: 630, gain: 0.59, weight: 0.2 },
    { sound: "book-cover", at: 324, gain: 0.3, weight: -0.4 },
    { sound: "wood-knock", at: 630, gain: 0.28 },
    { sound: "book-down", at: 846, gain: 0.18 },
  ],
  "log-in": [
    { sound: "card-slide", at: 396, gain: 0.65, from: -0.7, pan: 0.1 },
    { sound: "door-latch", at: 596, gain: 0.42, pan: 0.4 },
  ],
  "log-out": [
    { sound: "door-shut", at: 496, gain: 0.39, pan: -0.4 },
    { sound: "card-slide-rough", at: 396, gain: 0.68, from: -0.3, pan: 0.8 },
  ],
  "door-open": [
    { sound: "door-shut", at: 420, gain: 0.38, pan: -0.4 },
    { sound: "door-latch", at: 420, gain: 0.16, pan: -0.4 },
    { sound: "door-handle", at: 600, gain: 0.4, from: -0.2, pan: 0.6 },
  ],

  /* Checks */
  check: [
    { sound: "pencil-short", at: 175, gain: 0.22, pan: -0.2 },
    { sound: "pencil-long", at: 285, gain: 0.53, from: -0.1, pan: 0.3 },
  ],
  "check-check": [
    { sound: "pencil-short", at: 185, gain: 0.2, pan: -0.6 },
    { sound: "pencil-long", at: 280, gain: 0.4, from: -0.6, pan: -0.2 },
    { sound: "pencil-quick", at: 425, gain: 0.3, pan: 0.2 },
    { sound: "pencil-firm", at: 520, gain: 0.62, from: 0.2, pan: 0.7 },
  ],
  "circle-check": [
    { sound: "pencil-short", at: 185, gain: 0.13 },
    { sound: "pencil-long", at: 280, gain: 0.27, from: -0.1, pan: 0.2 },
    { sound: "coin", at: 396, gain: 0.61, rate: 0.9 },
  ],
  "calendar-check": [
    { sound: "page-over", at: 576, gain: 0.9 },
    { sound: "pencil-short", at: 265, gain: 0.15 },
    { sound: "pencil-long", at: 360, gain: 0.3, from: -0.1, pan: 0.2 },
  ],
  "package-check": [
    { sound: "pencil-short", at: 305, gain: 0.14 },
    { sound: "pencil-long", at: 400, gain: 0.28, from: -0.1, pan: 0.2 },
    { sound: "book-pile", at: 576, gain: 0.65, weight: 0.4 },
  ],
  "list-checks": [
    { sound: "pencil-quick", at: 185, gain: 0.26, rate: 1.1, pan: -0.4, weight: -0.5 },
    { sound: "pencil-firm", at: 280, gain: 0.47, rate: 1.1, from: -0.4, pan: 0, weight: -0.5 },
    { sound: "pencil-quick", at: 310, gain: 0.26, pan: -0.4, weight: 0.4 },
    { sound: "pencil-firm", at: 400, gain: 0.59, from: -0.4, pan: 0, weight: 0.4 },
  ],
  shield: [
    { sound: "lid-open", at: 396, gain: 0.58 },
    { sound: "pencil-short", at: 185, gain: 0.14 },
    { sound: "pencil-long", at: 280, gain: 0.27, from: -0.1, pan: 0.2 },
  ],

  /* Signs */
  plus: [
    { sound: "wood-knock", at: 329, gain: 0.29, rate: 1.2, from: -0.3, pan: 0 },
    { sound: "clave", at: 517, gain: 0.46, weight: -0.5 },
    { sound: "clave", at: 654, gain: 0.13, rate: 0.96, weight: -0.5 },
  ],
  minus: [{ sound: "wood-knock", at: 334, gain: 0.54, rate: 0.8, from: 0.4, pan: -0.5, weight: 0.4 }],
  x: [
    { sound: "wood-knock", at: 329, gain: 0.35, from: -0.7, pan: 0.5 },
    { sound: "clave", at: 517, gain: 0.46, rate: 0.9, from: 0.7, pan: -0.5 },
    { sound: "clave", at: 654, gain: 0.13, rate: 0.864, pan: -0.4 },
  ],
  "circle-plus": [
    { sound: "glass-tap", at: 390, gain: 0.54 },
    { sound: "clave", at: 612, gain: 0.4, weight: -0.5 },
  ],
  "circle-x": [
    { sound: "window-tap", at: 390, gain: 0.63, rate: 0.9 },
    { sound: "wood-knock", at: 542, gain: 0.36, from: -0.6, pan: 0.5 },
    { sound: "clave", at: 612, gain: 0.28, rate: 0.9, from: 0.6, pan: -0.5 },
  ],
  "circle-dot": [
    { sound: "window-tap", at: 396, gain: 0.62 },
    { sound: "wood-knock", at: 594, gain: 0.44, rate: 1.25 },
  ],
  "folder-plus": [
    { sound: "book-cover", at: 396, gain: 0.57, pan: -0.4 },
    { sound: "clave", at: 612, gain: 0.24, pan: 0.4, weight: -0.5 },
  ],
  "calendar-plus": [
    { sound: "page-over", at: 576, gain: 0.81, pan: -0.3 },
    { sound: "clave", at: 612, gain: 0.22, pan: 0.4, weight: -0.5 },
  ],
  "calendar-x": [
    { sound: "page-over", at: 576, gain: 0.71, rate: 0.9, pan: -0.3 },
    { sound: "wood-knock", at: 542, gain: 0.42, from: -0.5, pan: 0.6 },
    { sound: "clave", at: 612, gain: 0.17, rate: 0.9, from: 0.6, pan: 0 },
  ],
  "user-plus": [
    { sound: "step-heel", at: 396, gain: 0.46, pan: -0.5 },
    { sound: "step-heel", at: 298, gain: 0.23, rate: 0.9, pan: -0.5 },
    { sound: "clave", at: 612, gain: 0.22, pan: 0.6, weight: -0.5 },
  ],
  "user-minus": [
    { sound: "step-heel", at: 396, gain: 0.42, pan: -0.5 },
    { sound: "step-heel", at: 298, gain: 0.21, rate: 0.9, pan: -0.5 },
    { sound: "wood-knock", at: 406, gain: 0.29, rate: 0.8, from: 0.7, pan: 0.2, weight: 0.4 },
  ],
  "zoom-in": [
    { sound: "clock-tick", at: 320, gain: 0.26 },
    { sound: "clock-tick", at: 396, gain: 0.36, weight: -0.6 },
    { sound: "window-tap", at: 396, gain: 0.54, weight: -0.7 },
  ],
  "zoom-out": [
    { sound: "clock-tick", at: 320, gain: 0.21, rate: 0.9 },
    { sound: "clock-tick", at: 396, gain: 0.29, rate: 0.88, weight: 0.6 },
    { sound: "window-tap", at: 396, gain: 0.43, rate: 0.85, weight: 0.8 },
  ],

  /* Player */
  play: [
    { sound: "lever", at: 396, gain: 0.72, from: -0.1, pan: 0.4 },
    { sound: "table-knock", at: 396, gain: 0.16 },
    { sound: "lever", at: 171, gain: 0.25, rate: 1.15 },
    { sound: "lever", at: 594, gain: 0.2, rate: 0.96, pan: 0.32 },
  ],
  pause: [
    { sound: "lever", at: 396, gain: 0.61, rate: 0.9, pan: -0.5 },
    { sound: "panel-switch", at: 466, gain: 0.63, pan: 0.5 },
  ],
  "skip-back": [
    { sound: "clock-tick", at: 171, gain: 0.3, pan: 0.1 },
    { sound: "lever", at: 396, gain: 0.63, rate: 1.1, from: 0.1, pan: -0.7 },
    { sound: "heavy-switch", at: 436, gain: 0.37, pan: -0.85 },
  ],
  "skip-forward": [
    { sound: "ratchet", at: 171, gain: 0.42, pan: -0.1 },
    { sound: "panel-switch", at: 396, gain: 0.75, from: -0.1, pan: 0.7 },
    { sound: "door-latch", at: 436, gain: 0.21, pan: 0.85 },
  ],

  /* Bells */
  bell: [
    { sound: "bell-large", at: 330, gain: 0.44, pan: -0.3 },
    { sound: "bell-large", at: 530, gain: 0.18, pan: 0.3 },
    { sound: "bell-large", at: 710, gain: 0.074, pan: -0.1 },
  ],
  "bell-ring": [
    { sound: "bell-large", at: 330, gain: 0.44, rate: 1.1, pan: -0.8 },
    { sound: "bell-large", at: 530, gain: 0.35, rate: 1.1, pan: 0.8 },
    { sound: "bell-large", at: 710, gain: 0.24, rate: 1.1, pan: -0.7 },
    { sound: "bell-large", at: 870, gain: 0.13, rate: 1.1, pan: 0.6 },
    { sound: "metal-click", at: 330, gain: 0.22, pan: -0.8 },
    { sound: "metal-click", at: 530, gain: 0.19, pan: 0.8 },
  ],
  "bell-off": [
    { sound: "pencil-long", at: 300, gain: 0.31, from: -0.5, pan: 0.5 },
    { sound: "bell-large", at: 450, gain: 0.27, weight: 0.6, hold: 90 },
    { sound: "cloth-pat", at: 450, gain: 0.62 },
    { sound: "wood-knock", at: 650, gain: 0.21 },
  ],
  "service-bell": [
    { sound: "soft-ding", at: 396, gain: 0.51 },
    { sound: "button-press", at: 396, gain: 0.54, weight: 0.4 },
  ],

  /* Warnings */
  "triangle-alert": [
    { sound: "door-knock", at: 330, gain: 0.54, pan: -0.6 },
    { sound: "door-knock", at: 530, gain: 0.38, pan: 0.6 },
  ],
  error: [
    { sound: "saucer-set", at: 330, gain: 0.38, pan: -0.6 },
    { sound: "saucer-set", at: 530, gain: 0.22, pan: 0.6 },
  ],
  "cloud-alert": [
    { sound: "cloth-rustle", at: 330, gain: 0.4, from: -0.5, pan: 0.3 },
    { sound: "table-knock", at: 387, gain: 0.4, weight: 0.6 },
    { sound: "table-knock", at: 576, gain: 0.25, weight: 0.6 },
  ],
  "circle-help": [
    { sound: "wood-knock", at: 330, gain: 0.64, pan: -0.4 },
    { sound: "wood-knock", at: 530, gain: 0.4, rate: 1.1, pan: 0.4 },
    { sound: "wood-knock", at: 576, gain: 0.64, rate: 1.2, weight: -0.7 },
  ],
  info: [
    { sound: "gavel", at: 576, gain: 0.58 },
    { sound: "gavel", at: 792, gain: 0.15 },
  ],

  /* Hearts */
  heart: [
    { sound: "heart-lub", at: 342, gain: 0.41 },
    { sound: "table-knock", at: 342, gain: 0.22, rate: 0.9 },
    { sound: "heart-dub", at: 703, gain: 0.26 },
    { sound: "table-knock", at: 703, gain: 0.13 },
  ],
  "heart-pulse": [
    { sound: "pencil-long", at: 250, gain: 0.29, from: -0.7, pan: 0.7 },
    { sound: "heart-lub", at: 342, gain: 0.41 },
    { sound: "table-knock", at: 342, gain: 0.19, rate: 0.9 },
    { sound: "heart-dub", at: 703, gain: 0.25 },
    { sound: "table-knock", at: 703, gain: 0.13 },
  ],
  activity: [
    { sound: "pencil-quick", at: 500, gain: 0.39, from: -0.8, pan: 0 },
    { sound: "heart-lub", at: 500, gain: 0.33 },
    { sound: "table-knock", at: 500, gain: 0.13, rate: 0.9 },
    { sound: "heart-dub", at: 714, gain: 0.23 },
    { sound: "pencil-long", at: 714, gain: 0.25, pan: 0.8 },
  ],
  stethoscope: [
    { sound: "metal-click", at: 330, gain: 0.3, pan: -0.4 },
    { sound: "heart-lub", at: 342, gain: 0.4 },
    { sound: "table-knock", at: 342, gain: 0.19, rate: 0.9 },
    { sound: "metal-click", at: 530, gain: 0.21, pan: 0.4 },
    { sound: "heart-dub", at: 703, gain: 0.25 },
    { sound: "table-knock", at: 703, gain: 0.1 },
  ],
  hospital: [
    { sound: "door-shut", at: 243, gain: 0.49 },
    { sound: "heart-lub", at: 396, gain: 0.41 },
    { sound: "table-knock", at: 396, gain: 0.22, rate: 0.9 },
  ],

  /* Stars and locks */
  star: [
    { sound: "glasses-touch", at: 342, gain: 0.4, pan: -0.2 },
    { sound: "glasses-touch", at: 703, gain: 0.16, pan: 0.2 },
  ],
  sparkles: [
    { sound: "glass-tap", at: 342, gain: 0.49, pan: -0.7 },
    { sound: "glasses-touch", at: 496, gain: 0.31, rate: 1.2, pan: 0.7, weight: -0.5 },
    { sound: "glass-tap", at: 703, gain: 0.3, rate: 1.15, pan: 0.1 },
  ],
  lock: [
    { sound: "metal-latch", at: 330, gain: 0.68, pan: -0.15, weight: 0.5 },
    { sound: "wood-knock", at: 330, gain: 0.32, rate: 0.9 },
    { sound: "metal-click", at: 530, gain: 0.25, pan: 0.15 },
  ],
  unlock: [
    { sound: "metal-click", at: 130, gain: 0.4 },
    { sound: "metal-latch", at: 330, gain: 0.6, rate: 1.15, pan: 0.6, weight: -0.8 },
    { sound: "metal-click", at: 530, gain: 0.32, pan: 0.6 },
  ],
  key: [
    { sound: "key-in", at: 130, gain: 0.33, pan: -0.5 },
    { sound: "key-turn", at: 330, gain: 0.45, from: -0.2, pan: 0.3 },
    { sound: "key-in", at: 530, gain: 0.44, pan: 0.5 },
  ],

  /* Lines */
  menu: [
    { sound: "card-place", at: 396, gain: 0.7, weight: -0.7 },
    { sound: "card-lay", at: 456, gain: 0.53, weight: 0.5 },
  ],
  list: [
    { sound: "card-snap", at: 396, gain: 0.61, pan: -0.3, weight: -0.8 },
    { sound: "card-place", at: 456, gain: 0.67, pan: -0.3 },
    { sound: "card-drop", at: 516, gain: 0.46, pan: -0.3, weight: 0.8 },
  ],
  "list-ordered": [
    { sound: "wood-knock", at: 396, gain: 0.27, rate: 1.2, pan: -0.6, weight: -0.6 },
    { sound: "card-lay", at: 396, gain: 0.43, pan: 0.3, weight: -0.6 },
    { sound: "wood-knock", at: 466, gain: 0.27, rate: 1.1, pan: -0.6, weight: 0.6 },
    { sound: "card-drop", at: 466, gain: 0.53, pan: 0.3, weight: 0.6 },
  ],
  "align-left": [
    { sound: "card-lay", at: 396, gain: 0.56, from: 0.2, pan: -0.8 },
    { sound: "card-place", at: 456, gain: 0.64, pan: -0.8 },
    { sound: "card-drop", at: 496, gain: 0.34, pan: -0.8 },
  ],
  "align-center": [
    { sound: "card-tap", at: 396, gain: 0.54, from: -0.3, pan: 0 },
    { sound: "wood-knock", at: 396, gain: 0.24 },
    { sound: "card-tap", at: 456, gain: 0.47, from: 0.3, pan: 0 },
    { sound: "wood-knock", at: 496, gain: 0.3 },
  ],
  "align-right": [
    { sound: "card-slide-stop", at: 396, gain: 0.78, from: -0.2, pan: 0.8 },
    { sound: "card-snap", at: 456, gain: 0.75, pan: 0.8 },
    { sound: "card-snap", at: 496, gain: 0.66, pan: 0.8 },
  ],
  rows: [
    { sound: "card-lay", at: 396, gain: 0.81, weight: -0.7 },
    { sound: "card-lay", at: 594, gain: 0.4, weight: 0.8 },
  ],
  columns: [
    { sound: "card-tap", at: 396, gain: 0.73, pan: -0.7 },
    { sound: "card-tap", at: 594, gain: 0.36, pan: 0.7 },
  ],
  table: [
    { sound: "card-lay", at: 396, gain: 0.7, weight: -0.3 },
    { sound: "wood-knock", at: 476, gain: 0.43, from: -0.5, pan: 0.5 },
  ],
  grid: [
    { sound: "card-place", at: 396, gain: 0.72, pan: -0.7, weight: -0.7 },
    { sound: "card-snap", at: 456, gain: 0.74, pan: 0.7, weight: -0.7 },
    { sound: "card-tap", at: 516, gain: 0.5, pan: -0.7, weight: 0.7 },
    { sound: "card-drop", at: 626, gain: 0.55, pan: 0.7, weight: 0.7 },
  ],
  layout: [
    { sound: "book-cover", at: 396, gain: 0.35, weight: -0.5 },
    { sound: "card-place", at: 446, gain: 0.65, pan: -0.7, weight: 0.4 },
    { sound: "card-lay", at: 496, gain: 0.5, pan: 0.6, weight: 0.4 },
  ],
  kanban: [
    { sound: "card-lay", at: 396, gain: 0.55, pan: -0.8 },
    { sound: "card-tap", at: 456, gain: 0.53 },
    { sound: "card-drop", at: 516, gain: 0.44, pan: 0.8 },
  ],
  dashboard: [
    { sound: "clock-tick", at: 396, gain: 0.52 },
    { sound: "card-lay", at: 396, gain: 0.36, pan: -0.4 },
    { sound: "clock-tick", at: 594, gain: 0.26, pan: 0.4 },
  ],
  "panel-left": [{ sound: "drawer-wood", at: 396, gain: 0.45, from: 0.1, pan: -0.8 }],
  "panel-right": [{ sound: "drawer-shut", at: 396, gain: 0.5, from: -0.1, pan: 0.8 }],
  square: [
    { sound: "book-pile", at: 396, gain: 0.79, weight: -0.3 },
    { sound: "book-pile", at: 594, gain: 0.24 },
  ],
  hash: [
    { sound: "pencil-quick", at: 396, gain: 0.51, from: -0.6, pan: 0.6 },
    { sound: "wood-knock", at: 446, gain: 0.36, pan: 0.3 },
  ],

  /* Branches */
  "git-commit": [
    { sound: "chip-lay", at: 396, gain: 0.96 },
    { sound: "chip-lay", at: 171, gain: 0.29 },
  ],
  "git-branch": [
    { sound: "chip-lay", at: 396, gain: 0.75, pan: -0.5, weight: 0.5 },
    { sound: "chips-touch", at: 546, gain: 0.93, from: -0.2, pan: 0.7, weight: -0.6 },
  ],
  "git-merge": [
    { sound: "chips-touch", at: 396, gain: 0.93, pan: -0.5, weight: -0.6 },
    { sound: "chip-lay", at: 546, gain: 1.2, from: -0.2, pan: 0.7, weight: 0.6 },
    { sound: "wood-knock", at: 546, gain: 0.32, pan: 0.5 },
  ],
  "git-pull-request": [
    { sound: "chip-lay", at: 396, gain: 0.71, pan: -0.7 },
    { sound: "card-slide-rough", at: 476, gain: 0.31, from: -0.5, pan: 0.6 },
    { sound: "chip-lay", at: 476, gain: 0.8, pan: 0.7 },
  ],
  webhook: [
    { sound: "chip-lay", at: 330, gain: 0.71, weight: -0.7 },
    { sound: "chips-touch", at: 530, gain: 0.8, from: -0.7, pan: 0.7, weight: 0.6 },
  ],
  component: [
    { sound: "chip-lay", at: 396, gain: 0.52, pan: -0.5 },
    { sound: "chip-lay", at: 396, gain: 0.52, pan: 0.5 },
    { sound: "coins-settle", at: 612, gain: 0.64 },
  ],

  /* People and talk */
  user: [
    { sound: "step-heel", at: 330, gain: 0.41 },
    { sound: "step-heel", at: 396, gain: 0.36, rate: 1.06 },
    { sound: "step-heel", at: 530, gain: 0.18 },
  ],
  users: [
    { sound: "step-heel", at: 396, gain: 0.37, pan: -0.7 },
    { sound: "step-tile", at: 446, gain: 0.53, pan: 0.7 },
  ],
  hand: [
    { sound: "hands-clap", at: 330, gain: 0.8, pan: -0.4 },
    { sound: "hands-clap", at: 530, gain: 0.4, rate: 1.05, pan: 0.4 },
  ],
  "thumbs-up": [
    { sound: "knuckle-crack", at: 330, gain: 0.94, weight: -0.8 },
    { sound: "lever", at: 330, gain: 0.35, weight: -0.8 },
    { sound: "knuckle-crack", at: 530, gain: 0.38, weight: -0.8 },
  ],
  "thumbs-down": [
    { sound: "knuckle-crack", at: 330, gain: 0.62, rate: 0.85, weight: 0.9 },
    { sound: "table-knock", at: 330, gain: 0.23, weight: 0.7 },
    { sound: "knuckle-crack", at: 530, gain: 0.25, rate: 0.85, weight: 0.9 },
  ],
  message: [
    { sound: "laptop-key", at: 340, gain: 0.45, pan: -0.4 },
    { sound: "laptop-key", at: 440, gain: 0.45 },
    { sound: "laptop-key", at: 530, gain: 0.35, pan: 0.4 },
  ],
  "message-text": [
    { sound: "typewriter-key", at: 342, gain: 0.55, pan: -0.6 },
    { sound: "typewriter-key", at: 462, gain: 0.55, rate: 1.05 },
    { sound: "typewriter-key", at: 530, gain: 0.62, pan: 0.6 },
  ],
  mail: [
    { sound: "paper-flick", at: 387, gain: 0.32, rate: 0.92 },
    { sound: "book-cover", at: 576, gain: 0.58 },
    { sound: "book-cover", at: 792, gain: 0.16, rate: 0.96 },
  ],
  send: [
    { sound: "paper-flick", at: 384, gain: 0.63, from: -0.3, pan: 0.8, weight: -0.6 },
    { sound: "card-lay", at: 576, gain: 0.23, pan: 0.8 },
  ],

  /* Keys */
  code: [
    { sound: "keyboard-key", at: 330, gain: 0.5 },
    { sound: "keyboard-key", at: 396, gain: 0.37, rate: 1.08, pan: -0.7 },
    { sound: "keyboard-key", at: 396, gain: 0.37, pan: 0.7 },
    { sound: "keyboard-key", at: 530, gain: 0.25 },
  ],
  braces: [
    { sound: "laptop-key", at: 396, gain: 0.33, pan: -0.7 },
    { sound: "laptop-key", at: 396, gain: 0.3, rate: 1.05, pan: 0.7 },
    { sound: "wood-knock", at: 594, gain: 0.16 },
  ],
  command: [
    { sound: "keyboard-key", at: 308, gain: 0.34, pan: -0.6, weight: -0.5 },
    { sound: "keyboard-key", at: 368, gain: 0.34, rate: 1.04, pan: 0.6, weight: -0.5 },
    { sound: "keyboard-key", at: 428, gain: 0.41, pan: 0.6, weight: 0.5 },
    { sound: "keyboard-key", at: 512, gain: 0.68, pan: -0.6, weight: 0.5 },
  ],
  percent: [
    { sound: "lever", at: 308, gain: 0.39, pan: -0.5, weight: -0.5 },
    { sound: "pencil-quick", at: 368, gain: 0.3, from: -0.5, pan: 0.5 },
    { sound: "lever", at: 512, gain: 0.78, pan: 0.5, weight: 0.5 },
  ],
  "at-sign": [
    { sound: "ratchet", at: 326, gain: 0.34, pan: -0.6 },
    { sound: "ratchet", at: 390, gain: 0.42, weight: -0.6 },
    { sound: "ratchet", at: 454, gain: 0.51, pan: 0.6 },
    { sound: "keyboard-key", at: 542, gain: 0.66 },
  ],
  variable: [
    { sound: "laptop-key", at: 396, gain: 0.27, pan: -0.6 },
    { sound: "laptop-key", at: 396, gain: 0.27, pan: 0.6 },
    { sound: "typewriter-key", at: 612, gain: 0.69 },
  ],
  bold: [
    { sound: "typewriter-key", at: 243, gain: 0.57, weight: 0.9 },
    { sound: "keyboard-key", at: 243, gain: 0.25, weight: 0.8 },
  ],
  italic: [
    { sound: "typewriter-key", at: 171, gain: 0.38, rate: 1.18, pan: -0.5, weight: -0.5 },
    { sound: "typewriter-key", at: 396, gain: 0.76, rate: 1.08, pan: 0.4, weight: -0.5 },
  ],
  underline: [
    { sound: "typewriter-key", at: 387, gain: 0.7 },
    { sound: "pencil-long", at: 330, gain: 0.24, from: -0.6, pan: 0.6 },
    { sound: "card-place", at: 576, gain: 0.64, weight: 0.6 },
  ],
  strikethrough: [
    { sound: "pencil-long", at: 342, gain: 0.49, from: -0.7, pan: 0.7 },
    { sound: "typewriter-key", at: 486, gain: 0.73 },
  ],
  type: [
    { sound: "typewriter-key", at: 396, gain: 0.68 },
    { sound: "card-place", at: 396, gain: 0.4 },
  ],
  quote: [
    { sound: "paper-flick", at: 387, gain: 0.55, pan: -0.5, weight: -0.4 },
    { sound: "paper-flick", at: 467, gain: 0.55, pan: 0.5, weight: -0.4 },
    { sound: "card-place", at: 576, gain: 0.52, pan: -0.5 },
    { sound: "card-place", at: 656, gain: 0.41, pan: 0.5 },
  ],
  terminal: [
    { sound: "keyboard-key", at: 396, gain: 0.54, pan: -0.4 },
    { sound: "laptop-key", at: 442, gain: 0.31, pan: 0.4 },
  ],

  /* Mind, hands and medicine */
  brain: [
    { sound: "wood-knock", at: 396, gain: 0.57, pan: -0.5 },
    { sound: "clave", at: 420, gain: 0.26, pan: 0.5 },
    { sound: "wood-knock", at: 530, gain: 0.29, pan: -0.5 },
    { sound: "clave", at: 620, gain: 0.16, pan: 0.5 },
  ],
  "first-aid-kit": [
    { sound: "metal-latch", at: 576, gain: 0.64 },
    { sound: "book-cover", at: 576, gain: 0.31, weight: 0.5 },
    { sound: "metal-latch", at: 387, gain: 0.19, rate: 1.2, pan: -0.3 },
  ],
  fingerprint: [
    { sound: "knuckle-crack", at: 342, gain: 0.69 },
    { sound: "metal-latch", at: 396, gain: 0.5, weight: -0.3 },
  ],
  pill: [
    { sound: "bubble-wrap", at: 330, gain: 0.48 },
    { sound: "dice-roll", at: 530, gain: 0.35, rate: 1.3, pan: 0.3 },
  ],
  syringe: [
    { sound: "pen-click", at: 324, gain: 0.81 },
    { sound: "metal-click", at: 396, gain: 0.18 },
    { sound: "pen-click", at: 630, gain: 0.65, rate: 0.9, weight: 0.6 },
  ],
  thermometer: [
    { sound: "window-tap", at: 184, gain: 0.46, rate: 1.1, weight: 0.6 },
    { sound: "window-tap", at: 304, gain: 0.53, rate: 1.1 },
    { sound: "window-tap", at: 396, gain: 0.76, rate: 1.1, weight: -0.7 },
  ],

  /* The bin */
  trash: [
    { sound: "paper-crumple", at: 324, gain: 0.27, from: 0.3, pan: 0 },
    { sound: "lid-open", at: 630, gain: 0.56, weight: 0.3 },
    { sound: "lid-shut", at: 846, gain: 0.2 },
  ],

  /* Handles */
  sliders: [
    { sound: "lever", at: 396, gain: 0.53, rate: 1.1, from: 0.5, pan: -0.6 },
    { sound: "lever", at: 456, gain: 0.67, from: -0.5, pan: 0.6 },
  ],
  filter: [
    { sound: "card-lay", at: 396, gain: 0.44, weight: -0.8 },
    { sound: "card-lay", at: 456, gain: 0.44 },
    { sound: "wood-knock", at: 507, gain: 0.45, weight: 0.8 },
  ],
  "grip-vertical": [
    { sound: "card-place", at: 396, gain: 0.76, pan: -0.4 },
    { sound: "card-snap", at: 396, gain: 0.78, pan: 0.4 },
    { sound: "wood-knock", at: 171, gain: 0.18 },
  ],
  more: [
    { sound: "wood-knock", at: 350, gain: 0.51, rate: 1.1, pan: -0.7 },
    { sound: "wood-knock", at: 440, gain: 0.51, rate: 1.1 },
    { sound: "wood-knock", at: 580, gain: 0.63, rate: 1.1, pan: 0.7 },
  ],
  "app-window": [
    { sound: "book-cover", at: 630, gain: 0.54, weight: 0.4 },
    { sound: "card-place", at: 324, gain: 0.6, pan: -0.4, weight: -0.5 },
  ],

  /* Files and paper */
  file: [
    { sound: "paper-flick", at: 378, gain: 0.73 },
    { sound: "card-place", at: 486, gain: 0.66 },
  ],
  "file-text": [
    { sound: "pencil-quick", at: 342, gain: 0.51, from: -0.5, pan: 0.4 },
    { sound: "pencil-firm", at: 462, gain: 0.51, from: -0.5, pan: 0.3 },
    { sound: "paper-flick", at: 378, gain: 0.4 },
  ],
  "file-code": [
    { sound: "paper-flick", at: 378, gain: 0.4 },
    { sound: "keyboard-key", at: 378, gain: 0.42, rate: 1.1, pan: -0.4 },
    { sound: "keyboard-key", at: 378, gain: 0.3, rate: 1.04, pan: 0.4 },
  ],
  copy: [
    { sound: "page-turn", at: 396, gain: 1.0, pan: -0.3 },
    { sound: "page-turn", at: 594, gain: 0.52, rate: 1.08, pan: 0.4 },
  ],
  clipboard: [
    { sound: "clip-snap", at: 576, gain: 0.71 },
    { sound: "page-turn", at: 387, gain: 0.6 },
    { sound: "clip-snap", at: 699, gain: 0.21 },
  ],
  receipt: [
    { sound: "paper-rip", at: 402, gain: 0.47 },
    { sound: "paper-rip", at: 502, gain: 0.33, weight: 0.5 },
  ],
  certificate: [
    { sound: "stapler", at: 630, gain: 0.58 },
    { sound: "book-down", at: 630, gain: 0.25 },
    { sound: "paper-flick", at: 324, gain: 0.32 },
  ],
  ticket: [
    { sound: "paper-rip", at: 330, gain: 0.48, from: -0.4, pan: 0.4 },
    { sound: "paper-flick", at: 530, gain: 0.39, pan: 0.4 },
  ],
  "book-open": [
    { sound: "page-turn", at: 396, gain: 0.89, from: -0.3, pan: 0.7 },
    { sound: "book-cover", at: 396, gain: 0.2, weight: 0.5 },
  ],
  library: [
    { sound: "book-down", at: 330, gain: 0.57, pan: -0.5 },
    { sound: "book-cover", at: 530, gain: 0.46, pan: 0.5 },
  ],
  map: [
    { sound: "page-over", at: 396, gain: 0.9, from: -0.6, pan: 0.6 },
    { sound: "paper-flick", at: 171, gain: 0.29, pan: -0.5 },
  ],
  "swatch-book": [
    { sound: "cards-riffle", at: 330, gain: 0.57, rate: 1.3, from: -0.5, pan: 0.6 },
    { sound: "card-lay", at: 530, gain: 0.33, pan: 0.5 },
  ],
  bookmark: [
    { sound: "book-down", at: 576, gain: 0.55, weight: 0.3 },
    { sound: "paper-flick", at: 387, gain: 0.42, weight: -0.5 },
    { sound: "book-down", at: 792, gain: 0.14 },
  ],
  "id-card": [
    { sound: "card-slide", at: 330, gain: 0.77, from: -0.5, pan: 0.2 },
    { sound: "clip-snap", at: 530, gain: 0.4, pan: 0.2 },
  ],

  /* Folders and cases */
  folder: [
    { sound: "book-cover", at: 396, gain: 0.5 },
    { sound: "page-turn", at: 396, gain: 0.45, rate: 0.9, pan: 0.3 },
  ],
  "folder-open": [
    { sound: "page-turn", at: 396, gain: 0.89, from: -0.3, pan: 0.5, weight: -0.6 },
    { sound: "book-cover", at: 478, gain: 0.25, weight: 0.4 },
  ],
  briefcase: [
    { sound: "book-cover", at: 576, gain: 0.5, weight: 0.4 },
    { sound: "belt-buckle", at: 576, gain: 0.4 },
    { sound: "belt-buckle", at: 387, gain: 0.2 },
  ],
  toolbox: [
    { sound: "weight-down", at: 576, gain: 0.34 },
    { sound: "metal-latch", at: 576, gain: 0.47 },
    { sound: "metal-click", at: 387, gain: 0.25, pan: -0.4 },
    { sound: "metal-click", at: 657, gain: 0.29, pan: 0.4 },
  ],

  /* Pens and paint */
  pencil: [
    { sound: "pencil-short", at: 207, gain: 0.36, pan: -0.5 },
    { sound: "pencil-long", at: 342, gain: 0.54, from: -0.2, pan: 0.3 },
    { sound: "pencil-firm", at: 477, gain: 0.5, from: 0.2, pan: 0.6 },
  ],
  "square-pen": [
    { sound: "pencil-short", at: 171, gain: 0.2, pan: -0.4 },
    { sound: "pencil-firm", at: 396, gain: 0.63, from: -0.2, pan: 0.5 },
    { sound: "wood-knock", at: 396, gain: 0.19, weight: 0.5 },
  ],
  "paint-roller": [
    { sound: "marker-board", at: 330, gain: 0.86, from: -0.7, pan: 0.3 },
    { sound: "marker-board", at: 530, gain: 0.69, rate: 0.95, from: 0.3, pan: -0.5 },
    { sound: "marker-board", at: 710, gain: 0.34, from: -0.3, pan: 0.2 },
  ],
  palette: [
    { sound: "marker-line", at: 330, gain: 0.43, pan: -0.5 },
    { sound: "marker-line", at: 530, gain: 0.26, rate: 1.08, pan: 0.5 },
    { sound: "wood-knock", at: 396, gain: 0.2, pan: -0.2 },
  ],
  ruler: [
    { sound: "wood-knock", at: 330, gain: 0.69, rate: 1.1, pan: -0.5 },
    { sound: "wood-knock", at: 530, gain: 0.48, rate: 1.15, pan: 0.5 },
    { sound: "pencil-quick", at: 530, gain: 0.24 },
  ],

  /* Ringing and calling */
  megaphone: [
    { sound: "hands-clap", at: 330, gain: 0.78, from: -0.3, pan: 0.5 },
    { sound: "hands-clap", at: 466, gain: 0.54, rate: 1.06, pan: 0.6 },
    { sound: "hands-clap", at: 530, gain: 0.39, pan: 0.8 },
  ],
  phone: [
    { sound: "phone-bell", at: 150, gain: 0.22, pan: -0.4 },
    { sound: "phone-bell", at: 230, gain: 0.18, pan: 0.4 },
    { sound: "phone-bell", at: 310, gain: 0.18, pan: -0.4 },
    { sound: "phone-bell", at: 690, gain: 0.15, pan: 0.4 },
    { sound: "phone-bell", at: 770, gain: 0.13, pan: -0.3 },
  ],
  smartphone: [
    { sound: "phone-buzz", at: 150, gain: 0.15, pan: -0.3 },
    { sound: "phone-buzz", at: 230, gain: 0.12, pan: 0.3 },
    { sound: "phone-buzz", at: 310, gain: 0.13, pan: -0.3 },
    { sound: "phone-buzz", at: 690, gain: 0.1, pan: 0.3 },
    { sound: "phone-buzz", at: 770, gain: 0.073 },
  ],
  smile: [
    { sound: "person-giggle", at: 184, gain: 0.33 },
    { sound: "person-giggle", at: 304, gain: 0.2, rate: 1.05 },
    { sound: "person-giggle", at: 424, gain: 0.2, rate: 0.95 },
  ],
  runner: [
    { sound: "step-tile", at: 171, gain: 0.44, pan: -0.7 },
    { sound: "step-tile", at: 396, gain: 0.74 },
    { sound: "step-tile", at: 594, gain: 0.37, rate: 1.05, pan: 0.7 },
  ],
  accessibility: [
    { sound: "wheel-spin", at: 180, gain: 0.37, from: -0.4, pan: 0.5 },
    { sound: "step-tile", at: 396, gain: 0.55 },
  ],
  bot: [
    { sound: "relay-click", at: 152, gain: 0.3 },
    { sound: "metal-click", at: 218, gain: 0.41, pan: -0.5 },
    { sound: "metal-click", at: 396, gain: 0.73, pan: 0.5 },
    { sound: "relay-click", at: 578, gain: 0.3 },
  ],

  /* Machines */
  monitor: [
    { sound: "window-tap", at: 243, gain: 0.52 },
    { sound: "power-switch", at: 243, gain: 0.33, weight: 0.4 },
  ],
  laptop: [
    { sound: "book-cover", at: 324, gain: 0.64, rate: 1.1, weight: -0.4 },
    { sound: "laptop-key", at: 630, gain: 0.48, weight: 0.4 },
    { sound: "laptop-key", at: 846, gain: 0.19 },
  ],
  tablet: [
    { sound: "window-tap", at: 330, gain: 0.56, rate: 1.05, pan: -0.4 },
    { sound: "window-tap", at: 530, gain: 0.31, rate: 1.1, pan: 0.4 },
    { sound: "card-lay", at: 330, gain: 0.28 },
  ],
  printer: [
    { sound: "printer-feed", at: 396, gain: 0.34 },
    { sound: "card-lay", at: 594, gain: 0.32, weight: -0.5 },
  ],
  cpu: [
    { sound: "relay-click", at: 390, gain: 0.33, pan: -0.5 },
    { sound: "relay-click", at: 612, gain: 0.55, pan: 0.1 },
    { sound: "relay-click", at: 454, gain: 0.22, pan: 0.5 },
  ],
  server: [
    { sound: "panel-switch", at: 396, gain: 0.55, weight: -0.5 },
    { sound: "panel-switch", at: 456, gain: 0.69, rate: 0.94, weight: 0.6 },
  ],
  database: [
    { sound: "weight-down", at: 243, gain: 0.41, rate: 1.1 },
    { sound: "panel-switch", at: 243, gain: 0.34 },
  ],
  "hard-drive": [
    { sound: "disk-spin", at: 243, gain: 0.67 },
    { sound: "relay-click", at: 396, gain: 0.47, pan: 0.4 },
  ],
  save: [
    { sound: "lever", at: 218, gain: 0.43, pan: -0.3 },
    { sound: "door-latch", at: 516, gain: 0.4 },
    { sound: "lever", at: 456, gain: 0.43 },
  ],
  "qr-code": [
    { sound: "card-lay", at: 396, gain: 0.41, pan: -0.6, weight: -0.5 },
    { sound: "card-snap", at: 456, gain: 0.79, pan: 0.6, weight: -0.5 },
    { sound: "wood-knock", at: 516, gain: 0.48, rate: 1.1, pan: -0.6, weight: 0.5 },
    { sound: "card-lay", at: 626, gain: 0.59, pan: 0.6, weight: 0.5 },
  ],
  zap: [
    { sound: "gas-ignite", at: 396, gain: 0.56, weight: -0.3 },
    { sound: "lighter-spark", at: 171, gain: 0.28 },
    { sound: "table-knock", at: 396, gain: 0.2 },
  ],
  plug: [
    { sound: "power-switch", at: 396, gain: 0.75, from: -0.5, pan: 0.2 },
    { sound: "wood-knock", at: 396, gain: 0.24, pan: 0.2 },
    { sound: "power-switch", at: 594, gain: 0.26, rate: 1.1 },
  ],
  "plug-sparkle": [
    { sound: "power-switch", at: 406, gain: 0.81, from: -0.5, pan: 0.2 },
    { sound: "lighter-spark", at: 692, gain: 0.34, pan: 0.4 },
    { sound: "lighter-spark", at: 854, gain: 0.23, pan: 0.6 },
  ],
  lamp: [
    { sound: "lamp-switch", at: 396, gain: 0.6 },
    { sound: "metal-click", at: 330, gain: 0.25, pan: -0.3 },
    { sound: "lamp-switch", at: 594, gain: 0.24, rate: 1.1 },
  ],
  wifi: [
    { sound: "clock-tick", at: 387, gain: 0.32 },
    { sound: "clock-tick", at: 476, gain: 0.37, weight: -0.4 },
    { sound: "clock-tick", at: 606, gain: 0.46, weight: -0.8 },
    { sound: "wood-knock", at: 576, gain: 0.16 },
  ],
  settings: [
    { sound: "wrench-click", at: 253, gain: 0.27, pan: -0.4 },
    { sound: "wrench-click", at: 303, gain: 0.32, rate: 1.03 },
    { sound: "wrench-click", at: 353, gain: 0.37, pan: 0.4 },
    { sound: "wrench-click", at: 421, gain: 0.43, rate: 0.97 },
    { sound: "metal-latch", at: 476, gain: 0.73, rate: 1.05 },
    { sound: "metal-latch", at: 602, gain: 0.2, rate: 1.008 },
  ],
  gauge: [
    { sound: "clock-tick", at: 330, gain: 0.62, from: -0.5, pan: 0.3 },
    { sound: "clock-tick", at: 530, gain: 0.43, pan: 0.4 },
    { sound: "clock-tick", at: 710, gain: 0.25, pan: 0.1 },
    { sound: "wood-knock", at: 130, gain: 0.22, pan: -0.5 },
  ],

  /* Look and see */
  eye: [
    { sound: "window-tap", at: 396, gain: 0.68, rate: 1.1, weight: -0.4 },
    { sound: "pen-cap", at: 396, gain: 0.55 },
  ],
  "eye-off": [
    { sound: "pencil-long", at: 342, gain: 0.51, from: -0.5, pan: 0.5 },
    { sound: "book-cover", at: 496, gain: 0.51, weight: 0.5 },
  ],
  search: [
    { sound: "page-turn", at: 320, gain: 0.4, rate: 1.1 },
    { sound: "window-tap", at: 450, gain: 0.62 },
    { sound: "window-tap", at: 581, gain: 0.17, rate: 0.96 },
  ],
  locate: [
    { sound: "clock-tick", at: 326, gain: 0.22, pan: -0.6 },
    { sound: "clock-tick", at: 390, gain: 0.27, pan: 0.6 },
    { sound: "clock-tick", at: 454, gain: 0.33, pan: -0.3 },
    { sound: "window-tap", at: 612, gain: 0.63 },
  ],
  target: [
    { sound: "dart-hit", at: 446, gain: 0.51 },
    { sound: "wood-knock", at: 396, gain: 0.25 },
    { sound: "dart-hit", at: 496, gain: 0.15, rate: 1.2 },
  ],
  image: [
    { sound: "wood-knock", at: 330, gain: 0.63, pan: -0.4 },
    { sound: "wheels-roll", at: 420, gain: 0.18, rate: 1.3, from: -0.4, pan: 0.4 },
    { sound: "wood-knock", at: 530, gain: 0.38, rate: 1.1, pan: 0.4 },
  ],
  camera: [
    { sound: "shutter-open", at: 379, gain: 0.67 },
    { sound: "shutter-close", at: 594, gain: 0.31 },
  ],
  video: [
    { sound: "shutter-close", at: 396, gain: 0.47 },
    { sound: "ratchet", at: 171, gain: 0.44, pan: -0.4 },
    { sound: "ratchet", at: 594, gain: 0.35, pan: 0.4 },
  ],
  sunglasses: [
    { sound: "clip-snap", at: 576, gain: 0.71 },
    { sound: "pen-cap", at: 387, gain: 0.55, pan: -0.4 },
    { sound: "clip-snap", at: 792, gain: 0.24, pan: 0.4 },
  ],

  /* Sound and music */
  volume: [
    { sound: "bongo", at: 396, gain: 0.3, pan: -0.3 },
    { sound: "bongo", at: 456, gain: 0.4, pan: 0.2 },
    { sound: "bongo", at: 526, gain: 0.5, pan: 0.7 },
  ],
  "volume-off": [
    { sound: "bongo", at: 396, gain: 0.35, hold: 90 },
    { sound: "heavy-switch", at: 612, gain: 0.46 },
  ],
  mic: [
    { sound: "bongo", at: 576, gain: 0.67, rate: 1.3 },
    { sound: "metal-click", at: 387, gain: 0.23 },
    { sound: "bongo", at: 792, gain: 0.2, rate: 1.3 },
  ],
  music: [
    { sound: "string-pluck", at: 576, gain: 0.27, pan: -0.5 },
    { sound: "string-pluck", at: 626, gain: 0.22, rate: 0.9, pan: 0.5 },
  ],
  headphones: [
    { sound: "rim-click", at: 342, gain: 0.36, pan: -0.8 },
    { sound: "rim-click", at: 342, gain: 0.29, rate: 1.05, pan: 0.8 },
    { sound: "tom-drum", at: 703, gain: 0.2 },
  ],
  vinyl: [
    { sound: "record-scratch", at: 326, gain: 0.38, from: -0.4, pan: 0.4 },
    { sound: "record-scratch", at: 454, gain: 0.27, rate: 0.9, from: 0.4, pan: -0.4 },
    { sound: "rim-click", at: 612, gain: 0.29 },
  ],
  drum: [
    { sound: "snare-drum", at: 342, gain: 0.51, pan: -0.3 },
    { sound: "tom-drum", at: 342, gain: 0.22 },
    { sound: "snare-drum", at: 703, gain: 0.28, pan: 0.3 },
    { sound: "tom-drum", at: 703, gain: 0.16 },
  ],
  guitar: [
    { sound: "string-pluck", at: 184, gain: 0.25, pan: -0.4 },
    { sound: "string-pluck", at: 194, gain: 0.2, rate: 1.26 },
    { sound: "string-pluck", at: 204, gain: 0.2, rate: 1.5, pan: 0.3 },
    { sound: "string-pluck", at: 424, gain: 0.087, pan: 0.4 },
  ],
  piano: [
    { sound: "piano-note", at: 396, gain: 0.21, pan: -0.5 },
    { sound: "piano-note", at: 471, gain: 0.13, rate: 1.26 },
    { sound: "piano-note", at: 546, gain: 0.17, pan: 0.5 },
  ],

  /* Weather and garden */
  cloud: [
    { sound: "cloth-rustle", at: 330, gain: 0.56, rate: 0.95, from: -0.6, pan: 0.2 },
    { sound: "cloth-rustle", at: 580, gain: 0.42, from: 0.2, pan: 0.6 },
  ],
  "cloud-rain": [
    { sound: "rain-roof", at: 432, gain: 0.25, pan: -0.1 },
    { sound: "water-drop", at: 432, gain: 0.54, rate: 0.95, pan: 0.5 },
    { sound: "water-plop", at: 648, gain: 0.25, rate: 1.15, pan: -0.5 },
  ],
  "cloud-sun": [
    { sound: "bird-chirp", at: 396, gain: 0.3, pan: 0.5 },
    { sound: "cloth-rustle", at: 330, gain: 0.33, from: -0.6, pan: 0.1 },
    { sound: "bird-chirp", at: 594, gain: 0.15, rate: 1.08, pan: 0.5 },
  ],
  sun: [
    { sound: "bird-chirp", at: 326, gain: 0.36, rate: 0.95, pan: -0.5 },
    { sound: "bird-chirp", at: 454, gain: 0.25, rate: 1.05, pan: 0.5 },
    { sound: "bird-chirp", at: 612, gain: 0.29 },
    { sound: "bird-chirp", at: 774, gain: 0.15, rate: 1.02, pan: 0.2 },
  ],
  moon: [
    { sound: "owl-hoot", at: 330, gain: 0.23, pan: -0.2 },
    { sound: "owl-hoot", at: 534, gain: 0.14, rate: 0.96, pan: 0.1 },
    { sound: "glass-tap", at: 692, gain: 0.17, rate: 1.3, pan: 0.7 },
  ],
  snowflake: [
    { sound: "ice-cubes", at: 612, gain: 0.67 },
    { sound: "snow-step", at: 390, gain: 0.31, from: -0.5, pan: 0.5 },
  ],
  droplet: [
    { sound: "water-drop", at: 576, gain: 0.51, rate: 0.85, weight: 0.3 },
    { sound: "water-drop", at: 387, gain: 0.15, rate: 1.1 },
    { sound: "water-drop", at: 792, gain: 0.15, rate: 0.9 },
  ],
  umbrella: [
    { sound: "flag-flap", at: 396, gain: 0.62, weight: -0.3 },
    { sound: "clip-snap", at: 396, gain: 0.37 },
    { sound: "flag-flap", at: 594, gain: 0.31, rate: 1.1 },
  ],
  leaf: [
    { sound: "leaves-rustle", at: 330, gain: 0.34, rate: 1.1, from: -0.7, pan: 0.2 },
    { sound: "leaves-rustle", at: 530, gain: 0.2, rate: 1.2, from: 0.2, pan: 0.7 },
  ],
  tree: [
    { sound: "leaves-rustle", at: 330, gain: 0.32, rate: 0.9, pan: -0.6 },
    { sound: "leaves-rustle", at: 530, gain: 0.26, pan: 0.6 },
    { sound: "bed-creak", at: 330, gain: 0.17 },
  ],
  flower: [
    { sound: "leaves-rustle", at: 390, gain: 0.17, rate: 1.3, pan: -0.4 },
    { sound: "cloth-rustle", at: 612, gain: 0.46, rate: 1.2, weight: -0.5 },
    { sound: "leaves-rustle", at: 612, gain: 0.17, rate: 1.25, pan: 0.4 },
  ],

  /* Money and shops */
  "dollar-sign": [
    { sound: "coin", at: 190, gain: 0.23, pan: -0.4 },
    { sound: "coin", at: 276, gain: 0.2, rate: 1.1, pan: 0.4 },
    { sound: "coin", at: 561, gain: 0.26, rate: 1.1, pan: -0.3 },
    { sound: "coin", at: 608, gain: 0.66 },
    { sound: "coin", at: 836, gain: 0.23, rate: 1.05, pan: 0.3 },
  ],
  coins: [
    { sound: "coins-handful", at: 409, gain: 0.54, pan: -0.5 },
    { sound: "coins-settle", at: 722, gain: 0.74, pan: 0.5 },
    { sound: "coin", at: 276, gain: 0.25, rate: 1.1, pan: 0.3 },
  ],
  banknote: [
    { sound: "paper-flick", at: 330, gain: 0.73, from: -0.6, pan: 0.2 },
    { sound: "paper-flick", at: 530, gain: 0.51, rate: 1.08, from: -0.2, pan: 0.6 },
  ],
  wallet: [
    { sound: "leather-strap", at: 387, gain: 0.49 },
    { sound: "coins-settle", at: 576, gain: 0.76 },
    { sound: "book-cover", at: 576, gain: 0.2 },
  ],
  "credit-card": [
    { sound: "card-slide", at: 396, gain: 0.71, rate: 1.1, from: -0.5, pan: 0.6 },
    { sound: "lever", at: 396, gain: 0.39, pan: 0.4 },
  ],
  "shopping-bag": [
    { sound: "bag-crinkle", at: 330, gain: 0.83, pan: -0.5 },
    { sound: "bag-crinkle", at: 530, gain: 0.58, rate: 1.08, pan: 0.5 },
  ],
  "shopping-cart": [
    { sound: "wheels-roll", at: 396, gain: 0.33, from: -0.6, pan: 0.6 },
    { sound: "metal-click", at: 441, gain: 0.33, rate: 1.3, pan: 0.5 },
  ],
  handbag: [
    { sound: "leather-strap", at: 330, gain: 0.76, pan: -0.5 },
    { sound: "belt-buckle", at: 330, gain: 0.36 },
    { sound: "leather-strap", at: 530, gain: 0.49, rate: 1.08, pan: 0.5 },
  ],
  store: [
    { sound: "register-open", at: 396, gain: 0.54 },
    { sound: "flag-flap", at: 171, gain: 0.26 },
  ],
  tag: [
    { sound: "card-slide", at: 330, gain: 0.77, from: 0.2, pan: -0.5 },
    { sound: "metal-click", at: 530, gain: 0.45, pan: 0.4 },
  ],
  package: [
    { sound: "book-pile", at: 576, gain: 0.65, weight: 0.4 },
    { sound: "card-lay", at: 387, gain: 0.19 },
    { sound: "book-pile", at: 792, gain: 0.2 },
  ],
  box: [
    { sound: "book-cover", at: 576, gain: 0.41, weight: 0.6 },
    { sound: "wood-knock", at: 576, gain: 0.28 },
    { sound: "drawer-shut", at: 792, gain: 0.11 },
  ],
  gift: [
    { sound: "paper-crumple", at: 324, gain: 0.34, rate: 1.1, pan: -0.3 },
    { sound: "book-cover", at: 630, gain: 0.57 },
    { sound: "paper-crumple", at: 846, gain: 0.2, rate: 1.2, pan: 0.3 },
  ],

  /* Charts */
  "bar-chart": [
    { sound: "clave", at: 396, gain: 0.28, pan: -0.6, weight: 0.3 },
    { sound: "clave", at: 456, gain: 0.4 },
    { sound: "clave", at: 516, gain: 0.32, pan: 0.6, weight: -0.5 },
  ],
  "line-chart": [
    { sound: "pencil-long", at: 342, gain: 0.53, from: -0.7, pan: 0.5 },
    { sound: "clave", at: 476, gain: 0.49, pan: 0.6, weight: -0.4 },
  ],
  "pie-chart": [
    { sound: "knife-cut", at: 396, gain: 0.76, from: -0.2, pan: 0.5 },
    { sound: "wood-knock", at: 396, gain: 0.28 },
  ],
  "trending-up": [
    { sound: "pencil-firm", at: 396, gain: 0.82, from: -0.5, pan: 0.7, weight: -0.8 },
    { sound: "wood-knock", at: 171, gain: 0.29, pan: -0.5 },
  ],
  "trending-down": [
    { sound: "pencil-firm", at: 396, gain: 0.45, from: -0.5, pan: 0.6, weight: 0.6 },
    { sound: "table-knock", at: 396, gain: 0.3, pan: 0.6, weight: 0.6 },
  ],

  /* Places */
  home: [
    { sound: "table-knock", at: 576, gain: 0.48 },
    { sound: "door-latch", at: 792, gain: 0.12 },
  ],
  building: [
    { sound: "step-concrete", at: 396, gain: 0.52, weight: 0.5 },
    { sound: "step-concrete", at: 436, gain: 0.41, rate: 0.94, pan: 0.3 },
    { sound: "step-concrete", at: 594, gain: 0.2 },
  ],
  landmark: [
    { sound: "gavel", at: 243, gain: 0.5, weight: 0.4 },
    { sound: "gavel", at: 243, gain: 0.25, rate: 0.8 },
  ],
  school: [
    { sound: "soft-ding", at: 243, gain: 0.27, rate: 1.5 },
    { sound: "soft-ding", at: 330, gain: 0.44, rate: 1.5, pan: -0.4 },
    { sound: "soft-ding", at: 530, gain: 0.22, rate: 1.5, pan: 0.4 },
  ],
  "map-pin": [
    { sound: "dart-hit", at: 576, gain: 0.47, weight: 0.3 },
    { sound: "dart-hit", at: 792, gain: 0.14 },
    { sound: "page-turn", at: 576, gain: 0.35 },
  ],
  globe: [
    { sound: "wheels-roll", at: 396, gain: 0.32, rate: 1.15, from: -0.7, pan: 0.7 },
    { sound: "wood-knock", at: 396, gain: 0.23 },
  ],
  navigation: [
    { sound: "clock-tick", at: 396, gain: 0.56, from: -0.3, pan: 0.5 },
    { sound: "window-tap", at: 396, gain: 0.26 },
    { sound: "clock-tick", at: 594, gain: 0.28, pan: 0.2 },
  ],
  flag: [
    { sound: "flag-flap", at: 330, gain: 0.61, from: -0.5, pan: 0.3 },
    { sound: "flag-flap", at: 530, gain: 0.43, rate: 1.06, from: 0.3, pan: -0.4 },
    { sound: "flag-flap", at: 710, gain: 0.24, from: -0.2, pan: 0.4 },
  ],

  /* On the way */
  car: [{ sound: "engine-start", at: 576, gain: 0.45, from: -0.7, pan: 0.7 }],
  truck: [
    { sound: "engine-diesel", at: 396, gain: 0.43, from: -0.7, pan: 0.6 },
    { sound: "door-latch", at: 441, gain: 0.17, pan: -0.5 },
  ],
  plane: [
    { sound: "soft-ding", at: 396, gain: 0.36, rate: 1.05, pan: 0.2 },
    { sound: "clip-snap", at: 396, gain: 0.35, pan: -0.3 },
    { sound: "wheels-roll", at: 396, gain: 0.21, rate: 1.2, from: -0.6, pan: 0.8, weight: -0.6 },
  ],
  rocket: [
    { sound: "match-strike", at: 171, gain: 0.25 },
    { sound: "weight-down", at: 396, gain: 0.44 },
    { sound: "match-strike", at: 436, gain: 0.22, rate: 1.1, weight: -0.5 },
    { sound: "weight-down", at: 594, gain: 0.12, rate: 0.96 },
  ],

  /* Time */
  clock: [
    { sound: "clock-escape", at: 130, gain: 0.23, pan: 0.3 },
    { sound: "clock-escape", at: 330, gain: 0.45, pan: -0.3 },
    { sound: "clock-escape", at: 530, gain: 0.34, rate: 0.94, pan: 0.3 },
    { sound: "clock-escape", at: 710, gain: 0.18, pan: -0.2 },
  ],
  calendar: [
    { sound: "page-over", at: 387, gain: 0.82 },
    { sound: "card-lay", at: 447, gain: 0.3, pan: -0.3 },
    { sound: "wood-knock", at: 548, gain: 0.3 },
    { sound: "card-place", at: 636, gain: 0.39, pan: 0.3 },
  ],

  /* Joined things */
  link: [
    { sound: "metal-click", at: 396, gain: 0.48, from: -0.6, pan: 0 },
    { sound: "metal-click", at: 396, gain: 0.48, rate: 1.1, from: 0.6, pan: 0 },
    { sound: "clip-snap", at: 594, gain: 0.3 },
  ],
  paperclip: [
    { sound: "clip-snap", at: 396, gain: 0.59 },
    { sound: "page-turn", at: 396, gain: 0.61, pan: 0.3 },
  ],
  pin: [
    { sound: "dart-hit", at: 630, gain: 0.48 },
    { sound: "table-knock", at: 630, gain: 0.17 },
    { sound: "card-place", at: 324, gain: 0.37, weight: -0.5 },
  ],
  puzzle: [
    { sound: "clip-snap", at: 630, gain: 0.63 },
    { sound: "wood-knock", at: 630, gain: 0.34 },
    { sound: "card-place", at: 324, gain: 0.45, pan: 0.5 },
  ],
  blocks: [
    { sound: "wood-knock", at: 396, gain: 0.69, pan: 0.5 },
    { sound: "table-knock", at: 594, gain: 0.31, pan: -0.4 },
  ],
  layers: [
    { sound: "card-lay", at: 387, gain: 0.37, rate: 1.05, weight: -0.8 },
    { sound: "card-snap", at: 508, gain: 0.62 },
    { sound: "book-cover", at: 576, gain: 0.48, weight: 0.6 },
  ],
  shapes: [
    { sound: "wood-knock", at: 486, gain: 0.51, rate: 1.2, pan: 0.5 },
    { sound: "table-knock", at: 576, gain: 0.44, pan: -0.5 },
    { sound: "clave", at: 760, gain: 0.2 },
  ],
  atom: [
    { sound: "chips-touch", at: 342, gain: 0.58, pan: -0.6 },
    { sound: "chips-touch", at: 454, gain: 0.49, rate: 1.05, pan: 0.6 },
    { sound: "chips-touch", at: 612, gain: 0.97 },
  ],

  /* Kitchen */
  coffee: [
    { sound: "plate-set", at: 576, gain: 0.43 },
    { sound: "spoon-cup", at: 387, gain: 0.36, pan: 0.3 },
    { sound: "plate-set", at: 792, gain: 0.15, rate: 1.06 },
  ],
  tea: [
    { sound: "spoon-cup", at: 396, gain: 1.1, pan: -0.3 },
    { sound: "spoon-cup", at: 594, gain: 0.57, rate: 1.08, pan: 0.3 },
    { sound: "water-plop", at: 396, gain: 0.11 },
  ],
  wine: [
    { sound: "glasses-touch", at: 330, gain: 0.37, pan: -0.3 },
    { sound: "water-plop", at: 330, gain: 0.16 },
    { sound: "glasses-touch", at: 530, gain: 0.17, rate: 1.05, pan: 0.3 },
  ],
  utensils: [
    { sound: "fork-plate", at: 396, gain: 0.33, pan: -0.5 },
    { sound: "knife-cut", at: 396, gain: 0.38, pan: 0.5 },
  ],
  pizza: [
    { sound: "knife-cut", at: 396, gain: 0.6, rate: 0.9, from: -0.4, pan: 0.4 },
    { sound: "plate-set", at: 396, gain: 0.19 },
  ],
  burger: [
    { sound: "apple-bite", at: 396, gain: 0.59, rate: 0.9 },
    { sound: "bag-crinkle", at: 436, gain: 0.43 },
  ],
  cake: [
    { sound: "match-strike", at: 330, gain: 0.57 },
    { sound: "plate-set", at: 243, gain: 0.26 },
    { sound: "plate-set", at: 530, gain: 0.2, rate: 1.05 },
  ],
  apple: [
    { sound: "apple-bite", at: 387, gain: 0.73, rate: 1.1 },
    { sound: "ball-bounce", at: 576, gain: 0.67 },
  ],
  "chef-hat": [
    { sound: "pot-lid", at: 396, gain: 0.45 },
    { sound: "cloth-pat", at: 396, gain: 0.41 },
  ],

  /* Home */
  bed: [
    { sound: "bed-creak", at: 243, gain: 0.6 },
    { sound: "sofa-sit", at: 427, gain: 0.24, pan: 0.3 },
    { sound: "bed-creak", at: 616, gain: 0.24, rate: 1.1, pan: -0.3 },
  ],
  sofa: [
    { sound: "sofa-sit", at: 243, gain: 0.3 },
    { sound: "bed-creak", at: 243, gain: 0.14, rate: 0.9 },
  ],
  armchair: [
    { sound: "sofa-sit", at: 243, gain: 0.32, rate: 1.15 },
    { sound: "wood-knock", at: 243, gain: 0.25 },
    { sound: "leather-grab", at: 243, gain: 0.2 },
  ],
  desk: [
    { sound: "drawer-wood", at: 324, gain: 0.28, rate: 1.1, pan: -0.3 },
    { sound: "drawer-shut", at: 630, gain: 0.49, pan: 0.3 },
  ],
  bathtub: [
    { sound: "water-plop", at: 243, gain: 0.39 },
    { sound: "water-plop", at: 330, gain: 0.2, rate: 1.1, pan: -0.4 },
    { sound: "water-drop", at: 530, gain: 0.38, pan: 0.4 },
  ],
  shower: [
    { sound: "shower-run", at: 432, gain: 0.34 },
    { sound: "water-drop", at: 648, gain: 0.31, pan: 0.4 },
  ],
  refrigerator: [
    { sound: "fridge-open", at: 324, gain: 0.25, from: 0.2, pan: 0.5 },
    { sound: "fridge-shut", at: 630, gain: 0.43, pan: 0.3 },
  ],
  "washing-machine": [
    { sound: "washer-spin", at: 184, gain: 0.45, from: -0.4, pan: 0.4 },
    { sound: "metal-latch", at: 184, gain: 0.22 },
  ],

  /* Clothes */
  shirt: [
    { sound: "cloth-rustle", at: 330, gain: 0.54, from: -0.5, pan: 0.2 },
    { sound: "cloth-pat", at: 530, gain: 0.66, pan: 0.4 },
  ],
  cap: [
    { sound: "cloth-pat", at: 330, gain: 0.84 },
    { sound: "clip-snap", at: 530, gain: 0.29 },
  ],
  sneaker: [
    { sound: "step-tile", at: 342, gain: 0.71, pan: -0.5 },
    { sound: "step-tile", at: 703, gain: 0.43, rate: 1.05, pan: 0.5 },
    { sound: "cloth-pat", at: 342, gain: 0.24 },
  ],
  ring: [
    { sound: "coin-ring", at: 576, gain: 0.94 },
    { sound: "coin-ring", at: 456, gain: 0.33, rate: 1.1, pan: 0.4 },
    { sound: "coin-ring", at: 792, gain: 0.28, rate: 1.08, pan: -0.3 },
  ],
  "graduation-cap": [
    { sound: "book-down", at: 576, gain: 0.58 },
    { sound: "cloth-pat", at: 387, gain: 0.45, pan: -0.3 },
    { sound: "cloth-pat", at: 770, gain: 0.27, pan: 0.4 },
  ],
  "hard-hat": [
    { sound: "lid-open", at: 576, gain: 0.48 },
    { sound: "table-knock", at: 576, gain: 0.25 },
    { sound: "lid-open", at: 792, gain: 0.14 },
  ],

  /* Play and sport */
  dice: [
    { sound: "dice-land", at: 612, gain: 1.1 },
    { sound: "dice-roll", at: 454, gain: 0.44, pan: -0.6 },
    { sound: "dice-roll", at: 774, gain: 0.44, rate: 1.05, pan: 0.6 },
  ],
  basketball: [
    { sound: "ball-bounce", at: 520, gain: 0.6 },
    { sound: "table-knock", at: 520, gain: 0.17 },
    { sound: "ball-bounce", at: 780, gain: 0.33, rate: 1.04, pan: 0.3 },
    { sound: "ball-bounce", at: 960, gain: 0.15, rate: 1.08, pan: 0.5 },
  ],
  "soccer-ball": [
    { sound: "ball-kick", at: 520, gain: 0.63, from: -0.5, pan: 0.3 },
    { sound: "ball-kick", at: 140, gain: 0.44, pan: -0.5 },
    { sound: "ball-kick", at: 780, gain: 0.25, pan: 0.5 },
  ],
  dumbbell: [
    { sound: "weight-down", at: 360, gain: 0.49 },
    { sound: "metal-click", at: 360, gain: 0.29, pan: -0.5 },
    { sound: "weight-down", at: 740, gain: 0.29 },
    { sound: "metal-click", at: 740, gain: 0.18, pan: 0.5 },
  ],
  trophy: [
    { sound: "anvil-strike", at: 576, gain: 0.36, rate: 1.3 },
    { sound: "wood-knock", at: 576, gain: 0.3 },
    { sound: "anvil-strike", at: 792, gain: 0.1, rate: 1.35 },
  ],

  /* Party */
  balloon: [
    { sound: "rubber-squeak", at: 396, gain: 0.23, weight: -0.3 },
    { sound: "knuckle-crack", at: 396, gain: 0.36 },
  ],
  confetti: [
    { sound: "popper-bits", at: 330, gain: 0.59, pan: -0.7 },
    { sound: "paper-crumple", at: 396, gain: 0.25, rate: 1.2 },
    { sound: "popper-bits", at: 530, gain: 0.29, rate: 1.1, pan: 0.7 },
  ],
  "party-hat": [
    { sound: "popper-pop", at: 570, gain: 0.54, rate: 1.15 },
    { sound: "cloth-pat", at: 370, gain: 0.68 },
  ],
  "party-popper": [
    { sound: "popper-pop", at: 466, gain: 0.49, pan: -0.3 },
    { sound: "popper-bits", at: 530, gain: 0.4, pan: 0.7 },
  ],
  fireworks: [
    { sound: "popper-bang", at: 396, gain: 0.43 },
    { sound: "match-strike", at: 171, gain: 0.25, weight: -0.5 },
    { sound: "popper-bits", at: 594, gain: 0.34, pan: 0.6 },
  ],

  /* Tools */
  hammer: [
    { sound: "hammer-nail", at: 330, gain: 0.84 },
    { sound: "hammer-nail", at: 530, gain: 0.29, rate: 1.1 },
    { sound: "hammer-nail", at: 710, gain: 0.51, rate: 1.03 },
  ],
  wrench: [
    { sound: "wrench-click", at: 130, gain: 0.73, pan: -0.4 },
    { sound: "wrench-click", at: 330, gain: 1.5 },
    { sound: "wrench-click", at: 530, gain: 0.87, pan: 0.4 },
    { sound: "wrench-click", at: 710, gain: 1.0 },
  ],
  screwdriver: [
    { sound: "screw-turn", at: 184, gain: 0.42, pan: -0.2 },
    { sound: "screw-turn", at: 396, gain: 0.25, rate: 1.08, pan: 0.2 },
  ],
  drill: [
    { sound: "drill-run", at: 184, gain: 0.33 },
    { sound: "table-knock", at: 184, gain: 0.15 },
  ],

  /* Animals */
  cat: [{ sound: "cat-meow", at: 330, gain: 0.34 }],
  dog: [
    { sound: "dog-bark", at: 330, gain: 0.38, pan: -0.2 },
    { sound: "dog-bark", at: 530, gain: 0.27, rate: 1.06, pan: 0.2 },
  ],
  bug: [
    { sound: "fingers-scuttle", at: 184, gain: 0.34, pan: -0.7 },
    { sound: "fingers-scuttle", at: 244, gain: 0.39, rate: 1.06, pan: -0.3 },
    { sound: "fingers-scuttle", at: 304, gain: 0.39, pan: 0.2 },
    { sound: "fingers-scuttle", at: 396, gain: 0.49, rate: 1.06, pan: 0.7 },
  ],
}

export { SCORES }
export type { IconCue, IconScore }
