/* The design system. The values are in lib/design-tokens.ts, which mirrors registry/plain/tokens.css. */
import { ALL_ICONS } from "@/lib/all-icons";
import { CATEGORIES, COUNT, byCategory } from "@/lib/catalog";
import {
  COLOUR_GROUPS,
  DENSITY,
  DURATIONS,
  EASINGS,
  FOCUS_KINDS,
  FONTS,
  ICON_SIZES,
  OVERLAY_TIMES,
  RADII,
  SHADOWS,
  SPACING,
  WEIGHTS,
  Z_LAYERS,
} from "@/lib/design-tokens";
import { ICONS } from "@/lib/icons";
import { FONTS_CSS } from "@/lib/install";
import { DESIGN_PAGES } from "@/lib/pages";

import type { DocContent, Section } from "./types";

/* The Tailwind name of a colour. A token that draws a line or words is not a background. */
export function colourClass(token: string) {
  const name = token.slice(2);
  if (name === "focus") return "focus-ring";
  if (name.startsWith("line") || name === "edge") return `border-${name}`;
  if (name.startsWith("ink") || name.endsWith("-ink")) return `text-${name}`;
  return `bg-${name}`;
}

const OVERVIEW: DocContent = {
  top: [
    {
      demo: "topics",
      md: [{ list: [...DESIGN_PAGES.filter((p) => p.href !== "/design-system").map((p) => `[${p.title}](${p.href}): ${p.text}`), "[Theming](/docs/theming): set your own accent, radius and fonts in your CSS, and every component follows."] }],
    },
  ],
  sections: [
    {
      id: "rules",
      title: "The rules",
      blocks: [
        {
          look: "boxed",
          cards: [
            { title: "White and black first.", text: "Surfaces are white, grey or black. Colour is kept for state, and for one accent." },
            { title: "Borders before shadows.", text: "A card is a 1px line on a surface. Shadows are small, and dark mode has almost none." },
            { title: "Pills for what you press.", text: "Buttons, tabs, chips and badges are fully round. Things that hold content have corners." },
            { title: "One size of text.", text: "The interface runs at 14px, or 13px when compact. Weight and grey carry the hierarchy, not size." },
            { title: "One main action.", text: "A view has one ink button, never one in the accent. Every other button is grey or outlined." },
            { title: "Motion explains, then stops.", text: "Things fade and settle in under a third of a second. Nothing bounces and nothing loops." },
          ],
        },
      ],
    },
    {
      id: "tokens",
      title: "Where the values live",
      blocks: [
        "Every value on these pages is a CSS variable in one file, `styles/plain.css`. Components read them through Tailwind names and hold no raw colour, so one changed variable reaches all of them. Small text, such as a hint or a count, has a fixed size and does not follow the density.",
        {
          list: ["Colours have a light value on `:root` and a dark value on `.dark`.", "Sizes change with `data-density`.", "To change them, write your values in your own CSS. [Theming](/docs/theming#change) shows where."],
        },
      ],
    },
    {
      id: "primitives",
      title: "Primitives",
      blocks: [
        `All ${COUNT} components are built from these tokens and nothing else.`,
        { demo: "primitives", md: [{ list: CATEGORIES.map((c) => `**${c.label}**: ${byCategory(c.id).map((i) => `[${i.title}](/components/${i.name})`).join(", ")}`) }] },
      ],
    },
  ],
};

