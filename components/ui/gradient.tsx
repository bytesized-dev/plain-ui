"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type GradientShape = "corner" | "linear" | "orb" | "horizon" | "ribbon" | "mesh"

/**
 * What the light falls on. `code` is GLSL with a function `vec3 surface(vec2 p)`, where p is the place
 * in CSS pixels from the top left. It can call:
 * - `float field(vec2 p)`: how bright the shape is there, 0 to 1
 * - `vec3 ramp(float t)`: the colour for that brightness
 * - `float hash(vec2 p)` and `float noise(vec2 p)`: 0 to 1, rough and smooth
 * and read `size` (CSS pixels), `amount` (the texture prop), `count` (how many colours) and `time` (seconds).
 */
type GradientSurface = { name: string; code: string }

const SURFACES = {
  clean: `
vec3 surface(vec2 p) {
  return ramp(field(p));
}`,
  grain: `
vec3 surface(vec2 p) {
  float t = field(p);
  float speck = hash(floor(p * 1.5)) + hash(floor(p * 1.5) + 71.0) - 1.0;
  return ramp(t + speck * amount * 0.6 * (0.12 + smoothstep(0.0, 0.45, t)));
}`,
  ribbed: `
vec3 surface(vec2 p) {
  float ribs = max(2.0, floor(size.x / mix(22.0, 120.0, amount) + 0.5));
  float wide = size.x / ribs;
  float rib = floor(p.x / wide), f = p.x / wide - rib;
  /* Each rib is a lens: it shows a wider piece of what is behind it, bent more towards its sides. */
  float bend = (f - 0.5) * (1.6 + 5.0 * (f - 0.5) * (f - 0.5));
  float t = field(vec2((rib + 0.5 + bend * 1.5) * wide, p.y));
  float shade = smoothstep(0.45, 1.0, f);
  vec3 color = ramp(t * (1.0 - 0.3 * shade));
  float line = 1.0 - smoothstep(0.0, 3.0, f * wide);
  return mix(color, ramp(min(1.0, t + 0.3)), line * 0.6);
}`,
  dither: `
float pair(vec2 a) {
  a = floor(a);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer(vec2 a) {
  return (pair(a * 0.25) * 0.25 + pair(a * 0.5)) * 0.25 + pair(a);
}
vec3 surface(vec2 p) {
  float side = floor(mix(2.0, 7.0, amount) + 0.5);
  vec2 cell = floor(p / side);
  float s = clamp(field((cell + 0.5) * side), 0.0, 1.0) * (count - 1.0);
  return ramp((floor(s) + step(bayer(cell) + 0.01, fract(s))) / (count - 1.0));
}`,
} as const

const SHAPES: GradientShape[] = ["corner", "linear", "orb", "horizon", "ribbon", "mesh"]
const MOST = 6

/* From the accent of the app, dark to light. */
const COLORS = [
  "color-mix(in oklab, var(--brand) 12%, black)",
  "color-mix(in oklab, var(--brand) 50%, black)",
  "var(--brand)",
  "color-mix(in oklab, var(--brand) 45%, white)",
]

const VERTEX = `
attribute vec2 place;
void main() { gl_Position = vec4(place, 0.0, 1.0); }`

