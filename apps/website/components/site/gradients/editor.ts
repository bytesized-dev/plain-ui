import { useSyncExternalStore } from "react";

import { FREE_GRADIENTS, PALETTES, SHAPES, SURFACES, TEXT, type GradientLook, type GradientText } from "@/lib/gradients";

/*
 * What someone made of the gradient that is open. The stage, the panel beside it and the code are parts of a view that
 * every kind of thing shares, so they read it here and that view knows nothing of it. Another gradient starts as it is.
 */
type Edit = { name: string; look: GradientLook; moving: boolean; pace: number; /** The words on it, if there are any. */ words?: GradientText };

const startOf = (name: string): Edit => ({ name, look: (FREE_GRADIENTS.find((one) => one.name === name) ?? FREE_GRADIENTS[0]).look, moving: true, pace: 1 });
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

function write(name: string, some: Partial<Edit>) {
  now = some === start(name) ? undefined : { ...read(name), ...some };
  for (const one of readers) one();
}

const any = <T,>(list: readonly T[], not?: T) => {
  const others = list.filter((one) => one !== not);
  return others[Math.floor(Math.random() * others.length)];
};

export function useEditor(name: string) {
  const edit = useSyncExternalStore(subscribe, () => read(name), () => start(name));
  const { look } = edit;
  const change = (some: Partial<GradientLook>) => write(name, { look: { ...look, ...some } });
  return {
    ...edit,
    speed: edit.moving ? edit.pace : 0,
    changed: edit !== start(name),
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
        surface: any(SURFACES.map((one) => one.id), look.surface),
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
