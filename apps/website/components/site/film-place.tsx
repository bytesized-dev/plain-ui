"use client";

import type { RefObject } from "react";

/*
 * A film that goes round starts at its beginning only the first time someone opens it. After a reload, on the way
 * back to its page and in the other mode it goes on from where it was. That is kept for the visit, in one tab.
 * Its last picture is kept too, and stands there until the film plays, so nobody sees the beginning in between.
 */
const key = (name: string) => `plain-film-${name}`;
const LESS = "(prefers-reduced-motion: reduce)";

/* Runs before the first paint of a page that just came. product-film.ts keeps the picture. */
const script = (name: string) => `(function(box){try{
var saved=JSON.parse(sessionStorage.getItem(${JSON.stringify(key(name))}));
if(saved&&saved.picture&&(saved.mode==="dark")===document.documentElement.classList.contains("dark")&&!matchMedia("${LESS}").matches)box.style.setProperty("background-image","url("+saved.picture+")")
}catch(e){}})(document.currentScript.previousElementSibling)`;

/** The last picture of the film. It goes over the still and under the video, which covers it. */
export function FilmPicture({ name, ref }: { name: string; ref: RefObject<HTMLDivElement | null> }) {
  return (
    <>
      <div ref={ref} aria-hidden="true" suppressHydrationWarning className="absolute inset-0 bg-size-[100%_100%]" />
      {/* A browser runs it only in a page that just came. After a click inside the site the film itself is there. */}
      <script type={typeof window === "undefined" ? undefined : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script(name) }} />
    </>
  );
}
