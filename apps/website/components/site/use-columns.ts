import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/** How many cards stand in a row of a list that goes by the room it has (@lg and @4xl), so a short row can be made whole. The server draws the widest. */
export function useColumns<T extends HTMLElement>() {
  const box = useRef<T>(null);
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    let width = 0;
    const now = () => {
      const room = width / parseFloat(getComputedStyle(document.documentElement).fontSize);
      setColumns(room >= 56 ? 3 : room >= 32 ? 2 : 1);
    };
    /*
     * While a card is open over the list its rows stay as they are, or the open one could fall out of them. They change
     * the moment it starts to close. The end of its movement can come before the next frame, and by then the focus has to
     * find a card that stays.
     */
    const isOpen = () => document.querySelector("[data-item-view=open]");
    const closes = new MutationObserver(() => {
      if (isOpen()) return;
      closes.disconnect();
      flushSync(now);
    });
    const sizes = new ResizeObserver(([{ contentRect }]) => {
      width = contentRect.width;
      const view = isOpen();
      if (view) closes.observe(view, { attributeFilter: ["data-item-view"] });
      else now();
    });
    sizes.observe(box.current!);
    return () => {
      closes.disconnect();
      sizes.disconnect();
    };
  }, []);
  return [box, columns] as const;
}