/* Colours are mixed in OKLab, so blue to orange does not turn grey on the way. */
const START = `
precision highp float;
uniform vec2 size;
uniform float scale;
uniform float high;
uniform float shape;
uniform float angle;
uniform float amount;
uniform float time;
uniform float seed;
uniform float zoom;
uniform float soft;
uniform float light;
uniform float count;
uniform vec3 colors[${MOST}];

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
vec3 ramp(float t) {
  float s = clamp(t, 0.0, 1.0) * (count - 1.0);
  vec3 lab = colors[0];
  for (int i = 1; i < ${MOST}; i++) {
    if (float(i) < count) lab = mix(lab, colors[i], clamp(s - float(i - 1), 0.0, 1.0));
  }
  vec3 lms = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z);
  lms = lms * lms * lms;
  vec3 rgb = clamp(vec3(
    4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.7076147010 * lms.z), 0.0, 1.0);
  return mix(rgb * 12.92, 1.055 * pow(max(rgb, 0.0001), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
}
float hill(float d, float wide) {
  d /= wide;
  return 1.0 / (1.0 + d * d);
}
float shaped(vec2 p) {
  float c = cos(angle), s = sin(angle);
  vec2 uv = p / size - 0.5;
  uv = vec2(c * uv.x + s * uv.y, c * uv.y - s * uv.x);
  /* Larger from where the light is, which is a corner or the middle. */
  vec2 from = shape < 0.5 ? vec2(0.5) : vec2(0.0);
  uv = from + (uv - from) / zoom;
  /* q is the same place with round circles: the shorter side is 1 long. */
  vec2 box = vec2(abs(c) * size.x + abs(s) * size.y, abs(s) * size.x + abs(c) * size.y);
  box /= min(box.x, box.y);
  vec2 q = uv * box;
  vec2 off = vec2(seed * 17.31, seed * 9.73);
  float go = time * 0.09;
  vec2 drift = vec2(noise(q * 1.1 + off + go), noise(q * 1.1 + off.yx + 40.0 - go)) - 0.5;
  uv += drift * 0.32 / box;
  q += drift * 0.32;

  if (shape < 0.5) {
    float d = length((uv - 0.5) * mix(vec2(1.0), box / max(box.x, box.y), 0.5));
    return pow(clamp(1.0 - d / 1.08, 0.0, 1.0), 1.25);
  }
  if (shape < 1.5) return smoothstep(-0.05, 1.05, (uv.x + uv.y) * 0.5 + 0.5);
  if (shape < 2.5) return pow(clamp(1.0 - length(q - drift * 0.2) / 0.66, 0.0, 1.0), 1.1);
  if (shape < 3.5) {
    /* The edge of a large ball, seen from just above it. */
    float reach = max(1.5, box.x);
    float d = length(q - vec2(0.0, reach + 0.12)) - reach;
    return d > 0.0 ? hill(d, 0.17) * (1.0 - smoothstep(0.1, 0.95, d)) : hill(d, 0.1);
  }
  if (shape < 4.5) {
    float along = q.x * 1.5 + off.x + go * 1.4;
    float middle = (noise(vec2(along, off.y)) - 0.5) * 0.85 - uv.x * 0.45;
    float wide = 0.07 + 0.2 * noise(vec2(along * 0.8 + 9.0, off.y - go));
    float d = q.y - middle;
    return hill(d, d > 0.0 ? wide : wide * 0.45) * 0.98;
  }
  vec2 w = vec2(noise(q * 1.3 + off - go), noise(q * 1.3 + off + 19.0 + go));
  float t = noise(q * 1.2 + w * 1.7 + off.yx + go * 0.6) * 0.72 + noise(q * 2.1 - w + off) * 0.28;
  return smoothstep(0.34, 0.92, t);
}
float field(vec2 p) {
  float t = clamp(shaped(p), 0.0, 1.0);
  /* A soft light fades over a long way, and comes down gently at its end. A hard one is gone soon. */
  float more = max(soft - 0.5, 0.0);
  t = pow(t, exp2(soft < 0.5 ? 1.0 - 2.0 * soft : -more)) * mix(1.0, smoothstep(0.0, 0.35, t), more);
  /* Brighter fills the light up and never flattens its middle. */
  return light > 1.0 ? 1.0 - pow(1.0 - t, light) : t * light;
}`

/* The last line adds less than one step of colour, so a slow fade has no bands. */
const END = `
void main() {
  vec2 p = vec2(gl_FragCoord.x, high - gl_FragCoord.y) / scale;
  gl_FragColor = vec4(surface(p) + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`

const NAMES = ["size", "scale", "high", "shape", "angle", "amount", "time", "seed", "zoom", "soft", "light", "count", "colors"] as const
type Program = { program: WebGLProgram; /** Where its values go. Not there while the browser still works on it. */ at?: Record<(typeof NAMES)[number], WebGLUniformLocation | null> }

/* COMPLETION_STATUS_KHR, which TypeScript does not know. */
const COMPLETION = 0x91b1

type Picture = {
  width: number
  height: number
  scale: number
  code: string
  colors: Float32Array
  numbers: { shape: number; angle: number; amount: number; time: number; seed: number; zoom: number; soft: number; light: number }
}

/*
 * A browser keeps about sixteen WebGL canvases alive and drops the oldest after that. So there is one for
 * the whole page. It draws each picture in turn, and every Gradient copies its own to a plain canvas.
 */
