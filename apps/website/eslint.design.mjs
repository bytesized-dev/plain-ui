/*
 * The design rules of Plain UI (DESIGN.md) as lint errors, with @shadcn/lint. `pnpm lint` runs them.
 *
 * They check the website's own files. The files of the free kit are left out: they are changed in bytesized-dev/plain-ui.
 * Where a line is right to break a rule, say so on that line: `// eslint-disable-next-line shadcn/<rule> -- why`.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";

import { plugin as shadcn } from "@shadcn/lint";

import { FILES, FOLDERS } from "./scripts/kit-files.mjs";

const here = (path) => new URL(path, import.meta.url);
/* The files of a folder that end like this. tests/lint.test.ts loads this config where some folders are not. */
const texts = (folder, end) =>
  (existsSync(here(folder)) ? readdirSync(here(folder), { recursive: true, encoding: "utf8" }) : [])
    .filter((file) => file.endsWith(end) && existsSync(here(`${folder}/${file}`)))
    .sort()
    .map((file) => String(readFileSync(here(`${folder}/${file}`))));

const css = [...texts("app", ".css"), ...texts("registry/plain", ".css")];

/* A name that a stylesheet of ours styles, such as `.pro-badge`, is a real class even though Tailwind does not make it. */
const named = [...new Set(css.flatMap((text) => text.replace(/\/\*[\s\S]*?\*\/|url\([^)]*\)/g, "").match(/(?<=\.)[a-zA-Z][\w-]*/g) ?? []))];

/* What the rules find depends on these files too, so a change to one empties what `pnpm lint` kept. */
const read = createHash("sha256");
for (const text of [...css, ...texts("components/ui", ".tsx")]) read.update(text);
if (existsSync(here("components.json"))) read.update(readFileSync(here("components.json")));

/* Buttons and badges are pills. Only a side that joins its neighbour loses its corners. */
const PILL = ["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl", "rounded-3xl", "rounded-4xl", "rounded-card", "rounded-composer", "rounded-[*", "rounded-(*"];

/* The radius steps there are. The same number written by hand stops following them. */
const RADII = [6, 8, 10, 14, 18, 22, 26].flatMap((size) => ["", "t-", "b-", "l-", "r-", "tl-", "tr-", "bl-", "br-"].map((side) => `rounded-${side}[${size}px]`));

const design = [
  {
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
    ignores: [...FOLDERS.map((folder) => `${folder}/**`), ...FILES],
    plugins: { shadcn },
    settings: { "plain/design": read.digest("hex") },
    rules: {
      /* Colours come from the tokens in registry/plain/tokens.css. */
      "shadcn/no-raw-colors": "error",
      /*
       * Sizes of type and layout are often written by hand here, and there is no type scale to hold them to. So only
       * colours and the radius steps are checked.
       */
      "shadcn/no-arbitrary-values": ["error", { deny: ["color", "shadow-[*#*", "shadow-[*rgb*", ...RADII] }],
      /* A class that does not exist makes no style and no error. */
      "shadcn/no-unknown-classes": ["error", { allow: named }],
      /* A page places a component and may style it. These are the looks DESIGN.md says it keeps. */
      "shadcn/no-restyle": [
        "error",
        {
          allow: ["layout", "spacing", "typography", "color", "shape", "effects", "motion", "*"],
          contracts: [
            { pattern: "^Button$", deny: [...PILL, "bg-brand", "bg-brand/*", "hover:bg-brand*"], message: "Buttons are pills, and the accent never fills one (DESIGN.md)." },
            { pattern: "^Badge$", deny: PILL, message: "Badges are pills (DESIGN.md)." },
          ],
        },
      ],
      /* Where things are and how they move may be worked out in code. How they look goes through classes. */
      "shadcn/no-inline-styles": [
        "error",
        { allow: ["width", "height", "maxWidth", "maxHeight", "top", "left", "right", "bottom", "inset", "translate", "transform", "aspectRatio", "zIndex", "clipPath", "display", "colorScheme", "transitionDelay", "transitionDuration", "transitionTimingFunction"] },
      ],
    },
  },
  /* What draws the pictures of shared links takes inline styles and nothing else. */
  { files: ["lib/og.tsx"], rules: { "shadcn/no-inline-styles": "off", "shadcn/no-arbitrary-values": "off", "shadcn/no-raw-colors": "off" } },
  /* A visitor picks the colours and places of a gradient, so they are set as they are picked. */
  { files: ["components/site/gradients/**"], rules: { "shadcn/no-inline-styles": "off" } },
  /* `style` on these parts is the style of an icon, not CSS. */
  { files: ["components/plain-icons/app.tsx"], rules: { "shadcn/no-inline-styles": "off" } },
  /* Other companies' logos keep their own colours. */
  { files: ["components/site/brand-icons.tsx"], rules: { "shadcn/no-raw-colors": "off" } },
];

export default design;
