"use client";

import { useState } from "react";

import type { IconVariant } from "@/components/icons/icon";
import { ProIconSmall } from "@/components/docs/pro-icon";
import type { InSheet } from "@/lib/pro-icon-pictures";
import { cn } from "@/lib/utils";

/** Icons of Pro in some of their styles. All of them change at once. */
export function IconStyles({ icons, styles }: { icons: { name: string; sheet: InSheet }[]; styles: { id: IconVariant; label: string }[] }) {
  const [style, setStyle] = useState<IconVariant>(styles[0].id);
  return (
    <div className="mt-auto pt-6">
      <div aria-hidden className="sl-tiles">
        {icons.map((icon) => (
          <div key={icon.name}>
            <ProIconSmall sheet={icon.sheet} variant={style} size={26} />
          </div>
        ))}
      </div>
      <div role="group" aria-label="Style of the icons" className="mt-5 flex flex-wrap gap-1.5">
        {styles.map((one) => (
          <button key={one.id} type="button" aria-pressed={one.id === style} onClick={() => setStyle(one.id)} className={cn("h-9 cursor-pointer rounded-full px-3.5 text-[14px] font-medium transition-colors focus-ring", one.id === style ? "bg-(--on) text-white" : "bg-(--on)/8 hover:bg-(--on)/15")}>
            {one.label}
          </button>
        ))}
      </div>
    </div>
  );
}