let shared: { gl: WebGLRenderingContext; /** It can say if a surface is ready without waiting for it. */ asks: boolean; programs: Map<string, Program | null> } | null | undefined
const onPage = new Set<() => void>()

function press() {
  if (shared !== undefined) return shared
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })
  if (!gl) return (shared = null)
  const programs = new Map<string, Program | null>()
  const start = () => {
    programs.clear()
    /* Asking for it turns it on, and a new context forgets it. */
    gl.getExtension("KHR_parallel_shader_compile")
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
  start()
  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault())
  canvas.addEventListener("webglcontextrestored", () => {
    start()
    for (const again of onPage) again()
  })
  return (shared = { gl, asks: Boolean(gl.getExtension("KHR_parallel_shader_compile")), programs })
}

/** Hands the surface to the browser. Nothing here asks how it went, because the page would stand still until that is known. */
function compile(gl: WebGLRenderingContext, code: string): Program | null {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, START + code + END],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, "place")
  gl.linkProgram(program)
  return { program }
}

/** Once it is ready: where its values go, or nothing and the reason when it can't be drawn. */
function finish(gl: WebGLRenderingContext, { program }: Program): Program | null {
  const works = gl.getProgramParameter(program, gl.LINK_STATUS)
  for (const shader of gl.getAttachedShaders(program) ?? []) {
    if (!works && !gl.isContextLost() && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(`Gradient: this surface does not compile.\n${gl.getShaderInfoLog(shader)}`)
    gl.deleteShader(shader)
  }
  if (!works) return null
  return { program, at: Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)])) as Program["at"] }
}

/** Draws one picture on the canvas, or says that its surface comes later. Without WebGL it leaves the canvas empty, and the CSS under it shows. */
function draw(canvas: HTMLCanvasElement, { width, height, scale, code, colors, numbers }: Picture) {
  const one = press()
  const pen = canvas.getContext("2d")
  if (!one || !pen || one.gl.isContextLost()) return false
  const { gl, asks, programs } = one
  if (!programs.has(code)) programs.set(code, compile(gl, code))
  let made = programs.get(code)
  if (made && !made.at) {
    if (asks && !gl.getProgramParameter(made.program, COMPLETION)) return "later"
    made = finish(gl, made)
    programs.set(code, made)
  }
  const { width: wide, height: high } = canvas
  if (!made?.at) {
    pen.clearRect(0, 0, wide, high)
    return false
  }

  /* It only grows, so two sizes on a page don't make a new one on every frame. */
  const sheet = gl.canvas
  if (sheet.width < wide) sheet.width = wide
  if (sheet.height < high) sheet.height = high
  gl.viewport(0, 0, wide, high)
  gl.useProgram(made.program)
  gl.uniform2f(made.at.size, width, height)
  gl.uniform1f(made.at.scale, scale)
  gl.uniform1f(made.at.high, high)
  gl.uniform1f(made.at.count, colors.length / 3)
  gl.uniform3fv(made.at.colors, colors)
  for (const name of ["shape", "angle", "amount", "time", "seed", "zoom", "soft", "light"] as const) gl.uniform1f(made.at[name], numbers[name])
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  pen.drawImage(sheet, 0, sheet.height - high, wide, high, 0, 0, wide, high)
  return true
}

/** Any CSS colour, a variable too, as OKLab. The browser works out what it is on this element. */
function read(canvas: HTMLCanvasElement, colors: string[]) {
  const dot = document.createElement("canvas")
  dot.width = dot.height = 1
  const pen = dot.getContext("2d", { willReadFrequently: true })
  const found = new Float32Array(colors.length * 3)
  if (!pen) return found
  colors.forEach((color, n) => {
    canvas.style.color = ""
    canvas.style.color = color
    pen.fillStyle = "black"
    pen.fillRect(0, 0, 1, 1)
    pen.fillStyle = getComputedStyle(canvas).color
    pen.fillRect(0, 0, 1, 1)
    const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((part) => (part <= 10 ? part / 3294.6 : ((part / 255 + 0.055) / 1.055) ** 2.4))
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    found.set([0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s], n * 3)
  })
  canvas.style.color = ""
  return found
}