const COLOUR: Section[] = [
  ...COLOUR_GROUPS.map((g) => ({
    id: g.id,
    title: g.title,
    blocks: [
      g.text,
      {
        tokens: g.tokens.map((t) => ({
          preview: { kind: "colour" as const, token: t.token, text: t.text },
          name: t.name,
          token: colourClass(t.token),
          note: t.use,
          modes: { light: t.light, dark: t.dark },
        })),
      },
    ],
  })),
  {
    id: "colour-rules",
    title: "How colour is used",
    blocks: [
      {
        list: [
          "The interface is white and black. Colour means state, or the one accent.",
          "A state has one value for marks and one for words. Write `bg-ok` for a dot and `text-ok-ink` for text. The [contrast](/docs/accessibility#contrast) of each is listed under Accessibility.",
          "Label dots on badges are the only decorative colour.",
          "The accent marks what is selected, linked or in progress. It is blue until you set your own, as [Theming](/docs/theming#accent) shows.",
          "Light values are on `:root` and dark values on `.dark`, so the switch is one class.",
          "The Tailwind name is the token without the two dashes, after `bg-`, `text-` or `border-`, as in `bg-surface` or `text-ink-2`.",
        ],
      },
    ],
  },
  {
    id: "shadows",
    title: "Four shadows",
    blocks: [
      "The top row is light mode and the bottom row is dark, whatever this site is set to.",
      { demo: "shadows", md: [] },
      { tokens: SHADOWS.map((sh) => ({ preview: { kind: "shadow" as const, cls: sh.cls }, name: sh.name, token: sh.cls, note: sh.use, value: sh.dark === "nothing" ? "nothing in dark" : "deeper in dark" })) },
    ],
  },
  {
    id: "depth",
    title: "How depth works",
    blocks: [
      {
        list: [
          "A border does most of the work. Every raised surface has a 1px line, and the shadow only softens it.",
          "The larger the shadow, the shorter the thing stays on screen. A card rests, a menu comes and goes.",
          "In dark mode a shadow on black cannot be seen, so three of the four draw nothing. Depth comes from the surface being a lighter grey than the page.",
          "In light mode shadows are black at 4 to 12 percent. No coloured shadows and no glow.",
        ],
      },
    ],
  },
  {
    id: "stack",
    title: "How surfaces stack",
    blocks: ["Three surfaces stack to make a screen. In light mode the page and a card are both white, and the border tells them apart. In dark mode each step up is a lighter grey.", { demo: "stack", md: [] }],
  },
  {
    id: "layers",
    title: "What sits above what",
    blocks: [
      "The kit puts overlays at 50 and keeps its own layers at 20 or below, so the rest of the scale is for your app. The middle row is where your own sticky parts go.",
      { tokens: Z_LAYERS.map((z, at) => ({ preview: { kind: "layer" as const, at }, name: z.name, token: z.value, note: z.use })) },
      "Toasts sit above all of them. Sonner keeps them on top, so a toast is never hidden by a dialog.",
    ],
  },
  {
    id: "portals",
    title: "Why overlays share one value",
    blocks: [
      "Every overlay renders in a portal at the end of `body`, outside the part of the page that opened it. That is why a menu is never cut off by a card with hidden overflow.",
      {
        list: [
          "They all use `z-50`, so the one that opened last is on top. A select inside a dialog opens above the dialog with no extra work.",
          "If something of yours must sit above an overlay, render it in a portal too. Raising the number starts a race you will not win.",
        ],
      },
    ],
  },
];

