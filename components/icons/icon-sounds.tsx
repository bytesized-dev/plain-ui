"use client"

import * as React from "react"

import type { MoreSounds } from "./icon-player"

/*
 * Sound for the icons. Put <IconSounds /> once in your layout. It is silent
 * until someone turns it on, with setIconSounds({ on: true }) or the `on` prop,
 * and then a press on a control with a Plain icon in it plays the sound of that
 * icon, in time with its motion. An app without it has no code for sound.
 *
 * It only answers a click, a tap or a key, never the pointer passing by. Sound
 * is never the only sign that something happened.
 */

type SoundSettings = {
  on: boolean
  /** From 0 to 1. */
  volume: number
}

const OFF: SoundSettings = { on: false, volume: 0.7 }
const KEY = "plain-icon-sounds"
const listeners = new Set<() => void>()
let settings: SoundSettings | undefined

/** What the visitor chose, from this browser. */
function read(): SoundSettings {
  if (settings) return settings
  try {
    const { on, volume } = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<SoundSettings>
    settings = { on: on === true, volume: typeof volume === "number" && volume >= 0 && volume <= 1 ? volume : OFF.volume }
  } catch {
    settings = OFF
  }
  return settings
}

/** Changes the sound of the whole page and remembers it. */
function setIconSounds(change: Partial<SoundSettings>) {
  settings = { ...read(), ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    /* Without a place to keep it, it holds for this visit. */
  }
  listeners.forEach((tell) => tell())
}

/* Changed in another tab. The key is null when all of the storage was cleared. */
function onStorage({ key }: StorageEvent) {
  if (key !== KEY && key !== null) return
  settings = undefined
  listeners.forEach((tell) => tell())
}

function subscribe(tell: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage)
  listeners.add(tell)
  return () => {
    listeners.delete(tell)
    if (!listeners.size) window.removeEventListener("storage", onStorage)
  }
}

/** The settings, for a switch and a slider of your own. */
const useIconSounds = () => React.useSyncExternalStore(subscribe, read, () => OFF)

/* Set while a page has <IconSounds /> and its sound is on. */
let playNow: ((name: string) => void) | undefined

/** Plays a sound by name, for a control without an icon. It is silent while the sounds are off. */
const playIconSound = (name: string) => playNow?.(name)

/** A press on one of these plays the icon inside it. The same list as in icon-frame.tsx. */
const TRIGGER =
  "[data-icon-trigger],button,a[href],label,summary,[role=button],[role^=menuitem],[role=option],[role=tab],[role=treeitem]"

/** The icon a press is about: the first one with a sound in the control that was pressed. An icon that is only a picture stays quiet. */
function pressed(target: EventTarget | null) {
  if (!(target instanceof Element)) return null
  const control = target.closest(TRIGGER) ?? target.closest("svg[data-sound][tabindex]")
  if (!control || control.closest("[data-silent],:disabled,[aria-disabled=true]")) return null
  return control.matches("svg") ? (control as SVGSVGElement) : control.querySelector<SVGSVGElement>("svg[data-sound]")
}

function IconSounds({
  sounds,
  more,
  ...props
}: Partial<SoundSettings> & {
  /** The address of a sound file of your own by name, or false for one that stays silent. They win over the built-in ones. */
  sounds?: Readonly<Record<string, string | false>>
  /** Gets scores and recordings of your own, such as () => import("./my-sounds"). It is asked for once, when the sound is turned on. */
  more?: () => Promise<MoreSounds>
}) {
  const kept = useIconSounds()
  const on = props.on ?? kept.on
  const volume = props.volume ?? kept.volume
  const player = React.useRef<typeof import("./icon-player")>(undefined)
  const now = React.useRef({ sounds, volume, more })

  React.useEffect(() => {
    now.current = { sounds, volume, more }
    player.current?.setVolume(volume)
  }, [sounds, volume, more])

  React.useEffect(() => {
    if (!on) return
    let gone = false
    let last: { icon: Element; at: number } | undefined
    const prepare = (name: string | undefined) => {
      const own = name && now.current.sounds?.[name]
      if (name && own !== false) void player.current?.prepare(name, own)?.catch(() => {})
    }
    const load = () =>
      /* Without the sounds that were added, the built-in ones still play. */
      void Promise.all([import("./icon-player"), now.current.more?.().catch(() => undefined)]).then(
        ([code, added]) => {
          if (gone) return
          if (added) code.add(added)
          player.current = code
          code.setVolume(now.current.volume)
          /* Only prepare the control in use, even on a page with hundreds of icons. */
          prepare(pressed(document.activeElement)?.dataset.sound)
        },
        /* An app without its sounds still works. */
        () => {}
      )
    load()

    const ready = (event: Event) => prepare(pressed(event.target)?.dataset.sound)
    const start = (name: string) => {
      const own = now.current.sounds?.[name]
      if (own === false || !player.current) return false
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      void player.current.play(name, { file: own, still })
      return true
    }
    playNow = start
    const press = (event: MouseEvent) => {
      const icon = pressed(event.target)
      const name = icon?.dataset.sound
      if (!icon || !name) return
      /* A press on a label comes a second time, from the box it belongs to. */
      if (last?.icon === icon && event.timeStamp - last.at < 50) return
      last = { icon, at: event.timeStamp }
      /* A pointer has set the motion off when it came. It plays again, so the two go together. */
      if (start(name)) icon.dispatchEvent(new Event("icon-play"))
    }
    /* On the way down, before the app hears of it. A press that swaps the icon still plays the one that was pressed. */
    const early = ["pointerover", "focusin", "pointerdown"]
    early.forEach((type) => document.addEventListener(type, ready, true))
    document.addEventListener("click", press, true)
    return () => {
      gone = true
      if (playNow === start) playNow = undefined
      player.current?.hush()
      early.forEach((type) => document.removeEventListener(type, ready, true))
      document.removeEventListener("click", press, true)
    }
  }, [on])

  return null
}

export { IconSounds, playIconSound, setIconSounds, useIconSounds }
export type { SoundSettings }
