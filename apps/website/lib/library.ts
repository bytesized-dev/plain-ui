import { ALL_ICONS, isPro } from "@/lib/all-icons";
import { CATEGORIES, COMPONENTS } from "@/lib/catalog";
import { cardFilm } from "@/lib/card-films";
import { filmOf, filmStills } from "@/lib/films";
import { CATEGORY_WORDS } from "@/lib/find-words";
import { GRADIENTS } from "@/lib/gradients";
import { ALIASES } from "@/lib/kit-search";
import type { Mode } from "@/lib/look";
import { DESIGN_PAGES, DOC_PAGES } from "@/lib/pages";
import { PRO_COMPONENTS, PRO_PRODUCTS, PRO_SETS, pictureName, picturesOf, piecesOf, viewPictures, type Pictures, type ProProduct } from "@/lib/pro";
import type { InSheet } from "@/lib/pro-icon-pictures";
import { PRODUCT_LOGOS, type ProductLogo } from "@/lib/product-logos";
import { SCREENS, SCREEN_CATEGORIES } from "@/lib/screens";
import { cardShots, phoneShot } from "@/lib/shots";
import { SHOWCASE } from "@/lib/showcase";
import { SKILLS } from "@/lib/skills";
import { stepLabel, stepsOf } from "@/lib/steps";
import { viewThumb, type Thumb } from "@/lib/thumbs";

/*
 * Everything Plain has, free and Pro, as one list. The search asks for it at
 * /api/library when it opens, so no page carries it. It holds what the search
 * shows and the words it looks in. The drawings of the icons were a third of it, so
 * they come after it, from /api/icon-shapes.
 */
export type Kind = "product" | "set" | "flow" | "screen" | "block" | "component" | "icon" | "doc" | "design";
export type EntryView = { id: string; label: string; /** For Pro: its picture, when it has one of its own. */ thumb?: Thumb };
export type Entry = {
  kind: Kind;
  title: string;
  /** One line about it. */
  text: string;
  /** The product, the set or the category it belongs to. */
  from: string;
  /** For a screen that is not part of a product: the id of its set or group. */
  group?: string;
  href: string;
  pro: boolean;
  /** Search words of its own. */
  words: string;
  /** For a page of the docs or a heading in it: what it says, a line at a time (lib/docs-search.ts). */
  body?: string[];
  /** What people call it. Each one is a whole name, and the number says how far down that name's list it is. */
  names?: [name: string, place: number][];
  /** Its steps, pages and states: "Payment failed". */
  views?: EntryView[];
  thumb?: Thumb;
  /** For the cards of a list page. */
  pictures?: Pictures;
  /** The film on its card (lib/films.ts). */
  film?: string;
  /** For a block of Plain Pro: where it runs in its card. */
  live?: string;
  mode?: Mode;
  /** Where the picture of an icon of Pro is. It has no shapes here. */
  sheet?: InSheet;
  /** The logo of a product. */
  logo?: ProductLogo;
};

const NAMES = new Map<string, [string, number][]>();
for (const [name, items] of Object.entries(ALIASES)) items.forEach((item, place) => NAMES.set(item, [...(NAMES.get(item) ?? []), [name, place]]));

/** The picture that stands for a product. */
const coverOf = (product: ProProduct) => pictureName(`${product.name}-flow-${SHOWCASE[product.slug]?.cover ?? product.flows[0].id}`);

const labelIn = (list: readonly { id: string; label: string }[], id: string) => list.find((one) => one.id === id)!.label;

/* The pages with all of a kind. */
const LISTS = [
  ["products", "Whole products, ready to make your own."],
  ["landing-pages", "A website for each product, with many pages."],
  ["screens", "Whole pages, with every step, error and wait."],
  ["blocks", "Parts of a page, made of components."],
  ["components", "The parts everything is made of."],
  ["icons", "Every icon, in each style."],
  ["gradients", "Backgrounds of light, still or moving."],
  ["skills", "They teach your agent good design."],
] as const;

/** The pages of the docs and the design system. */
export const DOCS_ENTRIES: Entry[] = [
  ...DOC_PAGES.map((page): Entry => ({ kind: "doc", title: page.title, text: page.text, from: "Docs", href: page.href, pro: false, words: `docs guide ${page.words ?? ""}` })),
  ...DESIGN_PAGES.map((page): Entry => ({ kind: "design", title: page.title, text: page.text, from: "Design system", href: page.href, pro: false, words: `design system tokens ${page.words ?? ""}` })),
];

