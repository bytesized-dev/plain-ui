"use client"

import * as React from "react"
import "@fontsource-variable/inter"
import "@fontsource-variable/mona-sans/wdth.css"

import { useDrawn, useFlow, useHandOver, useLatest, useOnce, useVisit } from "@/lib/block-hooks"
import { attempt, money, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { AtSignIcon } from "@/components/icons/at-sign"
import { BlocksIcon } from "@/components/icons/blocks"
import { BookOpenIcon } from "@/components/icons/book-open"
import { BotIcon } from "@/components/icons/bot"
import { ChevronLeftIcon } from "@/components/icons/chevron-left"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { ChevronsUpDownIcon } from "@/components/icons/chevrons-up-down"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { CircleDashedIcon } from "@/components/icons/circle-dashed"
import { ClockIcon } from "@/components/icons/clock"
import { FileTextIcon } from "@/components/icons/file-text"
import { GitBranchIcon } from "@/components/icons/git-branch"
import { GlobeIcon } from "@/components/icons/globe"
import { GraduationCapIcon } from "@/components/icons/graduation-cap"
import { HashIcon } from "@/components/icons/hash"
import { ImageIcon } from "@/components/icons/image"
import { ListChecksIcon } from "@/components/icons/list-checks"
import { MessageIcon } from "@/components/icons/message"
import { MessageTextIcon } from "@/components/icons/message-text"
import { PaperclipIcon } from "@/components/icons/paperclip"
import { PencilIcon } from "@/components/icons/pencil"
import { PlayIcon } from "@/components/icons/play"
import { SearchIcon } from "@/components/icons/search"
import { SlidersIcon } from "@/components/icons/sliders"
import { SmartphoneIcon } from "@/components/icons/smartphone"
import { SparklesIcon } from "@/components/icons/sparkles"
import { StarIcon } from "@/components/icons/star"
import { StoreIcon } from "@/components/icons/store"
import { TerminalIcon } from "@/components/icons/terminal"
import { UserIcon } from "@/components/icons/user"
import { UsersIcon } from "@/components/icons/users"
import { XIcon } from "@/components/icons/x"
import { Icon, type IconMotion, type IconProps } from "@/components/icons/icon"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

/*
 * The first minutes in a product with two sides: pick a side, say who you are,
 * then answer on wide grids of tiles, most of them with one press. A small
 * colour drawing in a tile moves when it is pointed at or chosen. The side
 * decides the end: a tour of what they picked, or an agent they set up.
 *
 * The look is this screen's own. It sets Plain's tokens again on its outer
 * element, so nothing outside it changes. Change the colours here. --blue to
 * --pink colour the drawings, --mint is an offer, --veil lies over the app,
 * --idle is a button that still waits for an answer. The drawings and the
 * gradient squares also have colours of their own, beside their shapes.
 */
const look = [
  "[--orb:conic-gradient(from_40deg,#7fe0ee,#2c6fd6_14%,#3a2a8c_26%,#5fc4ea_40%,#2f55c9_55%,#4a1f7a_68%,#58b8e8_82%,#7fe0ee)]",
  "[font-family:'Inter_Variable',-apple-system,system-ui,'Segoe_UI',Roboto,Arial,sans-serif]",
  "[--page:#ffffff] [--canvas:#fafafa] [--surface:#ffffff] [--field:#ffffff] [--fill:#f3f3f4] [--hover:#f6f6f7]",
  "[--ink:#0f0f10] [--ink-2:#58585b] [--ink-3:#6c6c72] [--line:#e4e4e6] [--line-field:#929297] [--edge:#929297] [--switch-off:#929297]",
  "[--brand:#0f0f10] [--brand-ink:#ffffff] [--focus:#0f0f10] [--danger:#d9363b] [--danger-ink:#c4262c]",
  "[--mint:#d8fbe5] [--mint-ink:#0a3a20] [--veil:rgb(212_212_217/0.56)] [--idle:#6d6d76]",
  "[--blue:#4f6bd8] [--red:#e4463f] [--orange:#ee7b2c] [--green:#23c784] [--purple:#a03cc4] [--pink:#cb45b0]",
  "dark:[--page:#0b0b0c] dark:[--canvas:#111113] dark:[--surface:#141416] dark:[--field:#141416] dark:[--fill:#232327] dark:[--hover:#1c1c1f]",
  "dark:[--ink:#f5f5f6] dark:[--ink-2:#ababb2] dark:[--ink-3:#8f8f97] dark:[--line:#2b2b30] dark:[--line-field:#6d6d76] dark:[--edge:#6d6d76] dark:[--switch-off:#6d6d76]",
  "dark:[--brand:#f5f5f6] dark:[--brand-ink:#0b0b0c] dark:[--focus:#f5f5f6] dark:[--danger:#ff6b6f] dark:[--danger-ink:#ff8084]",
  "dark:[--mint:#0f3a25] dark:[--mint-ink:#a9f2c8] dark:[--veil:rgb(11_11_12/0.66)] dark:[--idle:#a2a2ab]",
  "dark:[--blue:#5d79e8] dark:[--red:#e8534c]",
  "[--card-radius:20px] [--motion-press:0.98]",
]

/*
 * The moves of this screen. A step comes in from the side it lies on. A part of
 * a picture goes to its --x, --y and --turn while its tile is pointed at or
 * chosen. The still frame for people who ask for less motion is at the end.
 */
const MOTION = `
@keyframes tiles-step{from{opacity:0;translate:var(--from) 0}}
@keyframes tiles-out{to{opacity:0}}
@keyframes tiles-rise{from{opacity:0;translate:0 10px;scale:.97}}
@keyframes tiles-fade{from{opacity:0}}
@keyframes tiles-beat{0%,100%{scale:1 1}50%{scale:1 .4}}
@keyframes tiles-drift{to{translate:var(--x) var(--y);scale:1.15}}
@keyframes tiles-wall{to{translate:-46px 18px}}
@keyframes tiles-turn{to{rotate:360deg}}
@keyframes tiles-fill{from{stroke-dashoffset:100}to{stroke-dashoffset:9}}
.tiles-step{animation:tiles-step 280ms cubic-bezier(.22,1,.36,1)}
.tiles-out{animation:tiles-out 110ms ease-in forwards}
.tiles-rise{animation:tiles-rise 320ms cubic-bezier(.22,1,.36,1) backwards}
.tiles-fade{animation:tiles-fade 240ms ease-out backwards}
.tiles-part{transform-box:fill-box;transform-origin:center;transition:translate 420ms var(--motion-spring),rotate 420ms var(--motion-spring)}
.tiles-bar{transform-box:fill-box;transform-origin:center}
.tiles-tile:has(:checked,:focus-visible) .tiles-part{translate:var(--x) var(--y);rotate:var(--turn)}
.tiles-tile:has(:checked) .tiles-bar{animation:tiles-beat 700ms ease-in-out calc(var(--n)*70ms) 2}
@media (hover:hover){
.tiles-tile:hover .tiles-part{translate:var(--x) var(--y);rotate:var(--turn)}
.tiles-tile:hover .tiles-bar{animation:tiles-beat 700ms ease-in-out calc(var(--n)*70ms) infinite}
.tiles-tile:hover .tiles-spot{animation-play-state:running}
}
.tiles-spot{animation:tiles-drift 3s ease-in-out infinite alternate paused}
.tiles-tile:has(:checked) .tiles-spot,.tiles-on .tiles-spot{animation-play-state:running}
.tiles-wall{animation:tiles-wall 16s ease-in-out infinite alternate}
.tiles-turn{animation:tiles-turn 9s linear infinite}
.tiles-fill{animation:tiles-fill 9s cubic-bezier(.12,.7,.2,1) forwards}
.tiles-live[data-away],.tiles-live[data-away] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){
.tiles-step,.tiles-rise{animation-name:tiles-fade}
.tiles-part{translate:none!important;rotate:none!important;transition:none}
.tiles-tile .tiles-bar,.tiles-spot,.tiles-wall,.tiles-turn{animation:none!important}
}
`

type TilesOnboardingStep =
  | "platform"
  | "about"
  | "source"
  | "role"
  | "uses"
  | "plan"
  | "setup"
  | "tour"
  | "sharing"
  | "agent-type"
  | "agent-use"
  | "agent"
  | "done"

/** One tile. `art` is a picture of 144 by 100 above the label, `icon` stands beside or over it. */
type TilesOnboardingOption = { value: string; label: string; icon?: React.ReactNode; art?: React.ReactNode }

/** A gradient square: a base colour with soft spots on it. A spot is a colour, its middle and its size, in percent. */
type TilesOnboardingGlow = { base: string; spots: [colour: string, x: number, y: number, size: number][] }

type TilesOnboardingPlatform = {
  value: string
  label: string
  text: string
  glow: TilesOnboardingGlow
  features: { label: string; icon: React.ReactNode; badge?: string }[]
  /** How it ends. "tour" also asks what they want to make, "agent" sets up a first agent. */
  ends: "tour" | "agent"
}

/** Prices are in the smallest unit of the currency. */
type TilesOnboardingPlan = {
  value: string
  label: string
  /** For a month, or null when people have to ask. */
  price: number | null
  /** For a month, when it is paid by the year. */
  yearly?: number
  /** For the first month only. It strikes the price through and says how much is off. */
  firstMonth?: number
  text: string
  features: string[]
  popular?: boolean
  /** The words on the button, when they are not "Choose plan". */
  action?: string
}

/** A kind of agent. With `chat` it is a card that shows how it talks, without it a plain row. */
type TilesOnboardingAgentType = TilesOnboardingOption & { badge?: string; chat?: { from: "person" | "agent"; text: string }[] }

type TilesOnboardingAgent = { type: string; use: string; name: string; goal: string; textOnly: boolean }

/** Everything the person answered. A question that was skipped is null, or an empty list. */
type TilesOnboardingAnswers = {
  platform: string
  name: string
  language: string
  ofAge: boolean
  source: string | null
  role: string | null
  uses: string[]
  plan: string | null
  /** The plan is paid by the year. */
  yearly: boolean
  /** May their work show in public? Null until they say. */
  share: boolean | null
  agent: TilesOnboardingAgent | null
}

type TilesOnboardingActions = {
  /** Runs after each question, with everything so far. The next step waits for it. */
  onSave?: (answers: TilesOnboardingAnswers, step: TilesOnboardingStep) => SaveAnswer
  /** Start the plan, or open the checkout. */
  onPlan?: (plan: string, yearly: boolean) => SaveAnswer
  /** Make the workspace. Without it there is no wait. */
  onSetup?: (answers: TilesOnboardingAnswers) => SaveAnswer
  onCreateAgent?: (agent: TilesOnboardingAgent) => SaveAnswer
  /** Finished. Go to the app. */
  onDone?: (answers: TilesOnboardingAnswers) => void
}

/* Glyphs that Plain's icons do not have. They sit on the same 16 grid with the same line. */
const MIC = "M8 1.75a2.25 2.25 0 0 0-2.25 2.25v3.25a2.25 2.25 0 0 0 4.5 0V4A2.25 2.25 0 0 0 8 1.75ZM3.5 7.25a4.5 4.5 0 0 0 9 0M8 11.75v2.5"
const NOTES = "M6 12V3.9l7.25-1.4v8.25M6 12a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0ZM13.25 10.75a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0Z"
const WAVE = "M1.75 7v2M4.9 4.5v7M8 2.25v11.5M11.1 5v6M14.25 7v2"
const VOLUME = "M2 6.25v3.5h2.4L8 12.75v-9.5l-3.6 3ZM10.6 6.1a2.9 2.9 0 0 1 0 3.8M12.7 4.1a5.7 5.7 0 0 1 0 7.8"
const BURST = "M8 1.75v2.5M8 11.75v2.5M1.75 8h2.5M11.75 8h2.5M3.6 3.6l1.75 1.75M10.65 10.65l1.75 1.75M12.4 3.6l-1.75 1.75M5.35 10.65 3.6 12.4"
const NEWS = "M4.25 13.5h8.25a1.25 1.25 0 0 0 1.25-1.25v-8.5A1.25 1.25 0 0 0 12.5 2.5h-7a1.25 1.25 0 0 0-1.25 1.25v8.75a1 1 0 0 1-2 0V7M6.9 5.5h4.2M6.9 8h4.2M6.9 10.5h2.2"
const OFFICE = "M4.25 13.75V3.5A1.25 1.25 0 0 1 5.5 2.25h5a1.25 1.25 0 0 1 1.25 1.25v10.25M2 13.75h12M7 5.25h2M7 8h2M7 10.75h2"
const CASE = "M3.5 5h9a1.25 1.25 0 0 1 1.25 1.25v5.5A1.25 1.25 0 0 1 12.5 13h-9a1.25 1.25 0 0 1-1.25-1.25v-5.5A1.25 1.25 0 0 1 3.5 5ZM5.75 5V3.75a1.25 1.25 0 0 1 1.25-1.25h2a1.25 1.25 0 0 1 1.25 1.25V5"
const PHONE = "M3.4 2.25h1.9l1.35 3.2-1.5 1.3a8 8 0 0 0 4.1 4.1l1.3-1.5 3.2 1.35v1.9a1.15 1.15 0 0 1-1.25 1.15A11.4 11.4 0 0 1 2.25 3.5a1.15 1.15 0 0 1 1.15-1.25Z"
const WRENCH = "M10.4 2.3a3.7 3.7 0 0 0-3.55 5L2.6 11.55a1.3 1.3 0 0 0 1.85 1.85L8.7 9.15a3.7 3.7 0 0 0 4.85-4.6L11.4 6.7 9.75 6.25 9.3 4.6l2.15-2.15a3.7 3.7 0 0 0-1.05-.15Z"
const HEART = "M8 13.5S2 10.3 2 6.1a3.1 3.1 0 0 1 6-1.05 3.1 3.1 0 0 1 6 1.05C14 10.3 8 13.5 8 13.5Z"
const FILM = "M3.5 2.5h9a1.25 1.25 0 0 1 1.25 1.25v8.5a1.25 1.25 0 0 1-1.25 1.25h-9a1.25 1.25 0 0 1-1.25-1.25v-8.5A1.25 1.25 0 0 1 3.5 2.5ZM5.25 2.5v11M10.75 2.5v11M5.25 8h5.5M2.25 8h3M10.75 8h3"
const HEADPHONES = "M2.75 9.5V8a5.25 5.25 0 0 1 10.5 0v1.5M2.75 9.75h1.5a1 1 0 0 1 1 1v1.5a1 1 0 0 1-1 1h-.5a1 1 0 0 1-1-1ZM13.25 9.75h-1.5a1 1 0 0 0-1 1v1.5a1 1 0 0 0 1 1h.5a1 1 0 0 0 1-1Z"
const SPEAK = "M9.25 13.5v-2h1a1.25 1.25 0 0 0 1.25-1.25V8.5l1.25-.6-1.25-2.4a4.75 4.75 0 1 0-8.25 4c.5.7.75 1.3.75 2v2"
const QUESTION = "M8 1.75a6.25 6.25 0 1 1 0 12.5 6.25 6.25 0 0 1 0-12.5ZM6.25 6.4a1.8 1.8 0 1 1 2.6 1.6c-.6.3-.85.65-.85 1.2M8 11.25h.01"
const DOTS = "M3 8h.01M8 8h.01M13 8h.01"

/* A small tilt when the tile is pointed at, so these keep up with the icons beside them. */
const TILT: IconMotion = { all: { duration: 360, frames: [{ transform: "none" }, { transform: "rotate(-9deg) scale(1.08)" }, { transform: "rotate(4deg)" }, { transform: "none" }] } }

function Glyph({ d, ...props }: Omit<IconProps, "variant"> & { d: string }) {
  return (
    <Icon motion={TILT} {...props}>
      <path data-part="all" d={d} />
    </Icon>
  )
}

/* The photos the screen was given, and one of them by its place in the list. */
const PicturesContext = React.createContext<string[]>([])
function usePicture(of: number) {
  const pictures = React.use(PicturesContext)
  return pictures.length ? pictures[of % pictures.length] : undefined
}

/** Moves by x and y, and turns, while its tile is pointed at or chosen. */
const part = (x: number, y: number, turn: number) => ({ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn}deg` }) as React.CSSProperties

/** The bars of a sound. They beat while the tile is pointed at. */
const SOUND = [6, 14, 9, 20, 12, 24, 16, 8, 18, 11, 6]

/**
 * The picture on a tile: a piece of the app, one of your photos beside it and
 * the icon in a coloured circle. `of` says which photo. Leave it out for a tile
 * that is about words.
 */
function Piece({ of, colour, sound = false, icon }: { of?: number; colour: string; sound?: boolean; icon: React.ReactNode }) {
  const photo = usePicture(of ?? 0)
  const hasPhoto = of !== undefined && !!photo
  return (
    <span aria-hidden className="relative block h-[100px] w-36">
      <span className={cn("tiles-part absolute top-[27px] flex h-[46px] items-center rounded-[7px] border border-line bg-surface px-2.5 shadow-[0_2px_6px_rgb(0_0_0/0.05)]", hasPhoto ? "start-[26px] w-[62px]" : "start-[36px] w-[76px]")} style={part(-3, 0, -3)}>
        {sound ? (
          <span className="flex w-full items-center justify-between">
            {SOUND.slice(0, hasPhoto ? 7 : 11).map((height, n) => (
              <i key={n} className="tiles-bar w-[2.5px] rounded-full" style={{ "--n": n, height, background: colour } as React.CSSProperties} />
            ))}
          </span>
        ) : (
          <span className="grid w-full gap-[5px]" style={{ color: colour }}>
            {["w-full", "w-4/5", "w-3/5"].map((width) => (
              <i key={width} className={cn("h-[3px] rounded-full bg-current opacity-40", width)} />
            ))}
          </span>
        )}
      </span>
      {hasPhoto && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={photo} alt="" className="tiles-part absolute start-[76px] top-[24px] h-[54px] w-[42px] rotate-6 rounded-[6px] object-cover shadow-[0_0_0_2px_var(--surface),0_3px_10px_rgb(0_0_0/0.16)]" style={part(4, -3, 11)} />
      )}
      <span className={cn("tiles-part absolute top-[53px] grid size-[30px] place-items-center rounded-full text-white shadow-[0_0_0_2px_var(--surface)] [&_svg]:size-4", hasPhoto ? "start-[20px]" : "start-[94px]")} style={{ ...part(0, 3, 0), background: colour }}>
        {icon}
      </span>
    </span>
  )
}

/* What the questions offer. Pass your own through the props of the same name. */

const PLATFORMS: TilesOnboardingPlatform[] = [
  {
    value: "studio",
    label: "Studio",
    text: "Write, record and edit sounds and films",
    ends: "tour",
    glow: { base: "#ee8348", spots: [["#a48a9e", 60, -10, 170], ["#dc4f5c", 8, 100, 140], ["#ff9a3c", 30, 42, 64], ["#ffb62f", 92, 84, 124]] },
    features: [
      { label: "Read aloud", icon: <Glyph d={VOLUME} /> },
      { label: "Swap a voice", icon: <Glyph d={SPEAK} /> },
      { label: "Sound effects", icon: <Glyph d={BURST} /> },
      { label: "Clean up noise", icon: <SlidersIcon /> },
      { label: "Long projects", icon: <FileTextIcon /> },
      { label: "Other languages", icon: <MessageTextIcon /> },
      { label: "Transcripts", icon: <ListChecksIcon /> },
      { label: "Music", icon: <Glyph d={NOTES} /> },
      { label: "Images and film", icon: <ImageIcon /> },
      { label: "Workflows", icon: <GitBranchIcon />, badge: "New" },
    ],
  },
  {
    value: "agents",
    label: "Agents",
    text: "Set up agents that speak with your people",
    ends: "agent",
    glow: { base: "#1c6fa6", spots: [["#8ab6ca", 6, 4, 120], ["#0b4258", 4, 70, 84], ["#3d7024", 56, 24, 96], ["#6db1ee", 64, 72, 78], ["#07323f", 104, 104, 84]] },
    features: [
      { label: "Agents", icon: <BotIcon /> },
      { label: "What they know", icon: <BookOpenIcon /> },
      { label: "Tools", icon: <Glyph d={WRENCH} /> },
      { label: "Conversations", icon: <MessageIcon /> },
      { label: "Connections", icon: <BlocksIcon /> },
      { label: "Phone numbers", icon: <SmartphoneIcon /> },
      { label: "Calling out", icon: <Glyph d={PHONE} /> },
    ],
  },
]

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
  { value: "es", label: "Español" },
  { value: "fil", label: "Filipino" },
  { value: "fr", label: "Français" },
  { value: "it", label: "Italiano" },
  { value: "ja", label: "日本語" },
  { value: "nl", label: "Nederlands" },
  { value: "pt", label: "Português" },
]

/* A "\n" in a label breaks the line there. */
const SOURCES: TilesOnboardingOption[] = [
  { value: "friends", label: "Friends\nor school", icon: <GraduationCapIcon /> },
  { value: "podcast", label: "A podcast", icon: <Glyph d={MIC} /> },
  { value: "news", label: "An article", icon: <Glyph d={NEWS} /> },
  { value: "work", label: "At work", icon: <Glyph d={OFFICE} /> },
  { value: "newsletter", label: "A blog or\nnewsletter", icon: <PencilIcon /> },
  { value: "assistant", label: "An AI\nassistant", icon: <BotIcon /> },
  { value: "x", label: "X", icon: <HashIcon /> },
  { value: "search", label: "A search", icon: <SearchIcon /> },
  { value: "linkedin", label: "LinkedIn", icon: <Glyph d={CASE} /> },
  { value: "facebook", label: "Facebook", icon: <UsersIcon /> },
  { value: "instagram", label: "Instagram", icon: <ImageIcon /> },
  { value: "tiktok", label: "TikTok", icon: <Glyph d={NOTES} /> },
  { value: "youtube", label: "YouTube", icon: <PlayIcon /> },
  { value: "unsure", label: "I don't recall", icon: <Glyph d={QUESTION} /> },
  { value: "other", label: "Other", icon: <Glyph d={DOTS} strokeWidth={2.2} /> },
]

const ROLES: TilesOnboardingOption[] = [
  { value: "myself", label: "Just for me", icon: <SparklesIcon /> },
  { value: "creator", label: "Creator", icon: <Glyph d={FILM} /> },
  { value: "publisher", label: "Publisher\nor studio", icon: <Glyph d={MIC} /> },
  { value: "voice", label: "Voice artist", icon: <Glyph d={WAVE} /> },
  { value: "developer", label: "Developer", icon: <TerminalIcon /> },
  { value: "marketing", label: "Marketing", icon: <StoreIcon /> },
  { value: "teaching", label: "Teaching", icon: <GraduationCapIcon /> },
  { value: "other", label: "Other", icon: <Glyph d={DOTS} strokeWidth={2.2} /> },
]

const USES: TilesOnboardingOption[] = [
  { value: "read-aloud", label: "Read aloud", art: <Piece colour="var(--blue)" icon={<Glyph d={VOLUME} />} />, icon: <Glyph d={VOLUME} /> },
  { value: "audiobooks", label: "Audiobooks", art: <Piece of={5} colour="var(--red)" icon={<BookOpenIcon />} />, icon: <BookOpenIcon /> },
  { value: "music", label: "Music", art: <Piece colour="var(--orange)" sound icon={<Glyph d={NOTES} />} />, icon: <Glyph d={NOTES} /> },
  { value: "sound-effects", label: "Sound effects", art: <Piece of={3} colour="var(--blue)" sound icon={<Glyph d={BURST} />} />, icon: <Glyph d={BURST} /> },
  { value: "dubbing", label: "Other languages", art: <Piece of={4} colour="var(--green)" icon={<MessageTextIcon />} />, icon: <MessageTextIcon /> },
  { value: "narration", label: "Narration", art: <Piece of={1} colour="var(--purple)" sound icon={<Glyph d={MIC} />} />, icon: <Glyph d={MIC} /> },
  { value: "my-voice", label: "My own voice", art: <Piece colour="var(--green)" sound icon={<Glyph d={SPEAK} />} />, icon: <Glyph d={SPEAK} /> },
  { value: "transcripts", label: "Transcripts", art: <Piece colour="var(--pink)" icon={<ListChecksIcon />} />, icon: <ListChecksIcon /> },
  { value: "images-film", label: "Images and film", art: <Piece of={0} colour="var(--purple)" icon={<ImageIcon />} />, icon: <ImageIcon /> },
  { value: "podcasts", label: "Podcasts", art: <Piece of={2} colour="var(--orange)" icon={<Glyph d={HEADPHONES} />} />, icon: <Glyph d={HEADPHONES} /> },
]

/* Sample prices. Put your own here. */
const PLANS: TilesOnboardingPlan[] = [
  { value: "starter", label: "Small", price: 600, yearly: 500, text: "For small projects and trying things out", features: ["30 minutes a month", "Use it in paid work", "One voice of your own"] },
  { value: "maker", label: "Maker", price: 2400, yearly: 2000, firstMonth: 1200, popular: true, text: "For people who publish something every week", features: ["2 hours a month", "Use it in paid work", "Five voices of your own", "Finer sound"] },
  { value: "plus", label: "Plus", price: 9600, yearly: 8000, text: "For work with a schedule and a lot to make", features: ["10 hours a month", "Use it in paid work", "Everything in Maker", "Full quality files"] },
  { value: "team", label: "Team", price: 30000, yearly: 25000, text: "For small teams and studios", features: ["40 hours a month", "Use it in paid work", "Everything in Plus", "Five seats"] },
  { value: "business", label: "Business", price: 120000, yearly: 100000, text: "For companies that make a lot, for a lot of people", features: ["200 hours a month", "Use it in paid work", "Everything in Team", "Twenty seats"] },
  { value: "enterprise", label: "Enterprise", price: null, text: "For anyone who needs their own terms and limits", features: ["Made to fit"], action: "Talk to us" },
]

const POINTS: { text: string; icon: React.ReactNode }[] = [
  { text: "Go from words to a finished piece in one place", icon: <FileTextIcon /> },
  { text: "Try another voice or style with one press", icon: <SlidersIcon /> },
  { text: "Pick up where you left off, on any device", icon: <SparklesIcon /> },
]

const AGENT_TYPES: TilesOnboardingAgentType[] = [
  { value: "blank", label: "Start from nothing", icon: <CircleDashedIcon /> },
  {
    value: "personal",
    label: "Helper for me",
    icon: <UserIcon />,
    chat: [
      { from: "person", text: "Is there anything on my list that can't wait for later?" },
      { from: "agent", text: "One moment, I'll look." },
      { from: "agent", text: "Two things are due today. The first is a reply to your landlord. Shall I write a draft for you to check?" },
    ],
  },
  {
    value: "business",
    label: "Agent for work",
    icon: <Glyph d={CASE} />,
    badge: "Popular",
    chat: [
      { from: "person", text: "Can I still change the address on my order?" },
      { from: "agent", text: "Yes, it has not left yet. Tell me the new address and I will change it for you. You will get an email that says it is done." },
    ],
  },
]

const AGENT_USES: TilesOnboardingOption[] = [
  { value: "day", label: "Plan my day", icon: <UserIcon /> },
  { value: "learning", label: "Help me learn", icon: <GraduationCapIcon /> },
  { value: "ideas", label: "Think up ideas", icon: <PencilIcon /> },
  { value: "health", label: "Healthy habits", icon: <Glyph d={HEART} /> },
  { value: "tasks", label: "Keep track of tasks", icon: <ListChecksIcon /> },
  { value: "research", label: "Look things up", icon: <SearchIcon /> },
  { value: "other", label: "Other", icon: <Glyph d={QUESTION} /> },
]

/** How long the name of an agent can be. */
const NAME_LENGTH = 50
/** The wait shows for at least this long, in milliseconds, so it never flashes. */
const SETUP_FOR = 1800
/** How long a chosen tile shows its ring before the next question, in milliseconds. */
const RING_FOR = 200
/** How long a step takes to leave, in milliseconds. */
const LEAVE_FOR = 110

/** The steps with a row of dots under them. */
const AGENT_STEPS: TilesOnboardingStep[] = ["agent-type", "agent-use", "agent"]
const ORDER: TilesOnboardingStep[] = ["platform", "about", "source", "role", "uses", "plan", "setup", "tour", "sharing", ...AGENT_STEPS, "done"]

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

const heading = "[font-family:'Mona_Sans_Variable','Inter_Variable',sans-serif] outline-none"
const label = "text-[14px] leading-5 font-medium"
const main = "h-9 rounded-[10px]! px-4 text-[14px] hover:bg-primary/85"
const outline = "h-9 rounded-[10px]! border-line bg-surface px-[15px] text-[14px] text-ink shadow-none hover:bg-hover"
const quiet = "h-9 rounded-[10px]! px-[9px] text-[13px] text-ink"
const field = "rounded-[10px] px-3 text-[16px] hover:border-ink-2 md:text-[14px]"
/* The line around a choice. The ring is drawn by after:, so it can grow in without moving anything. */
const tile =
  "tiles-tile group/tile relative cursor-pointer border border-line bg-surface text-ink transition-[background-color,border-color,scale] duration-(--motion-fast) ease-plain hover:border-edge hover:bg-hover active:scale-[0.985] motion-reduce:active:scale-100 after:pointer-events-none after:absolute after:border-2 after:border-ink after:opacity-0 after:transition-[opacity,scale] after:duration-(--motion-base) after:ease-plain has-[:checked]:after:scale-100 has-[:checked]:after:opacity-100 has-[:focus-visible]:focus-outline-inset"
const ringed = "after:-inset-[5px] after:scale-[0.97]"

const NO_PICTURES: string[] = []

function TilesOnboardingScreen({
  appName = "Plain UI",
  logo,
  platforms = PLATFORMS,
  languages = LANGUAGES,
  sources = SOURCES,
  roles = ROLES,
  uses = USES,
  plans = PLANS,
  currency = "USD",
  yearlyNote = "2 months on us",
  planNote = { title: "Extra time from Maker and up", text: "Run out early and only pay for the extra time you use." },
  points = POINTS,
  agentTypes = AGENT_TYPES,
  agentUses = AGENT_USES,
  pictures = NO_PICTURES,
  defaultStep = "platform",
  defaultAnswers,
  onStepChange,
  history = true,
  plansHref,
  termsHref = "/terms",
  className,
  ...actions
}: TilesOnboardingActions & {
  appName?: string
  /** Your mark, in the app behind the last steps. */
  logo?: React.ReactNode
  /** The two sides of the product. The first one starts chosen. */
  platforms?: TilesOnboardingPlatform[]
  /** The first one starts chosen. */
  languages?: { value: string; label: string }[]
  /** How they heard of you. A "\n" in a label breaks the line. */
  sources?: TilesOnboardingOption[]
  /** Who they are. */
  roles?: TilesOnboardingOption[]
  /** What they want to make. Give each one an `art`. */
  uses?: TilesOnboardingOption[]
  /** Pass an empty list to leave the plans out. */
  plans?: TilesOnboardingPlan[]
  currency?: string
  /** Beside the switch to pay by the year. The switch shows when a plan has a yearly price. */
  yearlyNote?: string
  /** Under the plans. Pass null to leave it out. */
  planNote?: { title: string; text: string } | null
  /** The lines of the tour. */
  points?: { text: string; icon: React.ReactNode }[]
  agentTypes?: TilesOnboardingAgentType[]
  agentUses?: TilesOnboardingOption[]
  /** The addresses of about eight photos somebody could have made with your app. They lie on the tiles, on the card of the tour and in the app behind it. */
  pictures?: string[]
  defaultStep?: TilesOnboardingStep
  /** Answers you have already, to go on from a later step. */
  defaultAnswers?: Partial<TilesOnboardingAnswers>
  /** Called with each new step, to keep the address in step or to count them. */
  onStepChange?: (step: TilesOnboardingStep) => void
  /** Lets the browser's Back button go one step back. Turn it off for a flow in a dialog. */
  history?: boolean
  /** Shows "Browse all plans", with a link. */
  plansHref?: string
  termsHref?: string
  className?: string
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const [answers, setAnswers] = React.useState<TilesOnboardingAnswers>(() => ({
    platform: platforms[0]?.value ?? "",
    name: "",
    language: languages[0]?.value ?? "",
    ofAge: false,
    source: null,
    role: null,
    uses: [],
    plan: null,
    yearly: false,
    share: null,
    agent: null,
    ...defaultAnswers,
  }))
  /* What is typed about the agent, kept while they go back and forth. */
  const [draft, setDraft] = React.useState<TilesOnboardingAgent>(() => ({ type: "", use: "", name: "", goal: "", textOnly: false, ...defaultAnswers?.agent }))
  /* The control that is saving. One thing saves at a time. */
  const [busy, setBusy] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState("")
  const running = React.useRef(false)
  const flow = useFlow(defaultStep, onStepChange, { history, about: JSON.stringify([answers, draft]), name: "tiles-onboarding" })
  const { step, from, moved, leaving, visit: drawn } = useDrawn(flow, LEAVE_FOR, () => setProblem(""))
  const back = ORDER.indexOf(step) < ORDER.indexOf(from ?? step)
  const handOver = useHandOver()
  /* What makes something runs once, also for somebody who left while it ran and comes back. */
  const once = useOnce()
  /* They can leave the step, or the screen, while something is still being saved. */
  const visit = useVisit(() => {
    running.current = false
    setBusy(null)
  }, drawn)

  const platform = platforms.find((p) => p.value === answers.platform) ?? platforms[0]
  const makesAgent = platform?.ends === "agent"
  /* In the order they were picked, so the first one is what the tour is about. */
  const picked = makesAgent ? [] : answers.uses.flatMap((value) => uses.filter((use) => use.value === value))
  const subject = picked[0]?.label ?? platform?.label ?? appName
  const madeAgent = makesAgent ? answers.agent : null
  const questions = (["platform", "about", "source", "role", "uses", "plan"] as const).filter((s) => (s !== "uses" || !makesAgent) && (s !== "plan" || plans.length > 0))
  const counted: readonly TilesOnboardingStep[] = AGENT_STEPS.includes(step) ? AGENT_STEPS : questions
  const progress = counted.includes(step) ? `Step ${counted.indexOf(step) + 1} of ${counted.length}` : undefined

  /* What moves all the time rests while it is out of view. */
  React.useEffect(() => {
    const watch = new IntersectionObserver((seen) => seen.forEach((s) => s.target.toggleAttribute("data-away", !s.isIntersecting)))
    root.current?.querySelectorAll(".tiles-live").forEach((element) => watch.observe(element))
    return () => watch.disconnect()
  }, [drawn])

  /** What an app gets. Answers from the other side stay in the form, in case they switch back, but are left out here. */
  function given(all: TilesOnboardingAnswers): TilesOnboardingAnswers {
    const agent = platforms.find((p) => p.value === all.platform)?.ends === "agent"
    return { ...all, uses: agent ? [] : all.uses, agent: agent ? all.agent : null }
  }

  /** Answers true, so `hold` keeps the step as it is while it leaves. "close" when what is behind is finished. */
  function go(next: TilesOnboardingStep, how?: "close") {
    flow.go(next, how)
    return true
  }

  const ending: TilesOnboardingStep = makesAgent ? "agent-type" : "tour"

  /** The question after this one, or the wait when it was the last. */
  function following(): TilesOnboardingStep {
    return questions[questions.findIndex((s) => s === step) + 1] ?? (actions.onSetup ? "setup" : ending)
  }
  const isLast = step === questions[questions.length - 1]

  /** There is no way back to the questions once the setup runs. */
  const goOn = () => go(following(), isLast ? "close" : undefined)

  function goBack() {
    if (running.current) return
    const before = counted[counted.indexOf(step) - 1]
    if (before) void hold("back", async () => go(before))
  }

  /** Runs one thing at a time and remembers which control started it. `run` asks `isHere` after each wait, and answers true when it goes to another step. */
  async function hold(control: string, run: (isHere: () => boolean) => Promise<boolean | void>) {
    if (running.current || leaving) return
    running.current = true
    setProblem("")
    setBusy(control)
    const isHere = visit()
    if ((await run(isHere)) || !isHere()) return
    running.current = false
    setBusy(null)
  }

  /** Saves and goes on. An answer that is skipped is only cleared once that is saved. */
  function save(patch: Partial<TilesOnboardingAnswers>, next: TilesOnboardingStep, control = "next") {
    const all = { ...answers, ...patch }
    return hold(control, async (isHere) => {
      if (control !== "skip") setAnswers(all)
      const saved = await attempt(() => actions.onSave?.(given(all), step), "That was not saved. Your answers are still here, so try again.")
      if (!isHere()) return
      if (!saved.ok) return setProblem(saved.message)
      setAnswers(all)
      return go(next, next === "done" || isLast ? "close" : undefined)
    })
  }

  /** A tile that was pressed shows its ring for a moment, then the next question comes. */
  function pick(patch: Partial<TilesOnboardingAnswers>, control: string) {
    if (running.current) return
    const all = { ...answers, ...patch }
    void hold(control, async (isHere) => {
      setAnswers(all)
      const [saved] = await Promise.all([attempt(() => actions.onSave?.(given(all), step), "That was not saved. Press Continue to try again."), wait(RING_FOR)])
      if (!isHere()) return
      if (!saved.ok) return setProblem(saved.message)
      return goOn()
    })
  }

  /** The same for the agent, which is saved as a whole at the end. */
  function pickForAgent(patch: Partial<TilesOnboardingAgent>, next: TilesOnboardingStep) {
    void hold("pick", async (isHere) => {
      setDraft({ ...draft, ...patch })
      await wait(RING_FOR)
      if (isHere()) return go(next)
    })
  }

  function choosePlan(plan: string) {
    const all = { ...answers, plan }
    void hold(plan, async (isHere) => {
      /* A second try after a failed save never starts it twice. */
      const chosen = await attempt(() => once("plan", `${plan} ${all.yearly}`, () => actions.onPlan?.(plan, all.yearly)), "That plan could not be started. Try again.")
      if (!isHere()) return
      if (!chosen.ok) return setProblem(chosen.message)
      setAnswers(all)
      const saved = await attempt(() => actions.onSave?.(given(all), "plan"), "That was not saved. Try again.")
      if (!isHere()) return
      if (!saved.ok) return setProblem(saved.message)
      return goOn()
    })
  }

  function createAgent() {
    const agent = { ...draft, name: draft.name.trim(), goal: draft.goal.trim() }
    void hold("next", async (isHere) => {
      const made = await attempt(() => once("agent", JSON.stringify(agent), () => actions.onCreateAgent?.(agent)), "The agent was not made. What you wrote is still here, so try again.")
      if (!isHere()) return
      if (!made.ok) return setProblem(made.message)
      setAnswers((all) => ({ ...all, agent }))
      return go("done", "close")
    })
  }

  const head = { focus: moved, progress }
  const alert = <Problem>{problem}</Problem>

  /** A question with one answer. A press answers it. With the keyboard, Continue or Enter does. */
  const oneOf = (question: "source" | "role", title: string, options: TilesOnboardingOption[]) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (answers[question]) void save({}, following())
      }}
      className="w-full max-w-[768px] pb-[5px]"
    >
      <Title {...head} id="tiles-title">
        {title}
      </Title>
      <div role="radiogroup" aria-labelledby="tiles-title" className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {options.map((option) => (
          <label key={option.value} className={cn(tile, ringed, "flex min-h-[90px] items-start gap-2.5 rounded-[16px] px-3.5 py-[19px] after:rounded-[21px] sm:gap-4 sm:px-5")}>
            <Choice type="radio" name={question} value={option.value} checked={answers[question] === option.value} onChoose={() => !busy && setAnswers({ ...answers, [question]: option.value })} onPress={() => pick({ [question]: option.value }, option.value)} />
            <span className="grid size-[18px] shrink-0 place-items-center *:[grid-area:1/1] [&_svg]:size-[18px]">
              {/* The spinner takes the place of the icon only when the wait is long enough to notice. */}
              <span className={cn(busy === option.value && "tiles-out [animation-delay:240ms]")}>{option.icon}</span>
              {busy === option.value && (
                <span className="tiles-fade [animation-delay:240ms]">
                  <Spinner label="Saving" />
                </span>
              )}
            </span>
            <span className={cn(label, "min-w-0 whitespace-pre-line wrap-break-word")}>{option.label}</span>
          </label>
        ))}
      </div>
      {alert}
      <div className="mt-6 flex gap-2">
        <Button type="button" variant="ghost" className={quiet} onClick={goBack}>
          Back
        </Button>
        {answers[question] ? (
          <Button className={cn(main, "px-3 text-[13px]")} aria-busy={busy === "next"}>
            <Busy on={busy === "next"}>Continue</Busy>
          </Button>
        ) : (
          <Button type="button" variant="ghost" className={quiet} aria-busy={busy === "skip"} onClick={() => save({ [question]: null }, following(), "skip")}>
            <Busy on={busy === "skip"}>Skip</Busy>
          </Button>
        )}
      </div>
    </form>
  )

  const pages: Partial<Record<TilesOnboardingStep, () => React.ReactNode>> = {
    platform: () => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void save({}, following())
        }}
        className="w-full max-w-[768px] pb-0.5"
      >
        <Title {...head} id="tiles-title" className="text-center text-[24px] leading-[30px]" text="You can move between them whenever you like" textClassName="mt-1 text-[18px] leading-7 font-normal">
          Where do you want to begin?
        </Title>
        <div role="radiogroup" aria-labelledby="tiles-title" className="mt-[22px] grid gap-2.5 md:flex">
          {platforms.map((option) => (
            <label key={option.value} className={cn(tile, "block rounded-[16px] p-5 after:-inset-[3px] after:scale-[0.99] after:rounded-[18px]")}>
              <Choice type="radio" name="platform" value={option.value} checked={answers.platform === option.value} onChoose={() => !busy && setAnswers({ ...answers, platform: option.value })} />
              <span className="flex items-center gap-3">
                <span className="relative shrink-0 after:absolute after:-inset-1 after:scale-90 after:rounded-[14px] after:border-2 after:border-ink after:opacity-0 after:transition-[opacity,scale] after:duration-(--motion-base) after:ease-plain group-has-[:checked]/tile:after:scale-100 group-has-[:checked]/tile:after:opacity-100">
                  <Glow glow={option.glow} className="tiles-live size-10 rounded-[10px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[16px] leading-6 font-medium">{option.label}</span>
                  <span className="block text-[14px] leading-5 text-ink-2">{option.text}</span>
                </span>
              </span>
              <span className="mt-5 block border-t border-line pt-5 text-[12px] leading-4 font-medium text-ink-2">What is in it</span>
              <span className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-3 sm:gap-x-0">
                {option.features.map((feature) => (
                  <span key={feature.label} className="flex min-w-0 items-center gap-[7px] text-[14px] leading-5 text-ink-2 [&_svg]:size-[18px] [&_svg]:shrink-0">
                    {feature.icon}
                    {/* The badge goes under the words when there is no room beside them. */}
                    <span className="flex min-w-0 flex-wrap items-center gap-x-[7px] gap-y-1">
                      <span className="min-w-0">{feature.label}</span>
                      {feature.badge && <span className="-my-0.5 rounded-full bg-fill px-2 py-0.5 text-[12px] leading-4 font-medium text-ink sm:leading-5">{feature.badge}</span>}
                    </span>
                  </span>
                ))}
              </span>
            </label>
          ))}
        </div>
        {alert}
        <Button className={cn(main, "mx-auto mt-[23px] flex h-10 rounded-[12px]!")} aria-busy={!!busy}>
          <Busy on={busy === "next"}>Continue</Busy>
        </Button>
      </form>
    ),
    about: () => <About {...head} answers={answers} languages={languages} busy={busy} problem={problem} onEdit={(patch) => setAnswers({ ...answers, ...patch })} onNext={() => save({ name: answers.name.trim() }, following())} onBack={goBack} />,
    source: () => oneOf("source", `Where did you first see ${appName}?`, sources),
    role: () => oneOf("role", "Which of these is closest to you?", roles),
    uses: () => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (answers.uses.length) void save({}, following())
        }}
        className="w-full max-w-[768px] pb-[9px]"
      >
        <Title {...head} id="tiles-title" text="Choose as many as you like" textClassName="mt-[13px]">
          What are you here to make?
        </Title>
        <div role="group" aria-labelledby="tiles-title" className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          {uses.map((option) => {
            const on = answers.uses.includes(option.value)
            return (
              <label key={option.value} className={cn(tile, ringed, "block h-36 rounded-[20px] after:rounded-[25px]")}>
                <Choice type="checkbox" name="uses" value={option.value} checked={on} onChoose={() => !busy && setAnswers({ ...answers, uses: on ? answers.uses.filter((u) => u !== option.value) : [...answers.uses, option.value] })} />
                <span className="absolute inset-x-0 -top-px flex justify-center">{option.art}</span>
                <span className={cn(label, "absolute inset-x-1 top-[102px] text-center")}>{option.label}</span>
              </label>
            )
          })}
        </div>
        {alert}
        <div className="mt-6 flex justify-center gap-2.5">
          <Button type="button" variant="ghost" className={cn(quiet, "w-[97px] text-[14px]")} onClick={goBack}>
            Back
          </Button>
          {answers.uses.length ? (
            <Button className={cn(main, "tiles-fade w-[97px]")} aria-busy={!!busy}>
              <Busy on={busy === "next"}>Continue</Busy>
            </Button>
          ) : (
            <Button type="button" variant="ghost" className={cn(quiet, "w-[97px] text-[14px]")} aria-busy={busy === "skip"} onClick={() => save({ uses: [] }, following(), "skip")}>
              <Busy on={busy === "skip"}>Skip</Busy>
            </Button>
          )}
        </div>
      </form>
    ),
    plan: () => (
      <Plans
        {...head}
        appName={appName}
        plans={plans}
        currency={currency}
        yearly={answers.yearly}
        yearlyNote={yearlyNote}
        note={planNote}
        chosen={answers.plan}
        busy={busy}
        problem={alert}
        plansHref={plansHref}
        onYearly={(yearly) => setAnswers({ ...answers, yearly })}
        onChoose={choosePlan}
        onBack={goBack}
        onSkip={() => save({ plan: null }, following(), "skip")}
      />
    ),
    setup: () => <Setup {...head} glow={platform?.glow} name={platform?.label ?? appName} picks={picked} onSetup={() => attempt(() => actions.onSetup?.(given(answers)), "The setup stopped before it was done. Your answers are still here.")} onReady={() => go(ending, "close")} />,
    "agent-type": () => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (draft.type) void hold("next", async () => go("agent-use"))
        }}
        className="w-full max-w-[642px]"
      >
        <Title {...head} light id="tiles-title" text="Start from nothing or from one that already talks">
          Pick your first agent
        </Title>
        <div role="radiogroup" aria-labelledby="tiles-title" className="mt-[25px] grid gap-[11px] sm:grid-cols-2">
          {agentTypes.map((option) => (
            <label key={option.value} className={cn(tile, ringed, "flex flex-col rounded-[16px] after:rounded-[21px]", !option.chat && "sm:col-span-2")}>
              <Choice type="radio" name="agent-type" value={option.value} checked={draft.type === option.value} onChoose={() => !busy && setDraft({ ...draft, type: option.value })} onPress={() => pickForAgent({ type: option.value }, "agent-use")} />
              {option.chat && <Chat chat={option.chat} />}
              <span className={cn(label, "flex h-[51px] items-center justify-center gap-2.5 [&_svg]:size-[18px]", option.chat && "border-t border-line")}>
                <span className="text-ink-2">{option.icon}</span>
                {option.label}
                {option.badge && <span className="rounded-full bg-(--mint) px-2.5 text-[11px] leading-5 text-(--mint-ink)">{option.badge}</span>}
              </span>
            </label>
          ))}
        </div>
        {draft.type && (
          <Button className={cn(main, "tiles-fade mt-6")} aria-busy={!!busy}>
            Continue
          </Button>
        )}
      </form>
    ),
    "agent-use": () => (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (draft.use) void hold("next", async () => go("agent"))
        }}
        className="w-full max-w-[642px] pb-[26px]"
      >
        <Title {...head} light id="tiles-title" text="Choose the job it does most often">
          Its job
        </Title>
        <div role="radiogroup" aria-labelledby="tiles-title" className="mt-[25px] grid grid-cols-2 gap-[11px] sm:grid-cols-3">
          {agentUses.map((option) => (
            <label key={option.value} className={cn(tile, ringed, "flex min-h-[95px] flex-col items-center gap-3 rounded-[16px] px-2 pt-[23px] pb-5 text-center after:rounded-[21px]", option.value === "other" && "border-dashed")}>
              <Choice type="radio" name="agent-use" value={option.value} checked={draft.use === option.value} onChoose={() => !busy && setDraft({ ...draft, use: option.value })} onPress={() => pickForAgent({ use: option.value }, "agent")} />
              <span className="text-ink-2 [&_svg]:size-[18px]">{option.icon}</span>
              <span className={label}>{option.label}</span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-between">
          <BackButton onClick={goBack} />
          {draft.use && (
            <Button className={cn(main, "tiles-fade h-10 rounded-[12px]!")} aria-busy={!!busy}>
              Continue
            </Button>
          )}
        </div>
      </form>
    ),
    agent: () => <AgentForm {...head} draft={draft} busy={busy} problem={problem} onEdit={(patch) => setDraft({ ...draft, ...patch })} onBack={goBack} onCreate={createAgent} />,
  }

  const inApp = step === "tour" || step === "sharing" || step === "done"

  return (
    <PicturesContext value={pictures}>
      <div ref={root} data-density="comfortable" className={cn(look, "relative isolate flex min-h-svh flex-col overflow-x-clip bg-page text-[14px] text-ink antialiased", className)}>
        <style href="tiles-onboarding" precedence="default">
          {MOTION}
        </style>
        {inApp && <AppBehind appName={appName} logo={logo} name={answers.name} platform={platform} picks={picked} uses={uses} agent={makesAgent && answers.agent} title={subject} arrive={moved && step !== "sharing" && step !== "done"} />}
        {(step === "agent-type" || step === "agent-use" || step === "agent") && (
          <Button type="button" variant="ghost" size="icon" aria-label="Do this later" className="absolute start-4 top-4 z-10 size-9 border-line bg-surface text-ink-2 sm:start-auto sm:end-6 sm:top-6" onClick={() => void hold("close", async () => go("done"))}>
            <XIcon />
          </Button>
        )}
        <main className={cn("flex w-full flex-1 flex-col items-center justify-center", inApp ? "px-4 py-16 sm:py-10" : "px-6 py-20")}>
          {inApp ? (
            <Card arrive={moved}>
              <Media agent={makesAgent && (answers.agent ?? { name: "Your agent", goal: "Give it a name and a job when you are ready" })} subject={picked[0]} />
              <div key={drawn} className={cn(leaving ? "tiles-out" : moved && "tiles-fade")}>
                {step === "tour" && (
                  <div className="px-4 pt-[26px] pb-4">
                    <Title {...head} small>
                      Say hello to {subject}
                    </Title>
                    <ul className="mt-[26px] grid gap-4 px-3">
                      {points.map((point) => (
                        <li key={point.text} className={cn(label, "flex gap-3.5 [&_svg]:mt-px [&_svg]:size-[18px] [&_svg]:shrink-0")}>
                          {point.icon}
                          {point.text}
                        </li>
                      ))}
                    </ul>
                    <Button type="button" className={cn(main, "mt-7 h-10 w-full rounded-[12px]!")} onClick={() => void hold("next", async () => go("sharing"))}>
                      Get started
                    </Button>
                  </div>
                )}
                {step === "sharing" && (
                  <div className="px-4 pt-7 pb-4">
                    <Title {...head} small>
                      Share what you make?
                    </Title>
                    <div className="mt-3.5 grid gap-2.5 px-3 leading-5 text-ink-2">
                      <p>
                        If you say yes, the things you make in {platform?.label ?? appName} can show up in the public gallery. Anyone can look at them there, search for them and start something new from them. Your name is next to your work. Your drafts, files and settings are never part of it. How long things stay up and who looks after them is in the{" "}
                        <a href={termsHref} className="rounded-[3px] font-medium underline underline-offset-2 hover:text-ink focus-ring">
                          sharing terms
                        </a>
                        .
                      </p>
                      <p>If you keep your work private, only you and the people you invite can open it. You can change your mind in Settings at any time. Turning it off stops new work from going public, and what you shared before stays up until you take it down.</p>
                    </div>
                    <div className="px-3">{alert}</div>
                    <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      <Button type="button" variant="outline" className={cn(outline, "h-10 rounded-[12px]!")} aria-busy={busy === "private"} onClick={() => save({ share: false }, "done", "private")}>
                        <Busy on={busy === "private"}>Keep it private</Busy>
                      </Button>
                      <Button type="button" className={cn(main, "h-10 rounded-[12px]!")} aria-busy={busy === "share"} onClick={() => save({ share: true }, "done", "share")}>
                        <Busy on={busy === "share"}>Yes, share my work</Busy>
                      </Button>
                    </div>
                  </div>
                )}
                {step === "done" && (
                  <div className="px-4 pt-7 pb-4">
                    <Title {...head} small>
                      {madeAgent ? `${madeAgent.name} is ready` : answers.name.trim() ? `You're all set, ${answers.name.trim().split(/\s+/)[0]}` : "You're all set"}
                    </Title>
                    <p className="mt-3.5 px-3 leading-5 text-ink-2">
                      {madeAgent
                        ? "Try it out first. You can change what it knows and what it says at any time."
                        : picked.length
                          ? "These are pinned in your sidebar, so you can go straight to them."
                          : makesAgent
                            ? "There is no agent yet. You can make the first one whenever you like."
                            : `Everything in ${platform?.label ?? appName} is ready for you.`}
                    </p>
                    {!madeAgent && picked.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5 px-3">
                        {picked.map((pick, n) => (
                          <li key={pick.value} style={{ animationDelay: `${n * 45}ms` }} className="tiles-rise flex items-center gap-1.5 rounded-full bg-fill py-1 ps-2 pe-2.5 text-[12px] leading-5 font-medium [&_svg]:size-3.5">
                            {pick.icon}
                            {pick.label}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Button type="button" className={cn(main, "mt-7 h-10 w-full rounded-[12px]!")} onClick={() => handOver(() => actions.onDone?.(given(answers)))}>
                      Open {appName}
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ) : (
            <div key={drawn} style={{ "--from": back ? "-10%" : "10%" } as React.CSSProperties} className={cn("flex w-full flex-col items-center", leaving ? "tiles-out" : moved && "tiles-step")}>
              {pages[step]?.()}
            </div>
          )}
        </main>
        {progress && <Dots count={counted.length} at={counted.indexOf(step)} label={progress} className={AGENT_STEPS.includes(step) ? "bottom-5" : "bottom-[46px]"} />}
      </div>
    </PicturesContext>
  )
}

/** The radio or box of a tile. It covers the tile and cannot be seen, so the whole tile takes the press. */
function Choice({ onChoose, onPress, ...props }: { type: "radio" | "checkbox"; name: string; value: string; checked: boolean; onChoose: () => void; onPress?: () => void }) {
  return (
    <input
      {...props}
      onChange={onChoose}
      /* An arrow key clicks a radio too, with a detail of 0. Only a real press goes on. */
      onClick={(event) => event.detail > 0 && onPress?.()}
      className="absolute inset-0 z-10 m-0 size-full cursor-pointer appearance-none rounded-[inherit] opacity-0"
    />
  )
}

/** The title of a step. It takes the focus when the step arrives, but not on the first page. */
function Title({
  focus,
  progress,
  id,
  light,
  small,
  text,
  textClassName,
  className,
  children,
}: {
  focus: boolean
  progress?: string
  id?: string
  light?: boolean
  small?: boolean
  text?: React.ReactNode
  textClassName?: string
  className?: string
  children: React.ReactNode
}) {
  const title = React.useRef<HTMLHeadingElement>(null)
  const about = React.useId()
  React.useEffect(() => {
    if (focus) title.current?.focus({ preventScroll: true })
    if (focus) window.scrollTo({ top: 0 })
  }, [focus])

  return (
    <div className={cn("text-start", className)}>
      <h1
        ref={title}
        id={id}
        tabIndex={-1}
        aria-describedby={about}
        className={cn(
          heading,
          light ? "text-[22px] leading-7 font-medium" : "font-[680] font-stretch-[92%]",
          small && "px-3 text-[18px] leading-6",
          !light && !small && !className && "text-[26px] leading-8 sm:text-[28px] sm:leading-9"
        )}
      >
        {children}
      </h1>
      <div id={about}>
        {progress && <span className="sr-only">{progress}. </span>}
        {text && <p className={cn(light ? cn(heading, "mt-1 text-[16px] leading-6 text-ink-2") : "text-[14px] leading-5 font-medium text-ink-2", textClassName)}>{text}</p>}
      </div>
    </div>
  )
}

/** What went wrong. On a phone the tiles above it are longer than the window, so it comes into view. */
function Problem({ children, className }: { children: string; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (children) box.current?.scrollIntoView({ block: "nearest" })
  }, [children])
  return (
    <div ref={box} role="alert" className={cn("scroll-mb-6", className)}>
      {children && <p className="tiles-fade mt-4 text-[14px] leading-5 font-medium text-danger-ink">{children}</p>}
    </div>
  )
}

/** Keeps the width of the button while it waits. The spinner stays away from a wait too short to notice. */
function Busy({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span className="grid place-items-center">
      <span className={cn("[grid-area:1/1]", on && "tiles-out [animation-delay:160ms]")}>{children}</span>
      {on && (
        <span className="tiles-fade [animation-delay:160ms] [grid-area:1/1]">
          <Spinner label="Saving" />
        </span>
      )}
    </span>
  )
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="outline" className={cn(outline, "h-10 gap-1.5 rounded-[12px]! pe-[17px] has-[>svg:first-child]:ps-2")} onClick={onClick}>
      <ChevronLeftIcon className="text-ink-2" />
      Back
    </Button>
  )
}