/** The shape in plain CSS: what shows before the canvas has drawn, and in a browser with no WebGL. */
function plain(shape: GradientShape, colors: string[], angle: number) {
  const out = [...colors].reverse()
  const turn = (angle * Math.PI) / 180
  const place = (x: number, y: number) => `${Math.round(50 + x * Math.cos(turn) - y * Math.sin(turn))}% ${Math.round(50 + y * Math.cos(turn) + x * Math.sin(turn))}%`
  if (shape === "corner") return `radial-gradient(farthest-side at ${place(50, 50)}, ${out.join(", ")})`
  if (shape === "orb") return `radial-gradient(closest-side, ${out.join(", ")})`
  if (shape === "horizon") return `radial-gradient(farthest-side at ${place(0, 60)}, ${out.join(", ")})`
  if (shape === "ribbon") return `linear-gradient(${170 + angle}deg, ${[...colors, ...out.slice(1)].join(", ")})`
  return `linear-gradient(${135 + angle}deg, ${colors.join(", ")})`
}

const CALM = {
  start: "bg-linear-to-r from-(--calm) from-25% to-transparent to-80% rtl:bg-linear-to-l",
  end: "bg-linear-to-l from-(--calm) from-25% to-transparent to-80% rtl:bg-linear-to-r",
  top: "bg-linear-to-b from-(--calm) from-20% to-transparent to-80%",
  bottom: "bg-linear-to-t from-(--calm) from-20% to-transparent to-80%",
  center: "bg-radial from-(--calm) from-30% to-transparent to-80%",
}

/* A very large box is drawn a little coarser, which no one sees in a gradient. */
const MOST_PIXELS = 3_500_000

/** How long one look takes to fade into the next, in milliseconds. */
const FADE = 420

/*
 * A background of colour with a shape and a surface, still or slowly moving. What is inside it lies on top.
 * The same props always give the same picture.
 */
