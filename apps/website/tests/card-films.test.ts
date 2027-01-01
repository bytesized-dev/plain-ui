import { expect, test } from "vitest";

import films from "@/content/pro/films.json";
import { cardFilm } from "@/lib/card-films";
import { filmAddress, isCardFilm } from "@/lib/films";
import { blockGroups, screenGroups } from "@/lib/list-groups";

const nameOf = (href: string) => href.split("/").at(-1)!;

test("a card asks for its film at the address of the demos, with the sum of the file", () => {
  const screen = cardFilm("arena-booking-screen")!;
  expect(isCardFilm(screen)).toBe(true);
  expect(filmAddress(screen, "small")).toMatch(/^https:\/\/demos\.plainui\.dev\/films\/arena-booking-screen\.mp4\?v=\w{8}$/);
  expect(filmAddress(screen, "phone")).toMatch(/\/arena-booking-screen-phone\.mp4\?v=\w{8}$/);
  /* A block is as wide on a phone, so it has one film. */
  const block = cardFilm("trellis-time-grid")!;
  expect(filmAddress(block, "phone")).toBe(filmAddress(block, "small"));
  expect(filmAddress("loft", "small")).toBe("/pro/loft-loop-small.mp4");
  expect(cardFilm("nothing")).toBeUndefined();
  expect(filmAddress("new-screen.12345678.", "phone")).toBeUndefined();
});

test("every film belongs to a card", () => {
  const cards = [...screenGroups(), ...blockGroups()].flatMap(({ cards }) => cards);
  const used = cards.flatMap(({ film }) => (film ? [film.split(".")[0]] : []));
  expect(used.toSorted()).toEqual(Object.keys(films).toSorted());
  /* A screen that is a page of its own on a phone needs the film of that. */
  expect(cards.filter(({ kind, film, pictures }) => kind === "screen" && film?.endsWith(".") && pictures?.phone).map(({ href }) => nameOf(href))).toEqual([]);
});