function Dots({ count, at, label, className }: { count: number; at: number; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={cn("absolute inset-x-0 mx-auto flex w-fit gap-2", className)}>
      {Array.from({ length: count }, (_, n) => (
        <span key={n} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-(--motion-slow) ease-plain", n === at ? "w-[21px] bg-ink" : "w-1.5 bg-edge")} />
      ))}
    </div>
  )
}

/** A square of soft colours that drift while it is chosen. */
function Glow({ glow, className }: { glow?: TilesOnboardingGlow; className?: string }) {
  if (!glow) return null
  return (
    <span aria-hidden className={cn("relative block overflow-hidden", className)} style={{ background: glow.base }}>
      {glow.spots.map(([colour, x, y, size], n) => (
        <span
          key={n}
          className="tiles-spot absolute"
          style={
            {
              width: `${size}%`,
              height: `${size}%`,
              insetInlineStart: `${x - size / 2}%`,
              top: `${y - size / 2}%`,
              background: `radial-gradient(closest-side, ${colour}, color-mix(in srgb, ${colour} 60%, transparent) 45%, transparent)`,
              "--x": `${n % 2 ? 14 : -12}%`,
              "--y": `${n < 2 ? 10 : -14}%`,
              animationDuration: `${3 + n * 0.7}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  )
}

/** The round face of an agent. */
function Orb({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("tiles-live block shrink-0 overflow-hidden rounded-full", className)}>
      <span className="tiles-turn block size-full bg-(image:--orb)" />
    </span>
  )
}

function About({
  answers,
  languages,
  busy,
  problem,
  onEdit,
  onNext,
  onBack,
  ...head
}: {
  focus: boolean
  progress?: string
  answers: TilesOnboardingAnswers
  languages: { value: string; label: string }[]
  busy: string | null
  problem: string
  onEdit: (patch: Partial<TilesOnboardingAnswers>) => void
  onNext: () => void
  onBack: () => void
}) {
  const id = React.useId()
  const box = React.useRef<HTMLButtonElement>(null)
  const [missing, setMissing] = React.useState(false)

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) return
        if (!answers.ofAge) {
          setMissing(true)
          box.current?.focus()
          return
        }
        onNext()
      }}
      className="w-full max-w-[512px] md:min-h-[525px]"
    >
      <Title {...head}>A few things about you first</Title>
      <label htmlFor={`${id}-name`} className={cn(label, "mt-5 block")}>
        What should we call you? <span className="font-normal text-ink-2">(optional)</span>
      </label>
      <Input id={`${id}-name`} name="name" autoComplete="given-name" maxLength={80} placeholder="Your name" value={answers.name} onChange={(event) => onEdit({ name: event.target.value })} className={cn(field, "mt-[5px] h-10")} />
      <span id={`${id}-language`} className={cn(label, "mt-[23px] block")}>
        Which language do you like best?
      </span>
      <Select value={answers.language} onValueChange={(language) => onEdit({ language })}>
        <SelectTrigger aria-labelledby={`${id}-language ${id}-value`} id={`${id}-value`} className={cn(field, "mt-[5px] h-10 w-full font-medium")}>
          <span className="flex items-center gap-2">
            <GlobeIcon className="text-ink-2" />
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent data-density="comfortable" className={cn(look, "rounded-[12px]")}>
          {languages.map((language) => (
            <SelectItem key={language.value} value={language.value}>
              {language.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="mt-6 flex gap-3">
        <Checkbox
          ref={box}
          id={`${id}-age`}
          checked={answers.ofAge}
          aria-invalid={missing}
          aria-describedby={missing ? `${id}-problem` : undefined}
          onCheckedChange={(on) => {
            setMissing(false)
            onEdit({ ofAge: on === true })
          }}
          className="size-5 rounded-[6px] [&_svg]:size-3.5"
        />
        <label htmlFor={`${id}-age`} className="cursor-pointer text-[14px] leading-[21px] font-medium">
          I confirm that I am at least 18 years old, or the age where I live at which I can sign for myself.
        </label>
      </div>
      <div id={`${id}-problem`}>
        <Problem>{missing ? "Tick the box to go on. You have to be of age to use this." : problem}</Problem>
      </div>
      <div className="mt-6 flex gap-2">
        <Button className={cn(main, "min-w-14 px-3")} aria-busy={busy === "next"}>
          <Busy on={busy === "next"}>Next</Busy>
        </Button>
        <Button type="button" variant="ghost" className={cn(quiet, "text-[14px]")} onClick={onBack}>
          Back
        </Button>
      </div>
    </form>
  )
}

/* How far one card is from the next. */
const CARD = 294

function Plans({
  appName,
  plans,
  currency,
  yearly,
  yearlyNote,
  note,
  chosen,
  busy,
  problem,
  plansHref,
  onYearly,
  onChoose,
  onBack,
  onSkip,
  ...head
}: {
  focus: boolean
  progress?: string
  appName: string
  plans: TilesOnboardingPlan[]
  currency: string
  yearly: boolean
  yearlyNote: string
  note: { title: string; text: string } | null
  chosen: string | null
  busy: string | null
  problem: React.ReactNode
  plansHref?: string
  onYearly: (yearly: boolean) => void
  onChoose: (plan: string) => void
  onBack: () => void
  onSkip: () => void
}) {
  const id = React.useId()
  const track = React.useRef<HTMLUListElement>(null)
  const [ends, setEnds] = React.useState({ start: true, end: plans.length <= 3 })

  const earlier = React.useRef<HTMLButtonElement>(null)
  const more = React.useRef<HTMLButtonElement>(null)
  const onArrow = React.useRef(false)

  const measure = React.useCallback(() => {
    const row = track.current
    if (!row) return
    onArrow.current = [earlier.current, more.current].some((button) => button !== null && button === document.activeElement)
    const gone = Math.abs(row.scrollLeft)
    setEnds({ start: gone < 4, end: gone > row.scrollWidth - row.clientWidth - 4 })
  }, [])

  React.useEffect(() => {
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [measure])

  /* An arrow goes away at its end of the row. When it had the focus, the other one takes it. */
  React.useEffect(() => {
    if (onArrow.current && document.activeElement === document.body) (more.current ?? earlier.current)?.focus({ preventScroll: true })
  }, [ends.start, ends.end])

  function slide(by: number) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const side = getComputedStyle(track.current!).direction === "rtl" ? -1 : 1
    track.current!.scrollBy({ left: by * side * 3 * CARD, behavior: still ? "auto" : "smooth" })
  }

  /** With the keyboard, a card that is cut off comes to the start of the row. A press leaves the row where it is. */
  function show(event: React.FocusEvent<HTMLLIElement>) {
    if (!event.target.matches(":focus-visible")) return
    const card = event.currentTarget.getBoundingClientRect()
    const column = track.current!.parentElement!.getBoundingClientRect()
    if (card.left < column.left - 1 || card.right > column.right + 1) event.currentTarget.scrollIntoView({ block: "nearest", inline: "start" })
  }

  const arrow = "absolute top-[210px] z-10 hidden size-9 rounded-[10px]! border-line bg-surface text-ink shadow-none hover:bg-hover lg:inline-flex"
  const amount = (value: number) => money(value, currency, { minimumFractionDigits: value % 100 ? 2 : 0 })
  const hasYearly = plans.some((plan) => plan.yearly !== undefined)

  return (
    <div className="w-full max-w-[868px] pb-1.5">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 sm:px-4">
        <div className="sm:pt-[5px]">
          <Title {...head} text="Choose a plan that fits what you make" textClassName="mt-[13px]">
            Get more out of {appName}
          </Title>
        </div>
        {hasYearly && (
          <div className="mt-[5px] flex items-center gap-2 text-[14px] leading-6">
            <span aria-hidden className={cn(yearly && "text-ink-2")}>
              Monthly
            </span>
            <Switch id={`${id}-yearly`} aria-label="Pay by the year" checked={yearly} onCheckedChange={onYearly} className="h-5 w-9 [--thumb:16px] [--travel:16px]" />
            <label htmlFor={`${id}-yearly`} className="cursor-pointer">
              Yearly
            </label>
            {yearlyNote && <span className="rounded-full bg-(--mint) px-[11px] text-[12px] font-medium text-(--mint-ink)">{yearlyNote}</span>}
          </div>
        )}
      </div>
      <div className="relative mt-3">
        {/* It runs to the edges of the window, and on a wide one it is cut off at the end of the column. */}
        <ul
          ref={track}
          onScroll={measure}
          tabIndex={-1}
          aria-label="Plans"
          className="ms-[calc(50%-50vw)] flex w-screen snap-x snap-mandatory scroll-px-6 gap-6 overflow-x-auto overscroll-x-contain px-6 pt-12 pb-[13px] outline-none [scrollbar-width:none] lg:scroll-px-[calc(50vw-430px)] lg:px-[calc(50vw-430px)] lg:[clip-path:inset(0_calc(50vw-438px)_0_0)]"
        >
          {plans.map((plan) => {
            const offer = !yearly && plan.price !== null && plan.firstMonth !== undefined
            const price = yearly ? (plan.yearly ?? plan.price) : offer ? plan.firstMonth! : plan.price
            return (
              <li key={plan.value} onFocus={show} className="relative flex w-[270px] shrink-0 snap-start">
                {plan.popular && (
                  <span className="absolute -inset-x-1 -top-9 -bottom-1 rounded-[24px] bg-fill">
                    <span className="flex h-10 items-center justify-center gap-1.5 text-[12px] font-medium">
                      <StarIcon variant="solid" className="size-3.5" />
                      Most picked
                    </span>
                  </span>
                )}
                <div className={cn("relative flex w-full flex-col rounded-(--card-radius) border border-line bg-surface p-5", plan.popular && "border-transparent shadow-[0_1px_3px_rgb(0_0_0/0.18)] dark:border-line dark:shadow-none")}>
                  <div className="flex min-h-7 items-center justify-between gap-2">
                    <h2 className="text-[18px] leading-7 font-medium">{plan.label}</h2>
                    {offer && <span className="tiles-fade rounded-full bg-(--mint) px-2.5 text-[12px] leading-6 font-medium text-(--mint-ink)">First month {Math.round((1 - plan.firstMonth! / plan.price!) * 100)}% off</span>}
                  </div>
                  <p className="mt-2.5 flex h-10 items-baseline text-[28px] leading-9 font-bold tracking-[-0.01em] tabular-nums">
                    {offer && (
                      <s className="me-2 text-[20px] font-bold text-ink-2">
                        <span className="sr-only">Usually </span>
                        {amount(plan.price!)}
                      </s>
                    )}
                    <span key={String(price)} className="tiles-fade">
                      {price === null ? "Custom" : amount(price)}
                    </span>
                    {price !== null && <span className="text-[16px] font-normal tracking-normal">/month</span>}
                  </p>
                  <p className="mt-2 min-h-10 leading-5 text-ink-2">{plan.text}</p>
                  <ul className="mt-5 mb-8 grid gap-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 leading-5">
                        <CircleCheckIcon variant="solid" play="none" className="mt-px size-[18px] shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button type="button" variant="outline" aria-label={`${plan.action ?? "Choose plan"}: ${plan.label}`} aria-busy={busy === plan.value} className={cn(outline, "mt-auto w-full", chosen === plan.value && "border-ink")} onClick={() => onChoose(plan.value)}>
                    <Busy on={busy === plan.value}>{chosen === plan.value ? "Your plan" : (plan.action ?? "Choose plan")}</Busy>
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
        {!ends.start && (
          <Button ref={earlier} type="button" variant="outline" size="icon" aria-label="Earlier plans" className={cn(arrow, "end-[calc(100%+9px)]")} onClick={() => slide(-1)}>
            <ChevronLeftIcon />
          </Button>
        )}
        {!ends.end && (
          <Button ref={more} type="button" variant="outline" size="icon" aria-label="More plans" className={cn(arrow, "start-[calc(100%+9px)]")} onClick={() => slide(1)}>
            <ChevronRightIcon />
          </Button>
        )}
      </div>
      {note && (
        <div className="mt-[5px] rounded-[16px] bg-canvas px-4 py-4 text-center text-[14px] leading-6 font-medium text-ink-2">
          <p className="font-semibold text-ink">{note.title}</p>
          <p>{note.text}</p>
        </div>
      )}
      <div className="text-center">{problem}</div>
      <div className="relative mx-auto mt-[21px] flex w-fit gap-2">
        <Button type="button" variant="ghost" className={cn(quiet, "text-[14px] sm:absolute sm:end-full sm:me-2")} onClick={onBack}>
          Back
        </Button>
        <Button type="button" variant="outline" className={cn(outline, "px-3")} aria-busy={busy === "skip"} onClick={onSkip}>
          <Busy on={busy === "skip"}>Skip</Busy>
        </Button>
        {plansHref && (
          <Button asChild variant="outline" className={cn(outline, "px-3")}>
            <a href={plansHref}>Browse all plans</a>
          </Button>
        )}
      </div>
    </div>
  )
}

/** The wait. The ring that marks a chosen square is the progress here. */
function Setup({ glow, name, picks, onSetup, onReady, ...head }: { focus: boolean; glow?: TilesOnboardingGlow; name: string; picks: TilesOnboardingOption[]; onSetup: () => Promise<{ ok: boolean; message?: string }>; onReady: () => void }) {
  const [state, setState] = React.useState<"working" | "ready" | "failed">("working")
  const [message, setMessage] = React.useState("")
  const [again, setAgain] = React.useState(0)
  const visit = useVisit()
  /* The setup that runs. Coming back to the page waits for it, and does not start another. */
  const work = React.useRef<ReturnType<typeof onSetup>>(undefined)

  async function run() {
    setState("working")
    const isHere = visit()
    const [made] = await Promise.all([(work.current ??= onSetup()), wait(SETUP_FOR)])
    if (!isHere()) return
    if (!made.ok) {
      work.current = undefined
      setMessage(made.message ?? "")
      return setState("failed")
    }
    setState("ready")
    await wait(520)
    if (isHere()) onReady()
  }

  const start = useLatest(() => void (state === "failed" || run()))
  React.useEffect(() => {
    const soon = setTimeout(() => start())
    return () => clearTimeout(soon)
  }, [start])

  return (
    <div className="flex w-full max-w-[640px] flex-col items-center text-center">
      <span className="relative mb-9">
        <Glow glow={glow} className={cn("tiles-live size-20 rounded-[20px]", state !== "failed" && "tiles-on")} />
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-2.5 size-[100px]">
          <rect x={1.5} y={1.5} width={97} height={97} rx={28.5} fill="none" className="stroke-line" strokeWidth={3} />
          <rect
            key={state === "failed" ? "failed" : "running"}
            x={1.5}
            y={1.5}
            width={97}
            height={97}
            rx={28.5}
            fill="none"
            pathLength={100}
            strokeDasharray={100}
            strokeWidth={3}
            strokeLinecap="round"
            className={cn("stroke-ink", state === "working" && "tiles-fill", state === "failed" && "hidden")}
          />
        </svg>
      </span>
      {/* The button they pressed goes away while it tries again, so a new title takes the focus. */}
      <Title key={again} {...head} focus={head.focus || again > 0} className="text-center text-[24px] leading-[30px]">
        {state === "failed" ? `${name} is not ready yet` : state === "ready" ? `${name} is ready` : `Setting up ${name}`}
      </Title>
      <p role="status" className="mt-1 text-[16px] leading-7 text-ink-2">
        {state === "working" ? "This takes a few seconds" : state === "ready" ? "Here we go" : ""}
      </p>
      {picks.length > 0 && (
        <ul aria-label="What you picked" className="mt-7 flex flex-wrap justify-center gap-1.5">
          {picks.map((pick, n) => (
            <li key={pick.value} style={{ animationDelay: `${200 + n * 110}ms` }} className="tiles-rise flex items-center gap-1.5 rounded-full bg-fill py-1 ps-2 pe-2.5 text-[12px] leading-5 font-medium [&_svg]:size-3.5">
              {pick.icon}
              {pick.label}
            </li>
          ))}
        </ul>
      )}
      <Problem>{state === "failed" ? message : ""}</Problem>
      {state === "failed" && (
        <Button
          type="button"
          autoFocus
          className={cn(main, "mt-6")}
          onClick={() => {
            setAgain(again + 1)
            void run()
          }}
        >
          Try again
        </Button>
      )}
    </div>
  )
}

/** How a kind of agent talks. */
function Chat({ chat }: { chat: { from: "person" | "agent"; text: string }[] }) {
  return (
    <span className="flex flex-1 flex-col justify-end gap-1 px-5 pt-5 pb-[19px] text-[12px] leading-[16.5px]">
      {chat.map((line, n) =>
        line.from === "person" ? (
          <span key={n} className="mb-2 w-[210px] max-w-full self-end rounded-[12px] bg-primary px-2.5 py-2 text-start text-primary-foreground">
            {line.text}
          </span>
        ) : (
          <span key={n} className="flex items-end gap-1.5">
            {n === chat.length - 1 ? <Orb className="size-5" /> : <span className="w-5 shrink-0" />}
            <span className="max-w-[185px] rounded-[12px] bg-fill px-2.5 py-2 text-start">{line.text}</span>
          </span>
        )
      )}
    </span>
  )
}

function AgentForm({
  draft,
  busy,
  problem,
  onEdit,
  onBack,
  onCreate,
  ...head
}: {
  focus: boolean
  progress?: string
  draft: TilesOnboardingAgent
  busy: string | null
  problem: string
  onEdit: (patch: Partial<TilesOnboardingAgent>) => void
  onBack: () => void
  onCreate: () => void
}) {
  const id = React.useId()
  const [asked, setAsked] = React.useState(false)
  const name = React.useRef<HTMLInputElement>(null)
  const goal = React.useRef<HTMLTextAreaElement>(null)
  const noName = !draft.name.trim()
  const noGoal = !draft.goal.trim()
  const star = <span aria-hidden className="ms-1 text-danger-ink">*</span>

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) return
        setAsked(true)
        if (noName) return name.current?.focus()
        if (noGoal) return goal.current?.focus()
        onCreate()
      }}
      className="w-full max-w-[642px]"
    >
      <Title {...head} light text="Give it a name and say what it is for">
        Finish your agent
      </Title>
      <label htmlFor={`${id}-name`} className={cn(label, "mt-[25px] block")}>
        Name{star}
      </label>
      <div className="relative mt-2">
        <Input
          ref={name}
          id={`${id}-name`}
          required
          maxLength={NAME_LENGTH}
          autoComplete="off"
          placeholder="Such as Robin"
          value={draft.name}
          onChange={(event) => onEdit({ name: event.target.value })}
          aria-invalid={asked && noName}
          aria-describedby={cn(asked && noName && `${id}-name-problem`, `${id}-count`)}
          className={cn(field, "h-12 pe-16")}
        />
        <span id={`${id}-count`} className="pointer-events-none absolute end-3 top-[15px] text-[12px] leading-[18px] text-ink-2 tabular-nums">
          <span aria-hidden>
            {draft.name.length}/{NAME_LENGTH}
          </span>
          <span className="sr-only">At most {NAME_LENGTH} letters</span>
        </span>
      </div>
      <div id={`${id}-name-problem`} role="alert">
        {asked && noName && <p className="tiles-fade mt-2 leading-5 font-medium text-danger-ink">Your agent needs a name.</p>}
      </div>
      <label htmlFor={`${id}-goal`} className={cn(label, "mt-6 block")}>
        What it is for{star}
      </label>
      <Textarea
        ref={goal}
        id={`${id}-goal`}
        required
        maxLength={2000}
        placeholder="Say what you want it to get done…"
        value={draft.goal}
        onChange={(event) => onEdit({ goal: event.target.value })}
        aria-invalid={asked && noGoal}
        aria-describedby={asked && noGoal ? `${id}-goal-problem` : undefined}
        className={cn(field, "mt-2 min-h-[105px] py-3 leading-5")}
      />
      <div id={`${id}-goal-problem`} role="alert">
        {asked && noGoal && <p className="tiles-fade mt-2 leading-5 font-medium text-danger-ink">Say in a few words what it should do.</p>}
      </div>
      <label className="mt-6 flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] bg-fill px-3 py-2">
        <Switch checked={draft.textOnly} onCheckedChange={(textOnly) => onEdit({ textOnly })} aria-describedby={`${id}-text`} className="h-5 w-9 [--thumb:16px] [--travel:16px]" />
        <span className="leading-5">
          <span className="me-2 font-medium">Text only</span>
          <span id={`${id}-text`} className="text-ink-2">
            It writes back and never uses a voice
          </span>
        </span>
      </label>
      <Problem>{problem}</Problem>
      <div className="mt-6 flex justify-between gap-3">
        <BackButton onClick={onBack} />
        <Button className={cn(main, "h-10 min-w-[121px] rounded-[12px]!", (noName || noGoal) && "bg-(--idle) hover:bg-(--idle)")} aria-busy={busy === "next"}>
          <Busy on={busy === "next"}>Make agent</Busy>
        </Button>
      </div>
    </form>
  )
}

/** The card over the app. Its height follows what is in it. */
function Card({ arrive, children }: { arrive: boolean; children: React.ReactNode }) {
  const inner = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number>()
  React.useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize))
    if (inner.current) watch.observe(inner.current)
    return () => watch.disconnect()
  }, [])

  return (
    <div
      style={{ height }}
      className={cn("relative z-10 w-full max-w-[512px] overflow-hidden rounded-[24px] bg-surface shadow-[0_16px_40px_-12px_rgb(0_0_0/0.24),0_2px_6px_rgb(0_0_0/0.06)] transition-[height] duration-[320ms] ease-plain motion-reduce:transition-none dark:outline dark:outline-line", arrive && "tiles-rise")}
    >
      <div ref={inner}>{children}</div>
    </div>
  )
}

/** One of your photos. Without any it is a plain field. */
function Scene({ of, className }: { of: number; className?: string }) {
  const photo = usePicture(of)
  return (
    <span className={cn("block overflow-hidden bg-hover", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo && <img src={photo} alt="" className="block size-full object-cover" />}
    </span>
  )
}

/* Which picture lies where on the wall behind the card, row by row. */
const WALL = [4, 0, 5, 2, 7, 1, 1, 3, 6, 0, 5, 3, 7, 4, 2, 1, 6, 0, 5, 2, 3, 7, 4, 1, 0, 6, 1, 5, 3, 2, 2, 7, 0, 4, 6, 5]

/** The picture on top of the card: a wall that drifts, with a small piece of the app on it. */
function Media({ agent, subject }: { agent: (Pick<TilesOnboardingAgent, "name" | "goal"> & { textOnly?: boolean }) | false; subject?: TilesOnboardingOption }) {
  const chip = "flex items-center gap-1.5 whitespace-nowrap [&_svg]:size-4"
  return (
    <div aria-hidden className="tiles-live relative h-[260px] overflow-hidden bg-surface">
      <div className="absolute inset-x-0 -top-[150px] mx-auto w-[752px] -translate-x-[60px] rotate-30">
        <div className="tiles-wall grid grid-cols-6 gap-2.5">
          {WALL.map((scene, n) => (
            <Scene key={n} of={scene} className={cn("h-[82px] rounded-[12px]", Math.floor(n / 6) % 2 && "translate-x-[34px]")} />
          ))}
        </div>
      </div>
      <div className="absolute inset-x-4 top-[42px] mx-auto h-[176px] max-w-[440px] overflow-hidden rounded-[16px] bg-surface shadow-[0_4px_16px_rgb(0_0_0/0.12)]">
        {agent ? (
          <div className="flex h-full flex-col p-4 text-[13px] leading-[18px]">
            <div className="flex items-center gap-2.5">
              <Orb className="size-9" />
              <span className="min-w-0">
                <span className="block truncate text-[14px] leading-5 font-medium">{agent.name}</span>
                <span className="block truncate text-[12px] leading-4 text-ink-2">{agent.textOnly ? "Answers in text" : "Answers out loud"}</span>
              </span>
            </div>
            <span className="tiles-rise mt-3 max-w-[280px] self-start rounded-[12px] bg-fill px-3 py-2 [animation-delay:300ms]">{agent.textOnly === undefined ? "Hi." : `Hi, I'm ${agent.name}.`} What can I do for you?</span>
            <span className="mt-auto truncate text-ink-2">{agent.goal}</span>
          </div>
        ) : (
          <>
            <Scene of={2} className="absolute start-[7px] top-[7px] h-[70px] w-[118px] rounded-[10px]" />
            <span className="absolute start-[133px] top-[7px] flex h-[70px] w-[118px] items-center justify-center gap-1.5 rounded-[10px] bg-fill text-[12px] font-medium text-ink-2 max-sm:hidden">
              <PaperclipIcon className="size-4" />
              Add
            </span>
            <span className="absolute end-[9px] top-[9px] flex items-center rounded-[10px] bg-fill p-0.5 text-[12px] leading-4 font-medium">
              <span className="px-2 text-ink-2 max-sm:hidden">
                <PencilIcon className="size-4" />
              </span>
              <span className="flex items-center gap-1.5 rounded-[9px] bg-surface px-2 py-[7px] shadow-[0_1px_2px_rgb(0_0_0/0.14)]">
                <span className="[&_svg]:size-4">{subject?.icon ?? <Glyph d={FILM} />}</span>
                {subject?.label ?? "Film"}
              </span>
            </span>
            <span className="absolute start-4 top-[96px] text-[15px] leading-5 text-ink-2">Say what you want to make…</span>
            <span className="absolute start-[17px] top-[142px] flex gap-3 text-[13px] leading-4 text-ink-2 sm:gap-[18px]">
              <span className={chip}>
                <SparklesIcon /> Fast
              </span>
              <span className={chip}>
                <ClockIcon /> 2 min
              </span>
              <span className={cn(chip, "max-sm:hidden")}>
                <Glyph d={VOLUME} /> Sound on
              </span>
            </span>
            <span className="absolute end-[9px] top-[133px] grid size-[34px] place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowUpIcon className="size-4" />
            </span>
          </>
        )}
      </div>
    </div>
  )
}

/* The heights of the pictures in the app, column by column. */
const COLUMNS: [scene: number, height: number][][] = [
  [[0, 158], [3, 320], [6, 220]],
  [[5, 254], [7, 170], [1, 260]],
  [[6, 158], [1, 160], [3, 158], [0, 220]],
  [[4, 378], [2, 300]],
]

/** The app the last steps lie on, under a veil. It knows what they answered. Nobody can use it, so it is hidden from a screen reader. */
function AppBehind({ appName, logo, name, platform, picks, uses, agent, title, arrive }: { appName: string; logo?: React.ReactNode; name: string; platform?: TilesOnboardingPlatform; picks: TilesOnboardingOption[]; uses: TilesOnboardingOption[]; agent: TilesOnboardingAgent | null | false; title: string; arrive: boolean }) {
  const pinned = picks.length ? picks : agent === false && uses.length ? uses.slice(0, 6) : (platform?.features.map((f) => ({ value: f.label, ...f })) ?? [])
  const row = "flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 [&_svg]:size-[18px]"
  const person = name.trim()
  return (
    <div aria-hidden inert className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", arrive && "tiles-fade")}>
      <div className="absolute inset-0 flex">
        <div className="hidden w-[255px] shrink-0 flex-col border-e border-line bg-canvas px-3 lg:flex">
          <span className={cn(heading, "flex h-[50px] items-center gap-2 px-2 text-[16px] font-[680] font-stretch-[92%]")}>
            {logo}
            {appName}
          </span>
          <span className="mt-[7px] flex h-[38px] items-center gap-2.5 rounded-[10px] border border-line bg-surface px-2.5 font-medium">
            <Glow glow={platform?.glow} className="size-4 rounded-full" />
            <span className="flex-1">{platform?.label}</span>
            <ChevronsUpDownIcon className="size-4 text-ink-2" />
          </span>
          <span className="mt-2 text-ink-2">
            <span className={row}><UserIcon />{person ? `${person.split(/\s+/)[0]}'s space` : "My space"}</span>
            <span className={row}><FileTextIcon />Files</span>
            <span className={row}><AtSignIcon />People</span>
          </span>
          <span className="mt-4 px-2 leading-7 text-ink-2">Pinned</span>
          {pinned.slice(0, 8).map((pick, n) => (
            <span key={pick.value} className={cn(row, "text-ink-2", n === 0 && "bg-fill text-ink")}>
              {pick.icon}
              {pick.label}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="flex h-[50px] items-center gap-2 border-b border-line px-6 text-ink-2">
            {title === platform?.label ? appName : platform?.label}
            <ChevronRightIcon className="size-3.5" />
            <span className="flex-1 truncate font-medium text-ink">{title}</span>
            <span className="flex h-[30px] items-center rounded-[9px] border border-line px-3 text-[13px] font-medium text-ink">Help</span>
            <span className="grid size-[30px] place-items-center rounded-full border border-line bg-fill text-[12px] font-medium text-ink">{person ? person[0].toUpperCase() : <UserIcon className="size-4" />}</span>
          </div>
          <div className="px-6 pt-8 lg:px-[52px]">
            <span className={cn(heading, "block text-[24px] leading-9 font-[680] font-stretch-[92%]")}>{title}</span>
            <span className="mt-3 flex h-10 items-center gap-5 border-b border-line font-medium text-ink-2">
              <span className="flex h-10 items-center border-b border-ink px-1 text-ink">{agent === false ? "Ideas" : "All"}</span>
              Yours
            </span>
            <span className="mt-4 flex h-10 items-center gap-2 rounded-[10px] border border-line px-3 text-ink-2">
              <SearchIcon className="size-4" />
              {agent === false ? "Search ideas" : "Search agents"}
            </span>
            {agent !== false && (
              <span className="mt-4 block">
                <span className="flex h-9 items-center border-b border-line text-[13px] text-ink-2">
                  <span className="flex-1">Name</span>
                  <span className="w-1/2">What it is for</span>
                </span>
                {agent ? (
                  <span className="flex h-14 items-center border-b border-line">
                    <span className="flex min-w-0 flex-1 items-center gap-2.5 pe-4 font-medium">
                      <Orb className="size-6" />
                      <span className="truncate">{agent.name}</span>
                    </span>
                    <span className="w-1/2 truncate text-ink-2">{agent.goal}</span>
                  </span>
                ) : (
                  <span className="flex h-14 items-center text-ink-2">No agents yet</span>
                )}
              </span>
            )}
            {agent === false && (
              <span className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                {COLUMNS.map((column, n) => (
                  <span key={n} className={cn("flex flex-col gap-2", n > 1 && "max-md:hidden")}>
                    {column.map(([scene, height], m) => (
                      <span key={m} style={{ height }}>
                        <Scene of={scene} className="h-full rounded-[8px]" />
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            )}
          </div>
          {agent === false && (
            <>
              <div className="absolute inset-x-0 bottom-0 h-[270px] bg-linear-to-t from-page from-20% to-transparent" />
              <div className="absolute inset-x-6 bottom-8 mx-auto flex h-[187px] max-w-[680px] flex-col rounded-[20px] border border-line bg-surface p-4 text-ink-2 shadow-[0_4px_16px_rgb(0_0_0/0.08)]">
                <span className="flex h-16 w-28 items-center justify-center gap-1.5 rounded-[10px] bg-fill text-[12px] font-medium">
                  <PaperclipIcon className="size-4" />
                  Add
                </span>
                <span className="mt-6 text-[16px] leading-6">Say what you want to make…</span>
                <span className="mt-auto flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <SparklesIcon className="size-4" /> Fast
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                    <ArrowUpIcon className="size-4" />
                  </span>
                </span>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="absolute inset-0 bg-(--veil)" />
    </div>
  )
}

export {
  TilesOnboardingScreen,
  type TilesOnboardingAgent,
  type TilesOnboardingAgentType,
  type TilesOnboardingAnswers,
  type TilesOnboardingGlow,
  type TilesOnboardingOption,
  type TilesOnboardingPlan,
  type TilesOnboardingPlatform,
  type TilesOnboardingStep,
}
