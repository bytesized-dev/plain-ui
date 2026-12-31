import { useSyncExternalStore } from "react";

import { FREE_GRADIENTS, PALETTES, SHAPES, SURFACES, TEXT, isPro, type GradientLook, type GradientText } from "@/lib/gradients";

/*
 * What someone made of the gradient that is open. The stage, the panel beside it and the code are parts of a view that
 * every kind of thing shares, so they read it here and that view knows nothing of it. Another gradient starts as it is.
 */
/** `own` is the surface of one of Pro. Only the live demos have it. */
export type AnyLook = Omit<GradientLook, "surface"> & { surface: GradientLook["surface"] | "own" };
type Edit = { name: string; look: AnyLook; moving: boolean; pace: number; /** The words on it, if there are any. */ words?: GradientText };

/** How those of Pro look at the start. The live demos say it (pro-live.tsx), so it is not on this site before one is opened. */
type ProLook = Omit<AnyLook, "surface"> & { /** Its light has a shape. Without one there is nothing to set about it. */ shaped: boolean };
let pros: Record<string, ProLook> = {};
/** The live demos don't answer, so one of Pro is a still picture. */
let gone = false;
const startOf = (name: string): Edit => {
  const { shaped: _, ...look } = pros[name] ?? {};
  return { name, look: isPro(name) ? { ...FREE_GRADIENTS[0].look, ...look, surface: "own" } : (FREE_GRADIENTS.find((one) => one.name === name) ?? FREE_GRADIENTS[0]).look, moving: true, pace: 1 };
};
const starts = new Map<string, Edit>();
const start = (name: string) => starts.get(name) ?? starts.set(name, startOf(name)).get(name)!;

let now: Edit | undefined;
const readers = new Set<() => void>();
const subscribe = (read: () => void) => {
  readers.add(read);
  return () => {
    readers.delete(read);
    /* Closed. The next time it opens as it is on its card. */
    if (!readers.size) now = undefined;
  };
};
const read = (name: string) => (now?.name === name ? now : start(name));

/** The live demos answer. They say how each one looks, and only the first time. */
export function learn(looks = pros) {
  if (!gone && Object.keys(pros).length) return;
  gone = false;
  pros = looks;
  for (const name of Object.keys(looks)) starts.delete(name);
  for (const one of readers) one();
}

export function lose() {
  gone = true;
  for (const one of readers) one();
}
function write(name: string, some: Partial<Edit>) {
  now = some === start(name) ? undefined : { ...read(name), ...some };
  for (const one of readers) one();
}

/*
 * How far each one has moved, in seconds. The card and the view it opens into share it, so both show the same moment. A new
 * object with the same number tells the card to draw the moment at which the view was closed.
 */
type Clock = { current: number };
const clocks = new Map<string, Clock>();
const clockReaders = new Set<() => void>();
const clockOf = (name: string) => clocks.get(name) ?? clocks.set(name, { current: 0 }).get(name)!;
const followClocks = (read: () => void) => {
  clockReaders.add(read);
  return () => void clockReaders.delete(read);
};
export const useClock = (name: string) => useSyncExternalStore(followClocks, () => clockOf(name), () => clockOf(name));

/** On its way back into its card: as the card shows it, at the moment where it is now. */
export function settle(name: string) {
  clocks.set(name, { current: clockOf(name).current });
  for (const one of clockReaders) one();
  write(name, start(name));
}

const any = <T,>(list: readonly T[], not?: T) => {
  const others = list.filter((one) => one !== not);
  return others[Math.floor(Math.random() * others.length)];
};

export function useEditor(name: string) {
  const edit = useSyncExternalStore(subscribe, () => read(name), () => start(name));
  const { look } = edit;
  const lost = useSyncExternalStore(subscribe, () => gone, () => false);
  const pro = isPro(name);
  const change = (some: Partial<AnyLook>) => write(name, { look: { ...look, ...some } });
  return {
    ...edit,
    speed: edit.moving ? edit.pace : 0,
    /** Pause and Play change nothing that Reset could take back. */
    changed: look !== start(name).look || !!edit.words || edit.pace !== 1,
    pro,
    /** False for one of Pro until it is known how it looks. */
    known: !pro || name in pros,
    lost: pro && lost,
    shaped: !pro || look.surface !== "own" || !!pros[name]?.shaped,
    /** The colors it came with. */
    first: start(name).look.colors,
    change,
    move: (moving: boolean) => write(name, { moving }),
    setPace: (pace: number) => write(name, { pace, moving: true }),
    reset: () => write(name, start(name)),
    write: (some: Partial<GradientText>) => write(name, { words: { ...(read(name).words ?? TEXT), ...some } }),
    erase: () => write(name, { words: undefined }),
    another: () => change({ seed: (look.seed % 99) + 1 }),
    shuffle: () =>
      change({
        shape: any(SHAPES.map((one) => one.id), look.shape),
        /* The surface is what makes one of Pro, so it keeps that. */
        surface: pro ? "own" : any(SURFACES.map((one) => one.id), look.surface === "own" ? undefined : look.surface),
        colors: any(PALETTES, PALETTES.find((one) => one.id === look.colors.join())).colors,
        texture: Math.round((0.15 + Math.random() * 0.5) * 20) / 20,
        seed: 1 + Math.floor(Math.random() * 99),
        angle: 0,
        size: 1,
        softness: 0.5,
        brightness: 1,
      }),
  };
}
