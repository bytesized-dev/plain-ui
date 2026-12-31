import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** What the address asks of the list at `home`. While something of the list is open the address is the one of that, and the list under it stays as it was. */
export function useListParams(home: string) {
  const path = usePathname();
  const params = useSearchParams();
  const [kept, setKept] = useState(params);
  if (path !== home) return kept;
  if (kept !== params) setKept(params);
  return params;
}

/** The list at `home` as it was when something of it opened, until that is closed. A list that is still undefined is waited for. What is taken away in the view leaves the list after it. `list` has to stay the same one while nothing in it changed. */
export function useHeld<List>(list: List, home: string) {
  const here = usePathname() === home;
  const [held, setHeld] = useState(list);
  if ((here || !held) && held !== list) setHeld(() => list);
  return here ? list : (held ?? list);
}
