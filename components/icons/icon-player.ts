type IconSound = {
  /** When something is heard first, in milliseconds after the press. */
  at: number
  /** The MP3 as text, in base64. */
  mp3: string
}

/*
 * Plays the sounds. There is one AudioContext for the whole page. It is made at
 * the first press, because a browser keeps sound off until then, and it sleeps
 * when nothing has played for a while. icon-sounds.tsx loads this file after
 * the page, so nothing here is in the first load of an app.
 */

/** Every sound, by the name an icon asks for with data-sound. Each is a file of its own, so a page gets only the ones it uses. */
const SOUNDS: Readonly<Record<string, () => Promise<IconSound>>> = {
  bell: () => import("./sounds/bell").then((file) => file.bellSound),
  camera: () => import("./sounds/camera").then((file) => file.cameraSound),
  check: () => import("./sounds/check").then((file) => file.checkSound),
  coffee: () => import("./sounds/coffee").then((file) => file.coffeeSound),
  download: () => import("./sounds/download").then((file) => file.downloadSound),
  error: () => import("./sounds/error").then((file) => file.errorSound),
  heart: () => import("./sounds/heart").then((file) => file.heartSound),
  home: () => import("./sounds/home").then((file) => file.homeSound),
  lock: () => import("./sounds/lock").then((file) => file.lockSound),
  rocket: () => import("./sounds/rocket").then((file) => file.rocketSound),
  send: () => import("./sounds/send").then((file) => file.sendSound),
  star: () => import("./sounds/star").then((file) => file.starSound),
  "toggle-off": () => import("./sounds/toggle-off").then((file) => file.toggleOffSound),
  "toggle-on": () => import("./sounds/toggle-on").then((file) => file.toggleOnSound),
  trash: () => import("./sounds/trash").then((file) => file.trashSound),
  truck: () => import("./sounds/truck").then((file) => file.truckSound),
  unlock: () => import("./sounds/unlock").then((file) => file.unlockSound),
  upload: () => import("./sounds/upload").then((file) => file.uploadSound),
}

/* More than this at once is a heap of noise. The oldest makes room. */
const VOICES = 3
/* The same sound again within this many milliseconds is one press that came twice. */
const TWICE = 60
/* A browser that is this slow to wake up, in milliseconds, has missed the press. Silence is better than a late sound. */
const LATE = 1000
/* After this long without a sound the context goes to sleep. */
const IDLE = 15_000
/* The files are soft, so that three of them fit. This is what full volume does to them. */
const FULL = 2.4

type Voice = { name: string; source: AudioBufferSourceNode; gain: GainNode }
/** `first` is when something is heard first, and `skip` how much silence the browser added in front of it, both in seconds. */
type Ready = { buffer: AudioBuffer; first: number; skip: number }

const made = new Map<string, Promise<Ready>>()
const lastPlayed = new Map<string, number>()
let voices: Voice[] = []
let context: AudioContext | undefined
let master: GainNode | undefined
let volume = 0.7
let idle: ReturnType<typeof setTimeout> | undefined
let quiet = 0

/** Whether this browser can play sound at all. False on a server. */
const canPlay = () => typeof AudioContext !== "undefined" && typeof OfflineAudioContext !== "undefined"

/* The ear hears steps of a volume as even when it is squared. */
const levelOf = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) ** 2 * FULL : 0)

/** The one context of the page. Three loud sounds together bend softly at the top, so they never clip. */
function wake() {
  if (!context) {
    context = new AudioContext({ latencyHint: "interactive" })
    master = new GainNode(context, { gain: levelOf(volume) })
    const curve = Float32Array.from({ length: 1025 }, (_, i) => {
      const x = i / 512 - 1
      const over = Math.abs(x) - 0.6
      return over > 0 ? Math.sign(x) * (0.6 + 0.35 * Math.tanh(over / 0.35)) : x
    })
    master.connect(new WaveShaperNode(context, { curve })).connect(context.destination)
  }
  return context
}

function setVolume(value: number) {
  volume = value
  if (context && master) master.gain.setTargetAtTime(levelOf(value), context.currentTime, 0.015)
}

