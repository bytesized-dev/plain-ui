"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A QR code, encoded here from ISO/IEC 18004 with no package. The text goes in
 * as bytes of UTF-8, and the smallest of the 40 sizes (versions) that holds it
 * is used. The picture is one SVG path, so the server and the browser draw the
 * same thing and it stays sharp at any size.
 *
 * Readers look for dark squares on a light ground with an empty edge around
 * them, so the tile is white in dark mode too.
 */
function QrCode({
  value,
  label,
  level = "M",
  quietZone = 4,
  tooLong = "Too long for a QR code",
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** What a reader gets: a link, a ticket number, any text. */
  value: string
  /** What the code is for. Screen readers say it instead of the picture. */
  label: string
  /** How much of the code can be dirty or covered: about 7, 15, 25 or 30%. */
  level?: QrLevel
  /** The empty edge, in squares of the code. The standard asks for 4. */
  quietZone?: number
  /** Shown on the tile when the value does not fit in any QR code. */
  tooLong?: React.ReactNode
}) {
  const code = React.useMemo(() => {
    const rows = encodeQr(value, level)
    return rows && { size: rows.length, path: toPath(rows) }
  }, [value, level])
  const tile = "size-32 shrink-0 rounded-lg bg-white text-black forced-color-adjust-none"

  if (!code) {
    return (
      <span
        data-slot="qr-code"
        data-error=""
        className={cn(tile, "flex items-center justify-center p-3 text-center text-[13px] text-balance", className)}
        {...props}
      >
        {tooLong}
      </span>
    )
  }

  const side = code.size + quietZone * 2
  return (
    <span data-slot="qr-code" role="img" aria-label={label} className={cn(tile, "block", className)} {...props}>
      <svg aria-hidden viewBox={`${-quietZone} ${-quietZone} ${side} ${side}`} shapeRendering="crispEdges" className="block size-full">
        <path fill="currentColor" d={code.path} />
      </svg>
    </span>
  )
}

type QrLevel = "L" | "M" | "Q" | "H"

