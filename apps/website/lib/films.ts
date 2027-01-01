import type { Pictures } from "@/lib/pro";

/*
 * The films of the products: the real app, filmed while someone uses it. They have no sound and go round. A product has four
 * files in public/pro/, all dark, and two more for a phone. The still is the first picture of its film, so one becomes the other with no jump.
 *
 *   <name>-loop-small.mp4   960 by 600, for a card        <name>-loop-small.avif
 *   <name>-loop.mp4         1920 by 1200, for its page    <name>-loop.avif
 *   <name>-loop-phone.mp4   480 by 960                    <name>-loop-phone.avif
 *
 * The first two have the same length and the same pictures. Plain Pro makes them, and pictures.json brings them.
 */
const FILMS: Record<string, "wide" | "wide and phone"> = {
  loft: "wide and phone",
  trellis: "wide and phone",
  alcove: "wide and phone",
  coffer: "wide and phone",
  parley: "wide and phone",
  vane: "wide and phone",
  latch: "wide and phone",
  gantry: "wide and phone",
  tender: "wide and phone",
  sorrel: "wide and phone",
  weft: "wide and phone",
};

/** The name of the film of a product in Plain Pro, such as loft, when it has one. */
export const filmOf = (name: string) => (FILMS[name] ? name : undefined);
export const hasPhoneFilm = (name: string) => FILMS[name] === "wide and phone";

const SMALL = { width: 960, height: 600 };
const LARGE = { width: 1920, height: 1200 };
const PHONE = { width: 480, height: 960 };

export const filmFile = (name: string, size: "small" | "large" | "phone") => `/pro/${name}-loop${size === "large" ? "" : `-${size}`}`;

/*
 * A screen and a block have a film on their card too. There are a thousand, and the site has no room for so many files, so Plain Pro
 * gives them at FILMS_URL. Its name here is `<name>.<sum>.<sum of the one for a phone>`, with SAME for a block, which has one for
 * every size. The sums change with the films, so a browser keeps what it has (lib/card-films.ts). They are as large as the small one and the phone one above.
 */
const FILMS_URL = process.env.NEXT_PUBLIC_FILMS_URL ?? "https://demos.plainui.dev/films";
export const SAME = "same";
export const isCardFilm = (name: string) => name.includes(".");

/** Where the film is, or nothing when there is none in that size. */
export function filmAddress(name: string, size: "small" | "large" | "phone") {
  if (!isCardFilm(name)) return size === "phone" && !hasPhoneFilm(name) ? undefined : `${filmFile(name, size)}.mp4`;
  const [own, sum, phone] = name.split(".");
  if (size !== "phone" || phone === SAME) return `${FILMS_URL}/${own}.mp4?v=${sum}`;
  return phone ? `${FILMS_URL}/${own}-phone.mp4?v=${phone}` : undefined;
}

/** What stands under a film until it plays, the same on a card and on the page of the product. `pictures` are the ones of a product without a film. */
export function filmStills(name: string, pictures: Pictures = {}): Pictures {
  if (!filmOf(name)) return pictures;
  const { phone, phoneDark } = pictures;
  const [small, large] = [`${filmFile(name, "small")}.avif`, `${filmFile(name, "large")}.avif`];
  return {
    dark: { src: large, ...LARGE, srcSet: `${small} ${SMALL.width}w, ${large} ${LARGE.width}w` },
    phone: hasPhoneFilm(name) ? { src: `${filmFile(name, "phone")}.avif`, ...PHONE } : (phoneDark ?? phone),
  };
}
