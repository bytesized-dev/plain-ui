"use client";

import { useEffect, useRef } from "react";

import { BalloonIcon } from "@/components/icons/balloon";
import { BellIcon } from "@/components/icons/bell";
import { CalendarIcon } from "@/components/icons/calendar";
import { CameraIcon } from "@/components/icons/camera";
import { CatIcon } from "@/components/icons/cat";
import { CoffeeIcon } from "@/components/icons/coffee";
import { DiceIcon } from "@/components/icons/dice";
import { GiftIcon } from "@/components/icons/gift";
import { GuitarIcon } from "@/components/icons/guitar";
import { HeartIcon } from "@/components/icons/heart";
import type { IconHandle } from "@/components/icons/icon";
import { MailIcon } from "@/components/icons/mail";
import { PlaneIcon } from "@/components/icons/plane";
import { RocketIcon } from "@/components/icons/rocket";
import { SearchIcon } from "@/components/icons/search";
import { SettingsIcon } from "@/components/icons/settings";
import { SunglassesIcon } from "@/components/icons/sunglasses";
import { TrophyIcon } from "@/components/icons/trophy";
import { UmbrellaIcon } from "@/components/icons/umbrella";
import { UsersIcon } from "@/components/icons/users";
import { VinylIcon } from "@/components/icons/vinyl";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

import type { LibraryPage } from "./main-nav";
import { PartPicture, ProPicture } from "./pro-picture";

const ICONS = [
  RocketIcon, BellIcon, CoffeeIcon, CameraIcon, HeartIcon,
  SearchIcon, CatIcon, CalendarIcon, UmbrellaIcon, VinylIcon,
  GiftIcon, PlaneIcon, SettingsIcon, TrophyIcon, MailIcon,
  GuitarIcon, UsersIcon, BalloonIcon, DiceIcon, SunglassesIcon,
];
/* Each beat the next icon moves. Seven steps on is never beside the last one, and all 20 get a turn. */
const BEAT = 190;
const STEP = 7;

/* One frame for everything in the menu: tiles with one gap, corner and line, which fill the panel. */
const GRID = "grid h-full gap-2";
const TILE = "relative block min-h-0 min-w-0 overflow-hidden rounded-lg bg-surface after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-line";
const FILL = "h-full object-cover object-left-top";

const Shot = ({ picture, sizes = "160px", className }: { picture: Picture; sizes?: string; className?: string }) => (
  <span className={cn(TILE, className)}>
    <ProPicture pictures={{ dark: picture }} alt="" sizes={sizes} className={FILL} />
  </span>
);
const Part = ({ picture, className, imageClassName }: { picture: Picture; className?: string; imageClassName?: string }) => <PartPicture pictures={{ dark: picture }} alt="" sizes="320px" className={cn("min-h-0 min-w-0 rounded-lg", className)} imageClassName={cn("max-h-full", imageClassName)} />;

/** Real icons, which move one after the other for as long as the row is pointed at. */
function Icons({ on }: { on: boolean }) {
  const icons = useRef<(IconHandle | null)[]>([]);
  useEffect(() => {
    if (!on) return;
    let at = 0;
    const next = () => {
      icons.current[at]?.play();
      at = (at + STEP) % ICONS.length;
    };
    next();
    const every = setInterval(next, BEAT);
    return () => clearInterval(every);
  }, [on]);
  return (
    <span className={cn(GRID, "grid-cols-5 grid-rows-4")}>
      {ICONS.map((Icon, n) => (
        <span key={n} className={cn(TILE, "grid place-items-center text-ink")}>
          <Icon
            ref={(icon: IconHandle | null) => {
              icons.current[n] = icon;
            }}
            play="none"
            variant="accent"
            className="size-6"
          />
        </span>
      ))}
    </span>
  );
}

/** What shows beside the list in the Library menu, by the address of the page. main-nav.tsx loads it with the first hover. */
export function LibraryPreview({ of, pictures = [], skills = [], on }: Pick<LibraryPage, "pictures" | "skills"> & { of: string; /** It is the one that shows. */ on: boolean }) {
  if (of === "/icons") return <Icons on={on} />;
  if (of === "/products")
    return (
      <span className={cn(GRID, "grid-cols-3 grid-rows-[minmax(0,1fr)_60px]")}>
        {pictures.map((picture, n) => (
          <Shot key={picture.src} picture={picture} sizes={n ? "96px" : "304px"} className={cn(!n && "col-span-3")} />
        ))}
      </span>
    );
  if (of === "/skills")
    return (
      <span className={cn(GRID, "grid-cols-2 grid-rows-2")}>
        {skills.slice(0, 4).map(({ id, title }) => (
          <span key={id} className={cn(TILE, "flex flex-col")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
            <img src={`/skill-pictures/${id}-small.avif`} alt="" width={480} height={300} decoding="async" className="min-h-0 w-full flex-1 object-cover object-top" />
            <span className="border-t border-line px-2.5 py-1.5 text-[12.5px] leading-5 font-medium text-ink">{title}</span>
          </span>
        ))}
      </span>
    );
  const parts = of === "/blocks" || of === "/components";
  return (
    <span className={cn(GRID, "auto-rows-fr grid-cols-2")}>
      {pictures.map((picture, n) => (parts ? <Part key={picture.src} picture={picture} className={cn(of === "/blocks" && !n && "col-span-2")} imageClassName={of === "/components" ? "scale-95" : undefined} /> : <Shot key={picture.src} picture={picture} />))}
    </span>
  );
}