/** One rectangle for each run of dark squares in a row. */
function toPath(rows: number[][]) {
  return rows
    .map((row, y) => Array.from(row.join("").matchAll(/1+/g), (run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join(""))
    .join("")
}

/*
 * For each level, from the tables of the standard: its two format bits, then
 * for versions 1 to 40 the check bytes in each block and the number of blocks.
 */
const LEVELS: Record<QrLevel, { bits: number; check: number[]; blocks: number[] }> = {
  L: {
    bits: 1,
    check: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  },
  M: {
    bits: 0,
    check: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    blocks: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  },
  Q: {
    bits: 3,
    check: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  },
  H: {
    bits: 2,
    check: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
  },
}

/** The code as rows of 1 (dark) and 0 (light), or null when the value is too long for the level. */
function encodeQr(value: string, level: QrLevel = "M"): number[][] | null {
  const text = new TextEncoder().encode(value)
  const { bits, check, blocks } = LEVELS[level]

  /* The smallest version that holds the text, 4 bits of mode, the length and 4 bits that end it. */
  let version = 1
  const lengthBytes = () => (version < 10 ? 1 : 2)
  const dataBytes = () => totalBytes(version) - check[version - 1] * blocks[version - 1]
  while (text.length + lengthBytes() + 1 > dataBytes()) if (++version > 40) return null

  /* Mode 4 means bytes. It is half a byte, so everything after it sits half a byte along. */
  const data: number[] = []
  let half = 4
  for (const byte of [...(version < 10 ? [] : [text.length >> 8]), text.length & 255, ...text, 0]) {
    data.push((half << 4) | (byte >> 4))
    half = byte & 15
  }
  for (let pad = 0xec; data.length < dataBytes(); pad ^= 0xec ^ 0x11) data.push(pad)

  const bytes = addCheckBytes(data, blocks[version - 1], check[version - 1])
  const rows = drawPatterns(version)
  const cells = dataCells(rows)
  const size = rows.length

  /* Draw it with each of the eight masks and keep the one that is easiest to read. */
  let best = rows
  let lowest = Infinity
  MASKS.forEach((flips, mask) => {
    const tried = rows.map((row) => [...row])
    cells.forEach(([y, x], i) => {
      tried[y][x] = (((bytes[i >> 3] ?? 0) >> (7 - (i & 7))) & 1) ^ (flips(y, x) ? 1 : 0)
    })
    /* The level and the mask, twice, beside the corner squares. */
    const format = withCheckBits((bits << 3) | mask, 10, 0x537) ^ 0x5412
    for (let i = 0; i < 15; i++) {
      const bit = (format >> i) & 1
      if (i < 8) tried[i < 6 ? i : i + 1][8] = tried[8][size - 1 - i] = bit
      else tried[8][i < 9 ? 7 : 14 - i] = tried[size - 15 + i][8] = bit
    }
    const score = penalty(tried)
    if (score < lowest) [best, lowest] = [tried, score]
  })
  return best
}

/** The masks of the standard, by row and column. */
const MASKS: ((y: number, x: number) => boolean)[] = [
  (y, x) => (y + x) % 2 === 0,
  (y) => y % 2 === 0,
  (_, x) => x % 3 === 0,
  (y, x) => (y + x) % 3 === 0,
  (y, x) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (y, x) => ((y * x) % 2) + ((y * x) % 3) === 0,
  (y, x) => (((y * x) % 2) + ((y * x) % 3)) % 2 === 0,
  (y, x) => (((y + x) % 2) + ((y * x) % 3)) % 2 === 0,
]

/** How many small alignment squares there are along each side. */
const alignmentCount = (version: number) => (version === 1 ? 0 : Math.floor(version / 7) + 2)

/** The bytes a version holds: every square, less the ones with a fixed job. */
function totalBytes(version: number) {
  const size = version * 4 + 17
  const along = alignmentCount(version)
  const corners = 3 * 64
  const timing = 2 * (size - 16)
  const format = 31
  /* Three would sit on a corner. Those on a timing line share 5 squares with it. */
  const alignment = along ? (along ** 2 - 3) * 25 - (along - 2) * 2 * 5 : 0
  return Math.floor((size ** 2 - corners - timing - format - alignment - (version < 7 ? 0 : 36)) / 8)
}

/** A number with its check bits after it, for the format and the version. */
function withCheckBits(number: number, count: number, divisor: number) {
  let rest = number << count
  for (let bit = 31 - Math.clz32(rest); bit >= count; bit = 31 - Math.clz32(rest)) rest ^= divisor << (bit - count)
  return (number << count) | rest
}

/** Everything but the data. Squares still to fill stay empty in the arrays. */
function drawPatterns(version: number) {
  const size = version * 4 + 17
  const rows: number[][] = Array.from({ length: size }, () => Array<number>(size))
  const square = (y: number, x: number, reach: number, light: number[]) => {
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++)
        if (rows[y + dy] && x + dx >= 0 && x + dx < size) rows[y + dy][x + dx] = light.includes(Math.max(Math.abs(dy), Math.abs(dx))) ? 0 : 1
  }

  /* The two timing lines, then the three corner squares with a light edge. */
  for (let i = 8; i < size - 8; i++) rows[6][i] = rows[i][6] = (i + 1) % 2
  for (const [y, x] of [[3, 3], [3, size - 4], [size - 4, 3]]) square(y, x, 4, [2, 4])

  /* The alignment squares, an even step apart from the far end back. Version 32 has its own step. */
  const along = alignmentCount(version)
  const step = version === 32 ? 26 : Math.ceil((size - 13) / (along - 1) / 2) * 2
  const at = Array.from({ length: along }, (_, i) => (i ? size - 7 - (along - 1 - i) * step : 6))
  for (const y of at) for (const x of at) if (!(y === 6 && x === 6) && !(y === 6 && x === size - 7) && !(y === size - 7 && x === 6)) square(y, x, 2, [1])

  /* Room for the format, filled in with the mask, and one square that is always dark. */
  for (let i = 0; i < 9; i++) if (i !== 6) rows[8][i] = rows[i][8] = 0
  for (let i = 1; i < 9; i++) rows[8][size - i] = rows[size - i][8] = 0
  rows[size - 8][8] = 1

  if (version >= 7) {
    const number = withCheckBits(version, 12, 0x1f25)
    for (let i = 0; i < 18; i++) {
      const [near, far] = [Math.floor(i / 3), size - 11 + (i % 3)]
      rows[near][far] = rows[far][near] = (number >> i) & 1
    }
  }
  return rows
}

/** The empty squares in the order the data fills them: two columns at a time from the right, up, then down. */
function dataCells(rows: number[][]) {
  const cells: [y: number, x: number][] = []
  const last = rows.length - 1
  let up = true
  for (let right = last; right > 0; right -= 2) {
    if (right === 6) right = 5
    for (let i = 0; i <= last; i++) {
      const y = up ? last - i : i
      for (const x of [right, right - 1]) if (rows[y][x] === undefined) cells.push([y, x])
    }
    up = !up
  }
  return cells
}

/* Powers of 2 and their logs in the field of 256 that Reed Solomon counts in. */
const POWERS: number[] = []
const LOGS: number[] = []
for (let i = 0, n = 1; i < 255; i++) {
  POWERS[i] = n
  LOGS[n] = i
  n = n < 128 ? n * 2 : (n * 2) ^ 0x11d
}
const times = (a: number, b: number) => (a && b ? POWERS[(LOGS[a] + LOGS[b]) % 255] : 0)

/** Splits the data into blocks, gives each its Reed Solomon check bytes, and deals the blocks out one byte at a time. */
function addCheckBytes(data: number[], blockCount: number, checkCount: number) {
  /* (x - 1)(x - 2)(x - 4)... without its first 1. */
  let divisor = [1]
  for (let i = 0; i < checkCount; i++) divisor = [...divisor, 0].map((n, j) => n ^ times(divisor[j - 1] ?? 0, POWERS[i]))
  divisor = divisor.slice(1)

  /* When the blocks can't be even, the last ones hold one byte more. */
  const short = Math.floor(data.length / blockCount)
  const shortCount = blockCount - (data.length % blockCount)
  let start = 0
  const parts = Array.from({ length: blockCount }, (_, i) => data.slice(start, (start += short + (i < shortCount ? 0 : 1))))
  const checks = parts.map((part) =>
    part.reduce((rest, byte) => {
      const factor = byte ^ rest[0]
      return divisor.map((n, i) => (rest[i + 1] ?? 0) ^ times(n, factor))
    }, Array<number>(checkCount).fill(0))
  )

  const deal = (all: number[][], length: number) =>
    Array.from({ length }, (_, i) => all.map((part) => part[i]))
      .flat()
      .filter((byte) => byte !== undefined)
  return [...deal(parts, short + 1), ...deal(checks, checkCount)]
}

/** How hard a code is to read, by the four rules of the standard. Lower is better. */
function penalty(rows: number[][]) {
  const size = rows.length
  let score = 0
  for (const line of [...rows, ...rows.map((_, x) => rows.map((row) => row[x]))].map((bits) => bits.join(""))) {
    /* Five or more alike in a line, and anything that looks like a corner square. */
    for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) score += run.length - 2
    score += [...line.matchAll(/(?=10111010000|00001011101)/g)].length * 40
  }
  let dark = 0
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      dark += rows[y][x]
      /* Two by two alike. */
      if (y && x && rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x - 1]) score += 3
    }
  /* Far from half dark. */
  return score + Math.floor(Math.abs((dark / size ** 2) * 100 - 50) / 5) * 10
}

export { encodeQr, QrCode, type QrLevel }
