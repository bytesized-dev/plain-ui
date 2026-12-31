import { useEffect, useRef, useState } from "react";

/** How many cards stand in a row of a list that goes by the room it has (@lg and @4xl), so a short row can be made whole. The server draws the widest. */
export function useColumns<T extends HTMLElement>(/** The address is the one of the list. While something of it is open over it, its rows stay as they are, or the open one could fall out of them. */ here: boolean) {
  const box = useRef<T>(null);
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    if (!here) return;
    const sizes = new ResizeObserver(([{ contentRect }]) => {
      /* The address follows a moment after it opened. */
      if (document.querySelector("[data-item-view=open]")) return;
      const room = contentRect.width / parseFloat(getComputedStyle(document.documentElement).fontSize);
      setColumns(room >= 56 ? 3 : room >= 32 ? 2 : 1);
    });
    sizes.observe(box.current!);
    return () => sizes.disconnect();
  }, [here]);
  return [box, columns] as const;
}
