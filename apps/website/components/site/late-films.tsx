"use client";

import { useEffect, useState } from "react";

import type { FilterGroup } from "./filter-button";

/**
 * The films of a long list of cards, and the button that pauses them. They come after the page itself, so the page is as light as
 * one with pictures alone. Until then the button has its place, and nothing moves when it comes.
 */
export function useLateFilms(on: boolean) {
  const [late, setLate] = useState<typeof import("./film-of")>();
  const [onPhone, setOnPhone] = useState<FilterGroup[]>([]);
  useEffect(() => {
    if (!on) return;
    let gone = false;
    /* Without it the cards have their pictures. */
    import("./film-of").then((file) => gone || setLate(file), () => {});
    return () => {
      gone = true;
    };
  }, [on]);
  return {
    Film: late?.FilmOf,
    onPhone,
    end: on && (late ? <late.PauseFilms onChoice={setOnPhone} /> : <span aria-hidden="true" className="w-9 max-sm:hidden motion-reduce:hidden" />),
  };
}
