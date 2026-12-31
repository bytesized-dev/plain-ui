"use client";

import { useState } from "react";

import { MoonIcon } from "@/components/icons/moon";
import { SunIcon } from "@/components/icons/sun";
import { Button } from "@/components/ui/button";
import { LIGHT_MODE } from "@/lib/light-mode";
import { getLook } from "@/lib/site-look";
import { cn } from "@/lib/utils";

import { useLook } from "./look";
import { BAR } from "./main-nav";

/** The sun or the moon in the header, for the mode that shows now. A press switches to the other one. Someone who is signed in has both in the menu of the account. */
export function ThemeButton({ className }: { className?: string }) {
  const { setMode } = useLook();
  /* The new one turns into place, but only after a press: not when the page opens. */
  const [pressed, setPressed] = useState(false);
  const icon = cn("transition-[rotate,scale,opacity] duration-(--motion-slow) ease-plain motion-reduce:transition-none", pressed && "starting:scale-50 starting:-rotate-90 starting:opacity-0");
  if (!LIGHT_MODE) return null;
  return (
    <div className={cn("relative member:hidden", className)}>
      <Button
        variant="ghost"
        size="icon"
        className={BAR}
        onClick={() => {
          setPressed(true);
          setMode(getLook().mode === "dark" ? "light" : "dark");
        }}
      >
        {/* Both are in the page, and the class on <html> picks one. So the right one is there from the first paint. */}
        <SunIcon play="none" className={cn("dark:hidden", icon)} />
        <MoonIcon play="none" className={cn("hidden dark:block", icon)} />
        <span className="sr-only dark:hidden">Switch to dark mode</span>
        <span className="sr-only hidden dark:block">Switch to light mode</span>
      </Button>
    </div>
  );
}
