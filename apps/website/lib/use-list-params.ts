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
