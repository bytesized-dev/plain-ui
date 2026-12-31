"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useState, useSyncExternalStore } from "react";

import { PauseIcon } from "@/components/icons/pause";
import { PlayIcon } from "@/components/icons/play";
import type { Pictures } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { FilmOf } from "./film-of";
import { saves } from "./near";
import { PagePicture } from "./page-picture";
import { coverNow, noCover, onCover, setCover } from "./product-cover";
import { filmNow, onFilms, pauseFilms } from "./product-film";
import { whenQuiet } from "./quiet";

/* How wide the preview is beside the sidebar. */
const SIZES = "(min-width: 1440px) 1160px, (min-width: 1024px) calc(100vw - 280px), 100vw";
/** How long the icon stays after a press, in milliseconds. */
const SHOWS = 1200;

const SharpFilm = ({ name }: { name: string }) => <FilmOf name={name} sharp />;

type Props = {
  slug: string;
  title: string;
  /** Its film (lib/films.ts), when it has one. */
  film?: string;
  /** What its card shows, under the film. */
  still: Pictures;
  /** The stills of the other products, which load when the page is done. */
  others: Pictures[];
};

/**
 * The preview of a product on its page: the film of its card, larger. product-motion.tsx brings it here from the card, and it
 * plays on all the way. The app itself opens in a tab of its own (preview-link.tsx), so nothing heavy loads here.
 */
export function ProductPreview({ slug, title, film, still, others }: Props) {
  const known = useSyncExternalStore(onCover, coverNow, noCover);
  const cover = known?.slug === slug ? known.picture : undefined;

  /* So the next preview is there at once when someone goes from product to product. */
  const load = useEffectEvent(() => {
    const phone = matchMedia("(max-width: 639px)").matches;
    const dark = document.documentElement.classList.contains("dark");
    for (const one of others) {
      const wide = (dark ? one.dark : one.light) ?? one.light ?? one.dark;
      const picture = (phone && ((dark && one.phoneDark) || one.phone)) || wide;
      if (!picture) continue;
      const img = new Image();
      img.fetchPriority = "low";
      img.sizes = SIZES;
      if (picture.srcSet) img.srcset = picture.srcSet;
      img.src = picture.src;
    }
  });
  useEffect(() => (saves() ? undefined : whenQuiet(load)), []);
  /* Whoever leaves the page takes the picture away with it. */
  useLayoutEffect(
    () => () => {
      if (coverNow()?.slug === slug) setCover(undefined);
    },
    [slug],
  );

  return (
    <div data-item-stage role="group" aria-label={`Preview of the ${title}`} className={cn("relative aspect-[16/10] w-full overflow-hidden rounded-card bg-canvas dark:bg-surface", still.phone && "max-sm:aspect-[1/2]")}>
      <div data-item-room className="absolute inset-0">
        <div data-item-thing="" data-item-sheet="" className="relative size-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already. It is there until the large one is */}
          {cover && <img src={cover} alt="" decoding="sync" className="absolute inset-x-0 top-0 w-full" />}
          <PagePicture pictures={still} film={film} Film={SharpFilm} sizes={SIZES} eager className="size-full rounded-none bg-transparent after:hidden sm:rounded-none" />
        </div>
      </div>
      {film && <PressToPause film={film} />}
    </div>
  );
}

/** A press anywhere pauses the film and plays it again. While it plays the icon shows only under the mouse, for the keyboard and for a moment after a press. */
function PressToPause({ film }: { film: string }) {
  const now = useSyncExternalStore(onFilms, () => filmNow(film), () => "never" as const);
  const [pressed, setPressed] = useState(0);
  useEffect(() => {
    if (!pressed) return;
    const timer = setTimeout(() => setPressed(0), SHOWS);
    return () => clearTimeout(timer);
  }, [pressed]);
  if (now === "never") return null;
  const plays = now === "play";
  return (
    <button
      type="button"
      data-item-around
      aria-label={plays ? "Pause the video" : "Play the video"}
      onClick={() => {
        pauseFilms(plays);
        setPressed((n) => n + 1);
      }}
      className="group absolute inset-0 size-full rounded-[inherit] focus-ring-inset"
    >
      <span className={cn("absolute right-3 bottom-3 grid size-9 place-items-center rounded-full border border-line bg-raised text-ink shadow-float transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none", plays && !pressed && "opacity-0")}>
        {plays ? <PauseIcon /> : <PlayIcon />}
      </span>
    </button>
  );
}