export function library(): Entry[] {
  return [
    ...PRO_PRODUCTS.flatMap((product): Entry[] => {
      const home = `/products/${product.slug}`;
      return [
        { kind: "product", title: product.title, text: SHOWCASE[product.slug]?.line ?? product.description, from: "", href: home, pro: !product.free, words: "app product whole complete template", thumb: { name: coverOf(product) }, pictures: filmStills(product.name, picturesOf(coverOf(product))), film: filmOf(product.name), logo: PRODUCT_LOGOS[product.slug] },
        ...piecesOf(product).map((piece): Entry => ({ kind: piece.kind, title: piece.title, text: piece.description, from: product.title, href: `${home}/${piece.slug}`, pro: !product.free, words: piece.words, thumb: { name: piece.picture }, pictures: piece.kind === "block" ? picturesOf(piece.picture) : undefined, ...(piece.kind === "block" && { live: `/view/${piece.part.name}`, film: cardFilm(piece.part.name) }) })),
      ];
    }),

    ...SCREEN_CATEGORIES.map((group): Entry => {
      const first = SCREENS.find((screen) => screen.category === group.id)!;
      return { kind: "set", title: group.label, text: group.text, from: "", href: `/screens/${group.id}`, pro: false, words: CATEGORY_WORDS[group.id] ?? "", thumb: { name: first.name, mode: first.mode } };
    }),
    ...SCREENS.map(
      (screen): Entry => ({
        kind: "screen",
        title: screen.title,
        text: screen.description,
        from: labelIn(SCREEN_CATEGORIES, screen.category),
        group: screen.category,
        href: `/screens/${screen.name}`,
        pro: false,
        words: CATEGORY_WORDS[screen.category] ?? "",
        names: NAMES.get(screen.name),
        views: stepsOf(screen.name).map((id) => ({ id, label: stepLabel(id) })),
        thumb: { name: screen.name, mode: screen.mode },
        pictures: { ...cardShots(screen.name, screen), phone: phoneShot(screen.name, screen.mode) },
        film: cardFilm(screen.name),
        mode: screen.mode,
      }),
    ),
    ...PRO_SETS.flatMap((set): Entry[] => [
      /* A kind with free screens too is there already. */
      ...(SCREEN_CATEGORIES.some(({ id }) => id === set.id) ? [] : [{ kind: "set", title: set.label, text: set.text, from: "", href: `/screens/${set.id}`, pro: true, words: CATEGORY_WORDS[set.id] ?? "", thumb: { name: set.cover, mode: set.screens.find((screen) => screen.name === set.cover)?.mode } } satisfies Entry]),
      ...set.screens.map((screen): Entry => {
        const pictured = new Set(viewPictures(screen).map((view) => view.id));
        return {
          kind: "screen",
          title: screen.title,
          text: screen.description,
          from: set.label,
          group: set.id,
          href: `/screens/${screen.name}`,
          pro: true,
          words: CATEGORY_WORDS[set.id] ?? "",
          /* Every screen loads and has a first page, so those say nothing about one. */
          views: screen.views.filter(({ label }) => label !== "Main").map(({ id, label }) => ({ id, label, thumb: pictured.has(id) ? { name: viewThumb(screen.name, id), mode: screen.mode } : undefined })),
          thumb: { name: screen.name, mode: screen.mode },
          pictures: picturesOf(screen.name),
          film: cardFilm(screen.name),
          mode: screen.mode,
        };
      }),
    ]),

    ...COMPONENTS.map((item): Entry => ({ kind: "component", title: item.title, text: item.description, from: labelIn(CATEGORIES, item.category), href: `/components/${item.name}`, pro: false, words: "", names: NAMES.get(item.name), thumb: { name: item.name } })),
    ...PRO_COMPONENTS.map((item): Entry => ({ kind: "component", title: item.title, text: item.description, from: labelIn(CATEGORIES, "animated"), href: `/components/${item.name}`, pro: true, words: "", thumb: { name: item.name } })),
    ...ALL_ICONS.map((icon): Entry => ({ kind: "icon", title: icon.title, text: "", from: "", href: `/icons/${icon.name}`, pro: isPro(icon), words: icon.words, ...(isPro(icon) && { sheet: icon.sheet }) })),
    ...LISTS.map(([name, text]): Entry => ({ kind: "doc", title: `All ${name.replace("-", " ")}`, text, from: "", href: `/${name}`, pro: false, words: "overview library list", names: [[name.replace("-", " "), 0]] })),
    ...GRADIENTS.map(({ name, title, surface, pro }): Entry => ({ kind: "doc", title, text: `A gradient background with a ${surface.toLowerCase()} surface.`, from: "Gradients", href: `/gradients/${name}`, pro, words: `gradient background ${surface}`, thumb: { name: `gradient-${name}`, mode: "dark" } })),
    ...SKILLS.map((skill): Entry => ({ kind: "doc", title: skill.title, text: skill.text, from: "Skills", href: `/skills/${skill.id}`, pro: true, words: `skills agent ai ${skill.words}`, thumb: { name: skill.id } })),
    ...DOCS_ENTRIES,
  ];
}
