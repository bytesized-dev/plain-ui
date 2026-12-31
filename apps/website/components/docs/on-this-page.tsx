"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/* A heading counts as read once it is this far under the top of the window, under the bar. */
const LINE = 140;

/** The sections of a page, beside it on a wide window. The one someone is reading is marked. */
export function OnThisPage({ sections }: { sections: { id: string; title: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const [at, setAt] = useState<string | undefined>(sections[0]?.id);

  useEffect(() => {
    /* Next keeps a page that someone left, so the headings are looked for on this one only. */
    const page = nav.current?.closest("[data-doc]");
    if (!page) return;
    const look = () => {
      const heads = sections.flatMap(({ id }) => page.querySelector(`[id="${id}"]`) ?? []);
      const passed = heads.filter((head) => head.getBoundingClientRect().top < LINE);
      /* The last ones may be too short to reach the line. */
      const end = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setAt((end ? heads.at(-1) : (passed.at(-1) ?? heads[0]))?.id);
    };
    const soon = requestAnimationFrame(look);
    window.addEventListener("scroll", look, { passive: true });
    return () => {
      cancelAnimationFrame(soon);
      window.removeEventListener("scroll", look);
    };
  }, [sections]);

  return (
    <nav ref={nav} aria-label="On this page" className="sticky top-[calc(4rem+3rem)] max-h-[calc(100dvh-10rem)] overflow-y-auto text-[13px]">
      <p className="mb-2.5 font-medium text-ink">On this page</p>
      <ul className="border-l border-line">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={at === id ? "location" : undefined}
              className={cn("-ml-px block border-l py-1.5 pl-3.5 leading-snug transition-colors duration-(--motion-fast) focus-ring-inset", at === id ? "border-ink text-ink" : "border-transparent text-ink-2 hover:text-ink")}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