const TYPE: Section[] = [
  {
    id: "fonts",
    title: "Two fonts",
    blocks: [
      { tokens: FONTS.map((f) => ({ preview: { kind: "font" as const, sample: f.sample, mono: f.mono }, name: f.name, token: f.token, note: f.use, mono: f.mono })) },
      "Large numbers, such as a price or a total, stay in Instrument Sans with `tabular-nums`. Mono is for values people copy or compare character by character.",
    ],
  },
  {
    id: "size",
    title: "Text size",
    blocks: [
      "Interface text is `--fs-ui`: 14px, or 13px in compact density. Labels, inputs, menus and rows use it, so switching density resizes text and controls together. Hints, counts and other small text keep a fixed size.",
      { name: "tailwind", lang: "html", code: `<p class="text-[length:var(--fs-ui)] text-ink-2">Updated today</p>` },
      "Write it in that long form. A named size like `text-ui` looks like a colour to `cn()`, which then drops your text colour.",
    ],
  },
  {
    id: "weight",
    title: "Weight",
    blocks: [{ tokens: WEIGHTS.map((w) => ({ preview: { kind: "weight" as const, weight: w.weight }, name: w.name, token: w.token, note: w.use, value: w.weight })) }],
  },
  {
    id: "setup",
    title: "Set the fonts",
    blocks: [
      "Components install no fonts, so they use whatever `font-sans` and `font-mono` are in your project. A screen with a font of its own installs it with the screen. To match this site in Next.js, load both fonts and point Tailwind at them.",
      {
        name: "app/layout.tsx",
        code: `import { Geist_Mono, Instrument_Sans } from "next/font/google"

const sans = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] })
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

// <html className={\`\${sans.variable} \${mono.variable}\`}>`,
      },
      { name: "app/globals.css", lang: "css", code: FONTS_CSS },
    ],
  },
  {
    id: "grid",
    title: "A 4px grid",
    blocks: [
      "Spacing uses the Tailwind scale, where one step is 4px. The kit keeps to a few steps, so the same gap means the same thing on every screen.",
      { tokens: SPACING.map((step) => ({ preview: { kind: "space" as const, px: step.px }, name: step.token, note: step.use, value: `${step.px}px`, mono: true })) },
      "Space between things that belong together is small. Space between groups is at least twice that.",
    ],
  },
  {
    id: "density",
    title: "Density",
    blocks: [
      "Controls come in two sizes. Comfortable is the default and suits chat, start pages and settings. Compact suits long lists and tables. Try it on this page.",
      { demo: "density", md: [] },
      { tokens: DENSITY.map((d) => ({ preview: { kind: "density" as const, token: d.token }, name: d.name, token: d.cls, note: d.use, value: `${d.comfortable}, compact ${d.compact}` })) },
    ],
  },
  {
    id: "set-density",
    title: "Set the density",
    blocks: [
      'Put `data-density="compact"` on html for the whole app, or on one container. Text and controls resize together, because both read the same tokens.',
      { name: "app/invoices/page.tsx", code: `<div data-density="compact">\n  <InvoiceTable />\n</div>` },
      "Gaps and padding stay the same in both. Only the height of controls and rows, and the text size, change.",
    ],
  },
  {
    id: "radius",
    title: "Five radii",
    blocks: [{ tokens: RADII.map((r) => ({ preview: { kind: "radius" as const, cls: r.cls }, name: r.name, token: r.cls, note: r.use, value: r.value })) }, "Radii are the same in both densities and both modes."],
  },
  {
    id: "radius-use",
    title: "Which radius to use",
    blocks: [
      {
        list: [
          "If you press it and it is one line tall, it is a pill: buttons, tabs, chips, badges.",
          "If you type in it, it has the small radius. A field is a box, not a pill.",
          "If it holds other things, it has the card radius.",
          "A shape inside another has a smaller radius than its parent. A menu item is 10px inside a 14px menu.",
        ],
      },
    ],
  },
  {
    id: "radius-change",
    title: "Change the radius",
    blocks: [
      "`--radius` sets the small radius, and `rounded-xl` follows it at 1.4 times. Cards and the composer have a variable of their own. The pill is always round. Put your values in your own CSS, below the import of `plain.css`.",
      {
        name: "app/globals.css",
        lang: "css",
        code: `:root:root {
  --radius: 6px;           /* inputs, menu items */
  --card-radius: 12px;     /* cards, dialogs */
  --composer-radius: 18px; /* the chat composer */
}`,
      },
      "Write `:root:root`, twice. `shadcn init` puts a `--radius` of its own in your CSS, so Plain UI sets its value with the doubled selector to win over that one, and yours has to match it.",
    ],
  },
];

