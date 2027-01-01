import films from "@/content/pro/films.json";

import { SAME } from "@/lib/films";

/* Which screens and blocks have a film for their card, with the sums of its files. `pnpm pro:films` writes it from Plain Pro. */
const FILMS = films as Record<string, string[]>;

/** The film of a screen or a block, by its name, in the way that lib/films.ts reads. */
export function cardFilm(name: string) {
  const [wide, phone = ""] = FILMS[name] ?? [];
  return wide && `${name}.${wide}.${name.endsWith("-screen") ? phone : SAME}`;
}
