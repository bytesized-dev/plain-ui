"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";

import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";

import type { FilterGroup } from "./filter-button";
import { PILL } from "./filter-row";
import { FilmPicture } from "./film-place";
import { filmFor, filmsNow, onFilms, pauseFilms, placeKey } from "./product-film";

/** The place of the film of a product, over its still (filmStills in lib/films.ts). The box around it is `relative`. */
export function FilmOf({ name, sharp }: { name: string; /** For a place as wide as the page. */ sharp?: boolean }) {
  const place = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = place.current!;
    const film = filmFor(name);
    film.show(el, { sharp });
    return () => film.leave(el);
  }, [name, sharp]);
  return <FilmPicture name={placeKey(name)} ref={place} />;
}

const useFilms = () => useSyncExternalStore(onFilms, filmsNow, () => "play" as const);

/** Pauses every film, for the end of the row above a list. On a phone it is behind the button there (useFilmChoice). */
export function PauseFilms() {
  const now = useFilms();
  /* Nothing moves by itself then. */
  if (now === "never") return null;
  const plays = now === "play";
  const label = plays ? "Pause videos" : "Play videos";
  return (
    <button type="button" aria-label={label} data-tip={label} onClick={() => pauseFilms(plays)} className={`${PILL} w-9 justify-center px-0 sm:px-0 max-sm:hidden motion-reduce:hidden`}>
      {plays ? <PauseIcon play="none" className="size-4" /> : <PlayIcon play="none" className="size-4" />}
    </button>
  );
}

const CHOICES = [
  { id: "play", label: "Play" },
  { id: "pause", label: "Paused" },
] as const;

/** The same for the menu of a phone. */
export function useFilmChoice(): FilterGroup[] {
  const now = useFilms();
  return now === "never" ? [] : [{ label: "Videos", choices: CHOICES, picked: now, usual: "play", stays: true, onPick: (id) => pauseFilms(id === "pause") }];
}
