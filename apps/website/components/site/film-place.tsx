"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject, type SyntheticEvent } from "react";

import type { Mode } from "@/lib/look";

import { useLetGo } from "./seen";

/*
 * A film that goes round starts at its beginning only the first time someone opens it. After a reload, on the way
 * back to its page and in the other mode it goes on from where it was. That is kept for the visit, in one tab.
 * Its last picture is kept too, and stands there until the film plays, so nobody sees the beginning in between.
 */
type Place = { at: number; mode: Mode; /** None when it left while the file of the other mode was on its way. */ picture?: string };

const key = (name: string) => `plain-film-${name}`;
const LESS = "(prefers-reduced-motion: reduce)";
/** How wide the kept picture is. It shows for a moment, and the browser has room for about fifty of them. */
const WIDE = 1280;

function read(name: string): Place | undefined {
  try {
    const { at, mode, picture } = JSON.parse(sessionStorage.getItem(key(name)) ?? "{}");
    if (at > 0) return { at, mode, picture };
  } catch {}
}

const show = (box: HTMLElement | null, picture?: string) => box?.style.setProperty("background-image", picture ? `url(${picture})` : "none");

/* The same as the first look of useFilmPlace, for a page that just came. It runs before the first paint. */
const script = (name: string) => `(function(box){try{
var saved=JSON.parse(sessionStorage.getItem(${JSON.stringify(key(name))}));
if(saved&&saved.picture&&(saved.mode==="dark")===document.documentElement.classList.contains("dark")&&!matchMedia("${LESS}").matches)box.style.setProperty("background-image","url("+saved.picture+")")
}catch(e){}})(document.currentScript.previousElementSibling)`;

/** The last picture of the film. It goes over the still and under the video, which covers it. */
export function FilmPicture({ name, ref }: { name: string; ref: RefObject<HTMLDivElement | null> }) {
  return (
    <>
      <div ref={ref} aria-hidden="true" suppressHydrationWarning className="absolute inset-0 bg-size-[100%_100%]" />
      {/* A browser runs it only in a page that just came. After a click inside the site the hook does it. */}
      <script type={typeof window === "undefined" ? undefined : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script(name) }} />
    </>
  );
}

/**
 * Keeps the place of a film. `video` and `film` go on its video, and `onShow` runs when there is something to see.
 * `picture` is for a FilmPicture. `times` is the one of useLetGo.
 */
export function useFilmPlace({ name, mode, onShow }: { name: string; mode: Mode; onShow: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const place = useRef(0);
  /* Until the film plays for the first time. After that the kept picture is an old one. */
  const waits = useRef(true);
  /* Where a fresh video has to go, until it plays on from there. Safari's engine can say that it is there and stand at the beginning. Then it is asked again. */
  const goal = useRef<{ at: number; tries: number }>(undefined);

  const keep = useCallback(() => {
    const el = video.current;
    /* What was kept before is still right when nothing played since, or when the video is not where it has to be yet. */
    if (!el || waits.current || (goal.current && (el.seeking || Math.abs(el.currentTime - goal.current.at) > 1))) return;
    try {
      if (el.readyState < 2 || el.seeking) return sessionStorage.setItem(key(name), JSON.stringify({ at: place.current, mode } satisfies Place));
      place.current = el.currentTime;
      const canvas = document.createElement("canvas");
      canvas.width = WIDE;
      canvas.height = Math.round((WIDE * el.videoHeight) / el.videoWidth);
      canvas.getContext("2d")!.drawImage(el, 0, 0, canvas.width, canvas.height);
      const saved: Place = { at: el.currentTime, mode, picture: canvas.toDataURL("image/jpeg", 0.85) };
      show(picture.current, saved.picture);
      sessionStorage.setItem(key(name), JSON.stringify(saved));
    } catch {
      /* Without a place to keep it, the film begins again. */
    }
  }, [name, mode]);
  const times = useLetGo(video, keep);

  useLayoutEffect(() => {
    const saved = waits.current ? read(name) : undefined;
    if (saved) place.current ||= saved.at;
    /* The page itself knows its mode. React says dark until it has read the saved one. */
    const now = document.documentElement.classList.contains("dark") ? "dark" : "light";
    show(picture.current, saved?.mode === now && !matchMedia(LESS).matches ? saved.picture : undefined);
    /* On the way to another page of the site. */
    return keep;
  }, [name, mode, keep]);

  /** Asks again when the video is not where it has to be. True when it is, or when asking did not help. */
  const arrived = (el: HTMLVideoElement) => {
    if (el.seeking) return false;
    if (!goal.current) return true;
    const past = el.currentTime - goal.current.at;
    if (Math.abs(past) > 1 && goal.current.tries-- > 0) {
      el.currentTime = goal.current.at;
      return false;
    }
    if (Math.abs(past) > 0.05) goal.current = undefined;
    return true;
  };
  const seen = ({ currentTarget: el }: SyntheticEvent<HTMLVideoElement>) => {
    /* It says that it plays before it has reached its place. */
    if (!arrived(el) || el.paused) return;
    waits.current = false;
    onShow();
  };
  const film = {
    onLoadedMetadata: ({ currentTarget: el }: SyntheticEvent<HTMLVideoElement>) => {
      /* Its last moment is as good as its beginning, because it goes round. */
      goal.current = place.current > 0 && place.current < el.duration - 0.5 ? { at: place.current, tries: 3 } : undefined;
      if (goal.current) el.currentTime = goal.current.at;
    },
    onTimeUpdate: ({ currentTarget: el }: SyntheticEvent<HTMLVideoElement>) => {
      if (arrived(el) && !goal.current && el.readyState >= 2) place.current = el.currentTime;
    },
    onPlaying: seen,
    onSeeked: seen,
  };
  return { video, film, picture, times };
}
