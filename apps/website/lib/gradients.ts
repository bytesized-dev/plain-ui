import type { GradientShape } from "@/components/ui/gradient";
import pro from "@/content/pro/gradients.json";

/*
 * What /gradients shows. The free looks are props of the free Gradient, so they are here. The ones of Pro are here
 * by name and as pictures (pnpm pro:gradients), never as colours, props or code.
 */
export type FreeSurface = "ribbed" | "grain" | "dither" | "clean";

export type GradientLook = {
  shape: GradientShape;
  surface: FreeSurface;
  /** From the background to the brightest light. */
  colors: string[];
  texture: number;
  seed: number;
  angle: number;
  size?: number;
  softness?: number;
  brightness?: number;
};

export const SHAPES: { id: GradientShape; label: string }[] = [
  { id: "corner", label: "Corner" },
  { id: "ribbon", label: "Ribbon" },
  { id: "horizon", label: "Horizon" },
  { id: "linear", label: "Linear" },
  { id: "mesh", label: "Mesh" },
  { id: "orb", label: "Orb" },
];

export const SURFACES: { id: FreeSurface; label: string }[] = [
  { id: "ribbed", label: "Ribbed glass" },
  { id: "grain", label: "Grain" },
  { id: "dither", label: "Dither" },
  { id: "clean", label: "Clean" },
];

/**
 * How wide a gradient is, in pixels, when its ribs, dots and grain are as large as they were drawn. They grow with the box from
 * there, so a card, the view it opens into and the page of whoever copies the code all show one picture.
 */
const DRAWN_AT = { ribbed: 400, dither: 400, grain: 900, clean: undefined } satisfies Record<FreeSurface, number | undefined>;
export const drawnAt = (surface: FreeSurface): number | undefined => DRAWN_AT[surface];

/** The free ones, finished. A press puts one in the editor. */
export const FREE_GRADIENTS: { name: string; title: string; look: GradientLook }[] = [
  { name: "deep-water", title: "Deep water", look: { shape: "corner", surface: "ribbed", colors: ["#04060f", "#13209a", "#2b50ff", "#9db8ff"], texture: 0.4, seed: 1, angle: 0 } },
  { name: "sunrise", title: "Sunrise", look: { shape: "horizon", surface: "grain", colors: ["#0d0406", "#7a1420", "#f0512e", "#ffc27a"], texture: 0.45, seed: 3, angle: 0 } },
  { name: "aurora", title: "Aurora", look: { shape: "ribbon", surface: "clean", colors: ["#03100c", "#0a5c46", "#2fc98a", "#e2f7a8"], texture: 0.4, seed: 4, angle: 0 } },
  { name: "orchid", title: "Orchid", look: { shape: "mesh", surface: "dither", colors: ["#0a0614", "#4b1d8f", "#e0559b", "#ffd0a8"], texture: 0.25, seed: 6, angle: 0 } },
  { name: "lamp", title: "Lamp", look: { shape: "orb", surface: "ribbed", colors: ["#060709", "#2a3f5c", "#e8a15c", "#fff1d6"], texture: 0.55, seed: 5, angle: 0 } },
  { name: "paper", title: "Paper", look: { shape: "linear", surface: "grain", colors: ["#f6f4ef", "#f3c9b4", "#e8745a", "#5a2a6e"], texture: 0.35, seed: 6, angle: 0 } },
  { name: "moonrise", title: "Moonrise", look: { shape: "horizon", surface: "dither", colors: ["#050608", "#2b3040", "#9aa6c4", "#ffffff"], texture: 0.2, seed: 8, angle: 0 } },
  { name: "neon-sign", title: "Neon sign", look: { shape: "ribbon", surface: "ribbed", colors: ["#07030d", "#5a1490", "#ff3f8e", "#ffd9a8"], texture: 0.5, seed: 9, angle: 0 } },
];

/** Colours that go together, one for each finished look, called by the colour people see. */
const NAMES = ["Blue", "Red", "Green", "Violet", "Amber", "Coral", "Silver", "Pink"];
export const PALETTES = FREE_GRADIENTS.map(({ look }, n) => ({ id: look.colors.join(), label: NAMES[n], colors: look.colors }));