/** When something is heard first, in seconds. */
function firstIn(buffer: AudioBuffer) {
  const ears = Array.from({ length: buffer.numberOfChannels }, (_, ear) => buffer.getChannelData(ear))
  const loudest = ears.reduce((most, ear) => ear.reduce((peak, x) => Math.max(peak, Math.abs(x)), most), 0)
  const at = ears[0].findIndex((_, i) => ears.some((ear) => Math.abs(ear[i]) > loudest / 10))
  return Math.max(0, at) / buffer.sampleRate
}

async function read(name: string, file: string | undefined): Promise<Ready> {
  /* Reading a file is no sound, so it needs no press. */
  const reader = new OfflineAudioContext(2, 1, 44100)
  if (file) {
    const answer = await fetch(file)
    if (!answer.ok) throw new Error(`No sound at ${file}`)
    const buffer = await reader.decodeAudioData(await answer.arrayBuffer())
    return { buffer, first: firstIn(buffer), skip: 0 }
  }
  const { at, mp3 } = await SOUNDS[name]()
  const buffer = await reader.decodeAudioData(Uint8Array.from(atob(mp3), (letter) => letter.charCodeAt(0)).buffer)
  const first = firstIn(buffer)
  /* Safari leaves the empty start of an MP3 in, which is 25 milliseconds. */
  return { buffer, first, skip: first - at / 1000 }
}

/** Gets a sound ready, so a press plays it at once. `file` is the address of one of your own. */
function prepare(name: string, file?: string) {
  if (!canPlay() || (!file && !Object.hasOwn(SOUNDS, name))) return
  const key = file ?? name
  let one = made.get(key)
  if (!one) {
    one = read(name, file)
    made.set(key, one)
    /* A sound that can't be read is tried again the next time. */
    one.catch(() => made.delete(key))
  }
  return one
}

function stop(voice: Voice) {
  if (!context) return
  voice.gain.gain.setTargetAtTime(0, context.currentTime, 0.008)
  voice.source.stop(context.currentTime + 0.06)
  voices = voices.filter((one) => one !== voice)
}

/** Fades out all that plays, and what was about to. */
function hush() {
  quiet++
  voices.forEach(stop)
}

function rest() {
  clearTimeout(idle)
  idle = setTimeout(() => {
    if (!voices.length) void context?.suspend().catch(() => {})
  }, IDLE)
}

/** Call it from a press. With `still` nothing moves, so the sound starts at once. True when it plays. */
async function play(name: string, { file, still = false }: { file?: string; still?: boolean } = {}) {
  const asked = performance.now()
  const ready = prepare(name, file)
  if (!ready || asked - (lastPlayed.get(name) ?? -TWICE) < TWICE) return false
  lastPlayed.set(name, asked)
  const round = quiet
  try {
    const now = wake()
    /* It must not go to sleep while this one is still being read. */
    clearTimeout(idle)
    /* Asked for before anything is awaited, or Safari does not see it as part of the press. */
    const awake = now.state === "running" ? undefined : now.resume()
    const [{ buffer, first, skip }] = await Promise.all([ready, awake])
    if (round !== quiet || performance.now() - asked > LATE) {
      rest()
      return false
    }
    voices.filter((voice) => voice.name === name).forEach(stop)
    while (voices.length >= VOICES) stop(voices[0])

    const source = new AudioBufferSourceNode(now, { buffer })
    const gain = new GainNode(now)
    source.connect(gain).connect(master!)
    /* Waking up and the way to the ear take a moment. It starts that much further on, so it meets the motion. */
    const late = (performance.now() - asked) / 1000 + (now.outputLatency || now.baseLatency || 0)
    const from = still ? first : late + skip
    source.start(now.currentTime + Math.max(0, -from), Math.min(Math.max(0, from), first))
    const voice = { name, source, gain }
    voices.push(voice)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      voices = voices.filter((other) => other !== voice)
      if (!voices.length) rest()
    }
    return true
  } catch {
    /* No way to play sound here. The press itself has worked. */
    rest()
    return false
  }
}

export { SOUNDS, hush, play, prepare, setVolume }
export type { IconSound }