const MOTION: Section[] = [
  {
    id: "timing",
    title: "Timing",
    blocks: [
      "Small things move faster, and closing is faster than opening. Hover a row to see it.",
      { tokens: DURATIONS.map((d) => ({ preview: { kind: "travel" as const, ms: d.ms }, name: d.name, token: d.cls, note: d.use, value: `${d.ms}ms` })) },
      { label: "Recipes" },
      {
        tokens: OVERLAY_TIMES.map((t) => ({ preview: { kind: "travel" as const, ms: t.open }, name: t.name, note: `${t.how}. ${t.use}.`, value: t.close ? `${t.open} / ${t.close}ms` : `${t.open}ms` })),
      },
    ],
  },
  {
    id: "easing",
    title: "Easing",
    blocks: [
      "Most things use one curve: quick to start and soft to land. The spring is the exception, and only for things you push.",
      {
        tokens: [
          ...EASINGS.map((e) => ({ preview: { kind: "curve" as const, d: e.curve }, name: e.name, token: e.cls, note: e.use, value: e.value })),
          { preview: { kind: "press" as const }, name: "Press", token: "active:scale-(--motion-press)", note: "How far a button or toggle shrinks while you hold it", value: "0.97" },
          { preview: { kind: "press" as const, small: true }, name: "Small press", token: "active:scale-(--motion-press-sm)", note: "The same for a checkbox or radio, which needs more to show", value: "0.88" },
        ],
      },
    ],
  },
  {
    id: "rules",
    title: "What moves, and why",
    blocks: [
      {
        list: [
          "Motion shows where something came from: a menu grows from its button, a sheet slides from its edge.",
          "Things that open fade in and scale up from just under full size. They leave the same way.",
          "Hover changes colour only, over 120ms. A press shrinks the thing you hold and it springs back. Nothing lifts or tilts under the pointer.",
          "One thing moves between options: tabs and single toggle groups slide one indicator rather than fading two.",
          "Marks draw the way a hand would. A check goes down the short arm and up the long one, a dash goes left to right.",
          "Things that arrive while you work, like a tag, a typed character or an error, arrive with motion. Things already there on first paint stay still.",
          "A highlight that follows the keyboard, like the active menu item, changes at once, so moving through a list never waits.",
          "Nothing moves on a loop except the spinner, the skeleton and a progress bar with no value, which all mean the app is waiting.",
        ],
      },
    ],
  },
  {
    id: "css",
    title: "CSS only",
    blocks: [
      "Components animate with CSS, using the classes from `tw-animate-css` and the state attributes the primitives set. No component needs an animation library, so installing one adds nothing to your bundle.",
      {
        name: "components/ui/popover.tsx",
        code: `className="transition-none ease-plain
  data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95
  data-[state=open]:duration-(--motion-base)
  data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98]
  data-[state=closed]:duration-(--motion-fast)
  motion-reduce:[--tw-enter-scale:1]! motion-reduce:[--tw-exit-scale:1]!"`,
      },
    ],
  },
  {
    id: "reduced",
    title: "Reduced motion",
    blocks: [
      "Some people ask their system for less motion. For them, scales, slides and resizes are switched off with `motion-reduce:` classes, the spring lands without overshoot and presses stop shrinking. The spinner pulses instead of turning. Fades stay, because a short fade does not move anything.",
      "If you add motion of your own, give it the same switch.",
      { name: "tailwind", lang: "html", code: `<div class="transition-transform duration-(--motion-base) ease-plain motion-reduce:transition-none">` },
    ],
  },
];

