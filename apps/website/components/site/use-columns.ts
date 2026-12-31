import { useEffect, useRef, useState } from "react";

/** How many cards stand in a row of a list that goes by the room it has (@lg and @4xl), so a short row can be made whole. The server draws the widest. */
export function useColumns<T extends HTMLElement>() {
  const box = useRef<T>(null);
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    const sizes = new ResizeObserver(([{ contentRect }]) => {
      const room = contentRect.width / parseFloat(getComputedStyle(document.documentElement).fontSize);
      setColumns(room >= 56 ? 3 : room >= 32 ? 2 : 1);
    });
    sizes.observe(box.current!);
    return () => sizes.disconnect();
  }, []);
  return [box, columns] as const;
}
