import { cn } from "@/lib/utils"

/**
 * The logo, on a 32 grid: a button grows into a card, then into a screen. `stone` is the button and `body` the
 * other two. This is the only place it is drawn. A screen takes your logo through its `logo` prop, and some show
 * this one until you pass it. The lines are curves only, for the footer of the website. `small` sits on whole pixels, for 24 pixels and under.
 */
const MARK = {
  body: "M18 2C18 2 27 2 27 2C29.21 2 31 3.79 31 6C31 6 31 26 31 26C31 28.21 29.21 30 27 30C27 30 18 30 18 30C15.79 30 14 28.21 14 26C14 26 14 6 14 6C14 3.79 15.79 2 18 2ZM8.7 7C8.7 7 9.3 7 9.3 7C10.79 7 12 8.21 12 9.7C12 9.7 12 22.3 12 22.3C12 23.79 10.79 25 9.3 25C9.3 25 8.7 25 8.7 25C7.21 25 6 23.79 6 22.3C6 22.3 6 9.7 6 9.7C6 8.21 7.21 7 8.7 7Z",
  stone: "M2.5 11.5C3.33 11.5 4 12.17 4 13C4 13 4 19 4 19C4 19.83 3.33 20.5 2.5 20.5C1.67 20.5 1 19.83 1 19C1 19 1 13 1 13C1 12.17 1.67 11.5 2.5 11.5Z",
  small: {
    body: "M18.5 2C18.5 2 27.5 2 27.5 2C29.99 2 32 4.01 32 6.5C32 6.5 32 25.5 32 25.5C32 27.99 29.99 30 27.5 30C27.5 30 18.5 30 18.5 30C16.01 30 14 27.99 14 25.5C14 25.5 14 6.5 14 6.5C14 4.01 16.01 2 18.5 2ZM8.6 8C8.6 8 9.4 8 9.4 8C10.84 8 12 9.16 12 10.6C12 10.6 12 21.4 12 21.4C12 22.84 10.84 24 9.4 24C9.4 24 8.6 24 8.6 24C7.16 24 6 22.84 6 21.4C6 21.4 6 10.6 6 10.6C6 9.16 7.16 8 8.6 8Z",
    stone: "M2 12C3.1 12 4 12.9 4 14C4 14 4 18 4 18C4 19.1 3.1 20 2 20C.9 20 0 19.1 0 18C0 18 0 14 0 14C0 12.9 .9 12 2 12Z",
  },
}

type PlainMarkProps = {
  /** Turn it off over 24 pixels. */
  small?: boolean
  /** One colour, for a coloured background where the accent would not show. */
  mono?: boolean
  /** Its size, which is the size of the text without one, and its colour, which is the colour of the text. */
  className?: string
}

/** The mark alone. The card and the screen take the colour of the text, and the button takes `--brand`. */
function PlainMark({ small = true, mono = false, className }: PlainMarkProps) {
  const { body, stone } = small ? MARK.small : MARK
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-[1em] shrink-0 overflow-visible fill-current", className)}>
      <path d={body} />
      <path d={stone} className={cn(!mono && "fill-brand")} />
    </svg>
  )
}

/** The mark in one colour on a tile, for a place that holds an app icon. `className` sets its size and colours. */
function PlainTile({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-[1em] shrink-0 place-items-center rounded-[30%] bg-ink text-page", className)}>
      <PlainMark mono className="size-[74%]" />
    </span>
  )
}

export { MARK, PlainMark, PlainTile }