export type ProGradient = { name: string; title: string; surface: string };
export const PRO_GRADIENTS: ProGradient[] = pro;
const proNames = new Set(PRO_GRADIENTS.map(({ name }) => name));
export const isPro = (name: string) => proNames.has(name);
export const PRO_SURFACES = [...new Set(PRO_GRADIENTS.map(({ surface }) => surface))];
export const proGradientPicture = (name: string, large = false) => `/pro/gradients/${name}${large ? "-large" : ""}.avif`;

const upper = (text: string) => text[0].toUpperCase() + text.slice(1);

/** The surfaces by what they look like. There are too many to choose from one by one. */
const KINDS = {
  Glass: ["ribbed", "rain", "crystal", "prism", "beads"],
  Light: ["clean", "bloom", "rays", "caustics", "bokeh", "nebula"],
  Liquid: ["liquid", "smoke", "metal", "foil", "marble", "ripple", "vortex"],
  Print: ["grain", "dither", "halftone", "glyph", "pixel"],
  Material: ["silk", "cutout", "fan", "weave", "brush"],
  Pattern: ["thread", "ridge", "maze", "scales"],
};
export type GradientKind = keyof typeof KINDS;
export const GRADIENT_KINDS = Object.keys(KINDS) as GradientKind[];
const kindOf = (surface: string) => GRADIENT_KINDS.find((kind) => KINDS[kind].includes(surface))!;

/* The looks of each surface are spread evenly over the whole list, so what stands side by side never looks alike. */
const turnOf = ({ surface }: ProGradient, at: number) => (PRO_GRADIENTS.slice(0, at).filter((one) => one.surface === surface).length + 0.5) / PRO_GRADIENTS.filter((one) => one.surface === surface).length;
const mixed = PRO_GRADIENTS.map((one, at) => ({ one, turn: turnOf(one, at) }))
  .sort((a, b) => a.turn - b.turn)
  .map(({ one }) => one);

/** Every gradient as the list has it, the free ones first. */
export const GRADIENTS: { name: string; title: string; /** What its surface is called. */ surface: string; kind: GradientKind; pro: boolean }[] = [
  ...FREE_GRADIENTS.map(({ name, title, look }) => ({ name, title, surface: SURFACES.find(({ id }) => id === look.surface)!.label, kind: kindOf(look.surface), pro: false })),
  ...mixed.map(({ name, title, surface }) => ({ name, title, surface: upper(surface), kind: kindOf(surface), pro: true })),
];
export const findGradient = (name: string) => GRADIENTS.find((one) => one.name === name);

export const GRADIENT_COUNT = FREE_GRADIENTS.length + PRO_GRADIENTS.length;

/**
 * Words on a gradient. The place is said the way CSS places a background: 0 is against one side, 100 against the other and
 * 50 in the middle, whatever the size of the box. So they never leave it, on a phone either.
 */
export type GradientText = {
  title: string;
  text: string;
  x: number;
  y: number;
  /** How wide, in percent of the room. */
  width: number;
  /** The title, in percent of the width of the gradient. */
  size: number;
  align: "left" | "center" | "right";
  weight: 400 | 500 | 600;
  /** "auto" is white or black, whichever reads on the background. */
  color: string;
  /** The gradient is quiet behind them. */
  calm: boolean;
};

export const TEXT: GradientText = { title: "Your title goes here", text: "Click to write your own words.", x: 0, y: 50, width: 46, size: 5, align: "left", weight: 600, color: "auto", calm: true };

/** Whether dark words are the ones to read on a colour. */
const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150;
};
export const textColor = ({ color }: GradientText, look: Pick<GradientLook, "colors">) => (color === "auto" ? (isLight(look.colors[0]) ? "#000000" : "#ffffff") : color);

/**
 * The quiet place behind words: the background colour with soft edges. It belongs to the words and not to the
 * gradient, so it is behind all of them on every screen, however the lines break.
 */