const ICONS_AND_FOCUS: Section[] = [
  {
    id: "icons",
    title: "One set of icons",
    blocks: [
      `Plain UI has its own [${ALL_ICONS.length.toLocaleString("en")} icons](/icons), ${ICONS.length} of them free, and nothing in the kit uses another set. They are drawn on a 16 grid with a thin line of 1 and round ends, because 16px is the size an app shows them at. Each one has the proportions of the real thing, and one detail that carries the meaning.`,
      { demo: "icons", md: [] },
      "Each icon is its own file in `components/icons`, so only the ones you import are in your bundle. A component brings the icons it uses when you install it. [Using icons](/docs/icons) has the commands.",
    ],
  },
  {
    id: "icon-size",
    title: "Icon size",
    blocks: [
      { tokens: ICON_SIZES.map((i) => ({ preview: { kind: "icon" as const, px: i.px }, name: i.cls, note: i.use, value: `${i.px}px`, mono: true })) },
      "An icon inside a button, a menu item or a sidebar item is sized for you. Add a `size-` class only to override it.",
    ],
  },
  {
    id: "icon-colour",
    title: "Icon colour",
    blocks: [
      {
        list: [
          "An icon takes the colour of the text beside it. In menus and sidebars it is one step greyer than the label.",
          "A state colour is allowed when the icon is the state: a green check, a red warning.",
          "Solid marks the selected item: the page you are on, a starred row, a tick in a filled circle. Every other icon in a control is outline.",
          "Duotone, tonal, glass and accent are for larger icons: a card, a feature list, an empty state. Pick one of them for the whole page.",
          "No emoji in place of an icon.",
        ],
      },
    ],
  },
  {
    id: "icon-motion",
    title: "Icon motion",
    blocks: [
      "An icon acts out what its button does. The bell swings, the lid of the bin tips open, the download arrow drops into its tray. It plays once when the control is hovered, tapped or focused, in under a second. It starts at rest and springs back to rest, so nothing jumps.",
      {
        list: [
          "Leave the default on for buttons, links, menu items and options. Point at the row and its icon plays.",
          'Use `play="none"` on an icon that already turns to show open or closed, on a separator and on a spinner. One control makes one movement.',
          'Use `play="mount"` on a tick that has just appeared, so it is drawn as it arrives.',
          "Nothing moves for people who ask their system for less motion.",
        ],
      },
      { name: "row.tsx", code: `<StarIcon variant={starred ? "solid" : "outline"} />\n<ChevronDownIcon play="none" />\n{done && <CheckIcon play="mount" />}` },
    ],
  },
  {
    id: "icon-labels",
    title: "Icon labels",
    blocks: [
      "An icon beside text is decoration, and screen readers skip it. An icon on its own is the only name the control has, so give the button an `aria-label`, and a Tooltip if the meaning is not obvious.",
      { name: "toolbar.tsx", code: `<Button variant="ghost" size="icon" aria-label="Delete issue">\n  <TrashIcon />\n</Button>` },
    ],
  },
  {
    id: "focus",
    title: "One focus outline",
    blocks: [
      "Everything you can reach with Tab shows where focus is, with the same mark: a solid 2px outline. Press Tab now to step through the controls below. Its colour is `--focus`, which follows the accent, so it is blue until you [set your own](/docs/theming#accent).",
      { demo: "focus", md: [] },
      { tokens: FOCUS_KINDS.map((k) => ({ preview: { kind: "focus" as const, sample: k.sample }, name: k.on, token: k.cls, note: k.look })) },
      "It is an outline and not a shadow, so it follows the corners, nothing on the control covers it, and it stays in Windows high contrast. A field with an error shows its red border and the outline together.",
    ],
  },
  {
    id: "keyboard-only",
    title: "Keyboard only",
    blocks: [
      "The outline uses `:focus-visible`, so it shows when you move with the keyboard and stays away when you click with a mouse. Fields are the exception: they show it on click too, because that is where typing will go.",
      "The four classes come with the token file, so your own parts can match. Use `focus-ring` on anything that takes focus, and `focus-ring-inset` where the box is clipped. Each one removes the browser's outline and draws this one, so never write `outline-none` on its own.",
      { name: "tailwind", lang: "html", code: `<a class="rounded-md focus-ring" href="/docs">Docs</a>` },
    ],
  },
  {
    id: "where-it-goes",
    title: "Where focus goes",
    blocks: [
      {
        list: [
          "Opening a dialog, a sheet or a drawer moves focus into it and keeps it there until it closes.",
          "Closing it sends focus back to the button that opened it.",
          "An alert dialog starts on Cancel, so Enter never deletes anything by accident.",
          "A menu, a tab list, a radio group and a tree are one Tab stop each. Arrow keys move inside them.",
          "With the Form component, a submit that fails moves focus to the first field with an error.",
        ],
      },
    ],
  },
];

export const DESIGN_CONTENT: Record<string, DocContent> = {
  "/design-system": OVERVIEW,
  "/design-system/colour": { sections: COLOUR },
  "/design-system/typography": { sections: TYPE },
  "/design-system/motion": { sections: MOTION },
  "/design-system/iconography": { sections: ICONS_AND_FOCUS },
};
