"use client";

import { useState, useSyncExternalStore } from "react";

import { UserIcon } from "@/components/icons/user";
import { FACE_KEY } from "@/lib/accounts";
import { initials } from "@/lib/block-utils";
import { cn } from "@/lib/utils";

import type { Account } from "./api";
import type { Face } from "./member";

export const faceOf = ({ name, email, picture }: Pick<Account, "name" | "email" | "picture">): Face => ({ picture, letters: name ? initials(name) : email.slice(0, 1).toUpperCase() });

/*
 * Kept in the browser, so the header of the next page has it before the first paint and asks the
 * server nothing. It has no email and no name in it, and goes when someone signs out.
 */
const EVENT = "plain:face";
let shown: Face | null | undefined;

/** What the header knows of someone now. */
export function faceNow() {
  if (shown !== undefined) return shown;
  try {
    const kept = JSON.parse(localStorage.getItem(FACE_KEY) ?? "null");
    shown = typeof kept?.letters === "string" ? kept : null;
  } catch {
    shown = null;
  }
  return shown as Face | null;
}

export function showFace(face: Face | null) {
  shown = face;
  try {
    if (face) localStorage.setItem(FACE_KEY, JSON.stringify(face));
    else localStorage.removeItem(FACE_KEY);
  } catch {
    /* Private windows can refuse. Then each page asks once. */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function keepFace(account: Account | null) {
  const face = account && { ...faceOf(account), at: Date.now() };
  const before = faceNow();
  showFace(face && before?.picture === face.picture ? { ...face, image: before?.image } : face);
}

/** What of it goes to the other address, in a cookie (lib/addresses.ts). */
export const packFace = ({ letters, picture }: Face) => encodeURIComponent(JSON.stringify({ letters, picture }));

/** False when the account was last asked half a day ago. A plan can end meanwhile, and the cookie that says who has Pro is only new with an answer. */
export const isFresh = (face: Face) => Date.now() - (face.at ?? 0) < 12 * 3_600_000;

/** Keeps the picture itself beside its address. Without it the header loads the picture on each page. */
export async function keepImage() {
  const { picture, image } = faceNow() ?? {};
  if (picture && !image) await import("./keep-image").then((one) => one.keepImage(picture)).catch(() => {});
}

export function onFace(changed: () => void) {
  /* Someone can sign in with another account in another tab. */
  const elsewhere = (e: StorageEvent) => {
    if (e.key !== FACE_KEY && e.key !== null) return;
    shown = undefined;
    changed();
  };
  window.addEventListener(EVENT, changed);
  window.addEventListener("storage", elsewhere);
  return () => {
    window.removeEventListener(EVENT, changed);
    window.removeEventListener("storage", elsewhere);
  };
}
export const useFace = () => useSyncExternalStore(onFace, faceNow, () => null);

/**
 * The picture over the letters: the one that is kept, or else the one at its address. Where neither shows, or while the
 * address is still loading, nothing covers the letters, so there is never an empty circle.
 * One <img> stays while the address gives way to the kept one, so the letters don't blink in between.
 */
function Picture({ face }: { face: Face | null }) {
  /* What didn't load. A new one gets its own try. */
  const [broken, setBroken] = useState<string[]>([]);
  const [loaded, setLoaded] = useState<string>();
  const from = [face?.image, face?.picture].find((one) => one && !broken.includes(one));
  if (!from) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- it is on another server, small already
    <img referrerPolicy="no-referrer" src={from} alt="" className={cn("absolute inset-0 size-full object-cover", /* Behind one that is see-through. */ loaded === face?.picture && "bg-fill")} onLoad={() => setLoaded(face?.picture)} onError={() => setBroken((was) => [...was, from])} />
  );
}

/** It says nothing to a screen reader: the name or the button beside it does. */
export function FacePicture({ face, className }: { face: Face | null; className?: string }) {
  const kept = useFace();
  return (
    <span aria-hidden className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-fill font-medium text-ink", className)}>
      {face?.letters || <UserIcon />}
      <Picture face={face?.picture && face.picture === kept?.picture ? { ...face, image: kept.image } : face} />
    </span>
  );
}

/**
 * The same for the header. The letters and the picture that is kept are on <html> before the first paint, so they
 * are a style and are there before the code of the page. A style can't say that it didn't show, so the
 * picture comes over it as an <img> too, as in the menu.
 */
export function HeaderFace({ face }: { face: Face | null }) {
  return (
    <span aria-hidden className="absolute -inset-px flex items-center justify-center overflow-hidden rounded-full bg-fill text-[12px] font-medium text-ink before:content-(--face-letters,'')">
      {/* An account that doesn't answer still has a button to see. */}
      <span className="flex animate-in delay-1000 fill-mode-backwards fade-in-0 faced:hidden">
        <UserIcon />
      </span>
      <span className="absolute inset-0 bg-(image:--face) bg-cover bg-center" />
      <Picture face={face} />
    </span>
  );
}