export const calmStyle = (background: string) => ({ background: `color-mix(in srgb, ${background} 82%, transparent)`, filter: "blur(28px)" });
/** How far it reaches past the words, in pixels. The classes say the same. */
export const CALM = { x: 24, y: 20, blur: 28 };
export const CALM_CLASS = "absolute -inset-x-6 -inset-y-5 -z-10 rounded-3xl";

const round = (value: number) => Math.round(value * 10) / 10 || 0;
/** Where words go and how large they are, for the preview and the code alike. */
export const textStyles = ({ x, y, width, size, align, weight }: GradientText) => ({
  box: { left: `${round(x)}%`, top: `${round(y)}%`, width: `max(${round(width)}%, 240px)`, maxWidth: "100%", translate: `${round(-x)}% ${round(-y)}%`, textAlign: align },
  title: { fontSize: `max(26px, ${round(size)}cqi)`, fontWeight: weight },
  text: { fontSize: `max(15px, ${round(size * 0.36)}cqi)` },
});

const plain = (words: string) => (/[{}<>&]/.test(words) ? `{${JSON.stringify(words)}}` : words);
const inline = (style: Record<string, string | number>) => `{{ ${Object.entries(style).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join(", ")} }}`;

/** The code for one look, with the words on it. What is the default of the component is left out. */
export function gradientCode({ shape, surface, colors, texture, seed, angle, size, softness, brightness }: GradientLook, speed: number, words?: GradientText) {
  const props = [
    `shape="${shape}"`,
    `surface="${surface}"`,
    `colors={[${colors.map((color) => `"${color}"`).join(", ")}]}`,
    ...(surface === "clean" ? [] : [`texture={${texture}}`]),
    ...(drawnAt(surface) ? [`drawnAt={${drawnAt(surface)}}`] : []),
    `seed={${seed}}`,
    ...(angle ? [`angle={${angle}}`] : []),
    ...(size !== undefined && size !== 1 ? [`size={${size}}`] : []),
    ...(softness !== undefined && softness !== 0.5 ? [`softness={${softness}}`] : []),
    ...(brightness !== undefined && brightness !== 1 ? [`brightness={${brightness}}`] : []),
    ...(speed ? [`speed={${speed}}`] : []),
    `className="${words ? "@container min-h-[560px]" : "min-h-96"}"`,
  ];
  const open = `import { Gradient } from "@/components/ui/gradient"\n\n<Gradient\n${props.map((prop) => `  ${prop}`).join("\n")}\n`;
  if (!words) return `${open}/>\n`;
  const { box, title, text } = textStyles(words);
  return `${open}>
  <div className="absolute inset-6">
    <div className="absolute" style=${inline({ ...box, color: textColor(words, { colors } as GradientLook) })}>
${words.calm ? `      <span aria-hidden className="${CALM_CLASS}" style=${inline(calmStyle(colors[0]))} />\n` : ""}${words.title.trim() ? `      <h1 className="leading-[1.08] tracking-[-0.03em] text-balance" style=${inline(title)}>\n        ${plain(words.title.trim())}\n      </h1>\n` : ""}${words.text.trim() ? `      <p className="mt-[0.8em] leading-normal opacity-85" style=${inline(text)}>\n        ${plain(words.text.trim())}\n      </p>\n` : ""}    </div>
  </div>
</Gradient>
`;
}

/** What someone hands to their agent for one look. */
export const gradientPrompt = (look: GradientLook, speed: number, install: string, words?: GradientText) =>
  `Add this background to my page with Gradient from Plain UI.

1. Install it from the project root: ${install}
2. Use exactly this code:

${gradientCode(look, speed, words)}
3. ${words ? "Keep the words where they are. Their place is in percent, so they stay inside on every screen." : `Put the words inside Gradient as children, and set calm to the side they are on ("start", "end", "top", "bottom" or "center"), so they stay easy to read.`} The text has to reach 4.5 to 1.
4. Don't add another gradient or WebGL package, and don't put it behind a form or a table.${speed ? "\n5. It moves, so give people a button that sets speed to 0." : ""}
`;