function Gradient({
  className,
  style,
  children,
  shape = "corner",
  surface = "grain",
  colors = COLORS,
  texture = 0.4,
  speed = 0,
  seed = 1,
  angle = 0,
  size = 1,
  softness = 0.5,
  brightness = 1,
  drawnAt,
  clock,
  calm,
  ...props
}: React.ComponentProps<"div"> & {
  shape?: GradientShape
  /** One of the four that come with it, or one of your own. */
  surface?: keyof typeof SURFACES | GradientSurface
  /** Two to six CSS colours, from the background to the brightest light. */
  colors?: string[]
  /** How much of the surface shows, 0 to 1. */
  texture?: number
  /** 0 stands still, 1 drifts slowly. */
  speed?: number
  /** Another number is another picture. */
  seed?: number
  /** Turns the shape, in degrees. */
  angle?: number
  /** How large the shape is. 2 is twice as large. */
  size?: number
  /** How far the light fades out, 0 to 1. */
  softness?: number
  /** How bright the light is. The background stays as it is. */
  brightness?: number
  /**
   * The width in pixels that the surface was made for. The ribs, the dots and the grain then grow and shrink with the box,
   * so a small one and a large one show the same picture. Without it they keep their size, and a large box has more of them.
   */
  drawnAt?: number
  /** How far it has moved, in seconds. Two that share one show the same moment, such as a card and what it opens into. */
  clock?: React.RefObject<number>
  /** The side where words lie. The first colour covers it, so they stay easy to read. */
  calm?: keyof typeof CALM
}) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  /* Kept between changes, so a new colour does not make the picture jump. */
  const own = React.useRef(0)
  const moment = clock ?? own
  /** What is on the canvas now, so the next look knows if it has to fade in over it. */
  const shown = React.useRef("")
  const few = colors.length ? colors.slice(0, MOST) : COLORS
  const list = (few.length === 1 ? [few[0], few[0]] : few).join("\n")
  const code = typeof surface === "string" ? SURFACES[surface] : surface.code

  React.useEffect(() => {
    const canvas = ref.current
    if (!canvas || typeof ResizeObserver === "undefined") return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const numbers = { shape: SHAPES.indexOf(shape), angle: (angle * Math.PI) / 180, amount: Math.min(Math.max(texture, 0), 1), seed: seed % 1000, zoom: Math.max(size, 0.1), soft: Math.min(Math.max(softness, 0), 1), light: Math.max(brightness, 0) }
    let palette = read(canvas, list.split("\n"))
    let width = 0
    let height = 0
    let scale = 1
    let seen = false
    let frame = 0
    let last = 0

    /* What a slider sets changes at once. Anything else is another picture and fades in over this one. */
    const look = [shape, code, list, seed].join("\n")
    let old: HTMLCanvasElement | null = null
    let since = 0
    let waits = false
    const keep = () => {
      if (!shown.current || shown.current === look || still.matches || !canvas.width || !canvas.height) return
      old = document.createElement("canvas")
      old.width = canvas.width
      old.height = canvas.height
      old.getContext("2d")?.drawImage(canvas, 0, 0)
    }

    const show = (now = performance.now()) => {
      if (!width || !height) return
      const first = !shown.current
      /* How large one pixel of the surface is here. */
      const unit = drawnAt && drawnAt > 0 ? width / drawnAt : 1
      const drawn = draw(canvas, { width: width / unit, height: height / unit, scale: scale * unit, code, colors: palette, numbers: { ...numbers, time: moment.current } })
      /* What is there stays until the new surface is ready. */
      waits = drawn === "later"
      if (drawn !== true) return
      shown.current = look
      /* The CSS under it has the same colours, so the surface comes up out of it. */
      if (first && !still.matches) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: "ease-out" })
      if (!old) return
      since ||= now
      const left = 1 - Math.min((now - since) / FADE, 1)
      const pen = canvas.getContext("2d")
      if (!left || !pen) return void (old = null)
      pen.globalAlpha = left * left * (3 - 2 * left)
      pen.drawImage(old, 0, 0, canvas.width, canvas.height)
      pen.globalAlpha = 1
    }
    const moves = () => speed !== 0 && !still.matches
    const next = () => {
      if (moves() || old || waits) frame = requestAnimationFrame(loop)
    }
    const loop = (now: number) => {
      /* It moves slowly, so half the frames of a screen are enough. A fade gets them all. */
      if (old || waits || now - last >= 30) {
        if (moves()) moment.current += (Math.min(now - last, 100) / 1000) * speed
        last = now
        show(now)
      }
      next()
    }
    /* Runs only while someone can see it. */
    const run = () => {
      cancelAnimationFrame(frame)
      if (!seen || document.hidden) return
      /* The first frame comes now, so nobody sees the box without it. */
      last = performance.now()
      show(last)
      next()
    }

    keep()
    const resize = new ResizeObserver(([{ contentRect }]) => {
      ;({ width, height } = contentRect)
      scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / Math.max(width * height, 1)))
      const [wide, high] = [Math.round(width * scale), Math.round(height * scale)]
      /* Setting the size empties a canvas, also when it is the same one, and the CSS under it would show for a frame. */
      if (canvas.width === wide && canvas.height === high) return
      canvas.width = wide
      canvas.height = high
      run()
    })
    const watch = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        seen = isIntersecting
        run()
      },
      { rootMargin: "100px" }
    )
    /* Light and dark can give the same variable another colour. */
    const mode = new MutationObserver(() => {
      palette = read(canvas, list.split("\n"))
      run()
    })
    /* Not in the middle of a round of measuring, when React can draw this too: Safari then says that the round never ends. */
    const begin = requestAnimationFrame(() => {
      resize.observe(canvas)
      watch.observe(canvas)
    })
    mode.observe(document.documentElement, { attributeFilter: ["class", "style", "data-theme"] })
    document.addEventListener("visibilitychange", run)
    still.addEventListener("change", run)
    onPage.add(run)
    return () => {
      cancelAnimationFrame(begin)
      cancelAnimationFrame(frame)
      resize.disconnect()
      watch.disconnect()
      mode.disconnect()
      document.removeEventListener("visibilitychange", run)
      still.removeEventListener("change", run)
      onPage.delete(run)
    }
  }, [shape, code, list, texture, speed, seed, angle, size, softness, brightness, drawnAt, moment])

  const back = list.split("\n")
  return (
    <div
      data-slot="gradient"
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: plain(shape, back, angle), ...style }}
      {...props}
    >
      <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" />
      {calm && (
        <div
          aria-hidden
          className={cn("pointer-events-none absolute inset-0 -z-10", CALM[calm])}
          style={{ "--calm": `color-mix(in srgb, ${back[0]} 88%, transparent)` } as React.CSSProperties}
        />
      )}
      {children}
    </div>
  )
}

export { Gradient, type GradientShape, type GradientSurface }
