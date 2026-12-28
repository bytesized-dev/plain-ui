import * as React from "react"

import { cn } from "@/lib/utils"

type Colors = { base: string; a: string; b: string; c: string }

/* Drawings made for Parley, so a form looks finished before anyone has a photo. Each fills any box. */
const DRAWINGS: Record<string, { label: string; colors: Colors; draw: (colors: Colors) => React.ReactNode }> = {
  hills: { label: "Hills", colors: { base: "#f3d9c4", a: "#d98a5f", b: "#a4553f", c: "#5b2f3a" }, draw: ({ a, b, c }) => (<><circle cx="146" cy="44" r="17" fill="#fff6ea" /><path d="M0 92C40 60 74 66 104 84S166 104 200 74V150H0Z" fill={a} /><path d="M0 118C34 92 70 94 104 112S170 124 200 104V150H0Z" fill={b} /><path d="M0 138C50 120 88 124 124 134S176 142 200 130V150H0Z" fill={c} /></>) },
  waves: { label: "Waves", colors: { base: "#d8e6e4", a: "#7fb0ad", b: "#3f7a7e", c: "#1f4650" }, draw: ({ a, b, c }) => (<>{[a, b, c].map((color, n) => <path key={color} d={`M0 ${70 + n * 27}C25 ${50 + n * 27} 45 ${50 + n * 27} 70 ${66 + n * 27}S120 ${84 + n * 27} 145 ${66 + n * 27}S185 ${54 + n * 27} 200 ${64 + n * 27}V150H0Z`} fill={color} />)}</>) },
  vase: { label: "Vase", colors: { base: "#ead9ef", a: "#8a3fa8", b: "#5e2a74", c: "#c98f5a" }, draw: ({ a, b, c }) => (<><rect y="116" width="200" height="34" fill={c} /><path d="M88 34H112C112 52 134 60 134 88C134 110 120 122 100 122S66 110 66 88C66 60 88 52 88 34Z" fill={a} /><path d="M100 34H112C112 52 134 60 134 88C134 110 120 122 100 122Z" fill={b} /><path d="M69 80H131V90H67Z" fill="#fff" opacity=".28" /></>) },
  bowl: { label: "Bowl", colors: { base: "#f4e6b8", a: "#c2663c", b: "#8f4127", c: "#5f7a4c" }, draw: ({ a, b, c }) => (<><rect y="112" width="200" height="38" fill={c} /><path d="M46 62H154C154 98 130 118 100 118S46 98 46 62Z" fill={a} /><ellipse cx="100" cy="62" rx="54" ry="12" fill={b} /><rect x="80" y="114" width="40" height="9" rx="3" fill={b} /></>) },
  cup: { label: "Cup", colors: { base: "#cfdcf2", a: "#fbf4e8", b: "#d9cbb2", c: "#4a5f91" }, draw: ({ a, b, c }) => (<><rect y="114" width="200" height="36" fill={c} /><path d="M132 62H146C164 62 164 94 146 94H132" fill="none" stroke={b} strokeWidth="9" /><path d="M62 44H136V100C136 112 128 120 116 120H82C70 120 62 112 62 100Z" fill={a} /><path d="M62 84C80 74 98 96 136 80V100C136 112 128 120 116 120H82C70 120 62 112 62 100Z" fill={b} /></>) },
  tiles: { label: "Tiles", colors: { base: "#2a222b", a: "#b05fce", b: "#e8b86a", c: "#f3e7f7" }, draw: ({ a, b, c }) => (<>{Array.from({ length: 12 }, (_, n) => { const x = (n % 4) * 50, y = Math.floor(n / 4) * 50; return <path key={n} d={n % 3 === 0 ? `M${x} ${y}A50 50 0 0 1 ${x + 50} ${y + 50}H${x}Z` : n % 3 === 1 ? `M${x + 50} ${y}A50 50 0 0 0 ${x} ${y + 50}H${x + 50}Z` : `M${x} ${y}H${x + 50}A50 50 0 0 1 ${x} ${y + 50}Z`} fill={[a, b, c, a, c][n % 5]} /> })}</>) },
  sun: { label: "Sun", colors: { base: "#fbe3cf", a: "#e2703a", b: "#f2b33d", c: "#7c2f4a" }, draw: ({ a, b, c }) => (<><circle cx="100" cy="82" r="56" fill={b} /><circle cx="100" cy="82" r="36" fill={a} /><path d="M0 112H200V150H0Z" fill={c} /><path d="M58 124H142M74 136H126" stroke={b} strokeWidth="4" strokeLinecap="round" /></>) },
  leaves: { label: "Leaves", colors: { base: "#e3ebd6", a: "#7d9a5b", b: "#4d6d3e", c: "#2c4430" }, draw: ({ a, b, c }) => (<><path d="M100 150V44" stroke={c} strokeWidth="4" />{[0, 1, 2].map((n) => <React.Fragment key={n}><path d={`M100 ${76 + n * 28}C74 ${74 + n * 28} 56 ${58 + n * 28} 52 ${36 + n * 28}C78 ${38 + n * 28} 96 ${52 + n * 28} 100 ${76 + n * 28}Z`} fill={a} /><path d={`M100 ${76 + n * 28}C126 ${74 + n * 28} 144 ${58 + n * 28} 148 ${36 + n * 28}C122 ${38 + n * 28} 104 ${52 + n * 28} 100 ${76 + n * 28}Z`} fill={b} /></React.Fragment>)}</>) },
}

const PARLEY_ART = Object.entries(DRAWINGS).map(([id, { label }]) => ({ id: `art:${id}`, label }))

/** A picture of a form: one of the drawings by name, such as "art:hills", or an address. It fills its box. */
function ParleyArt({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  const drawing = src.startsWith("art:") ? DRAWINGS[src.slice(4)] : undefined
  if (!drawing)
    /* eslint-disable-next-line @next/next/no-img-element */
    return <img src={src.startsWith("art:") ? undefined : src} alt={alt} className={cn("size-full object-cover", className)} />
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={cn("block size-full", className)}>
      <rect width="200" height="150" fill={drawing.colors.base} />
      {drawing.draw(drawing.colors)}
    </svg>
  )
}

export { PARLEY_ART, ParleyArt }
