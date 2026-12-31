import type { Metadata } from "next";
import Link from "next/link";

import { DRAWINGS } from "@/docs/icon-drawings";
import { IconSounds } from "@/components/icons/icon-sounds";
import { ICONS, ICON_STYLES } from "@/lib/icons";

import { Page } from "../../parts/page";

export const metadata: Metadata = { title: "Icons" };

/** Every icon in one style, ?style=solid for example. With ?sound=on a press plays its sound, and ?icon= marks one. */
export default async function IconsPage({ searchParams }: { searchParams: Promise<{ style?: string; sound?: string; icon?: string }> }) {
  const { style, sound, icon } = await searchParams;
  const picked = ICON_STYLES.find((one) => one.id === style) ?? ICON_STYLES[0];
  return (
    <Page title="Icons" text={`${ICONS.length} icons in ${ICON_STYLES.length} styles. Point at one to see it move.`}>
      <nav aria-label="Style" className="mt-6 flex flex-wrap gap-4">
        {ICON_STYLES.map(({ id, label }) => (
          <Link key={id} href={`/icons?style=${id}${sound === "on" ? "&sound=on" : ""}`} aria-current={id === picked.id ? "page" : undefined} className="rounded-lg text-ink-2 focus-ring hover:text-ink aria-[current]:text-ink">
            {label}
          </Link>
        ))}
      </nav>
      {sound === "on" && <IconSounds on />}
      <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-y-5">
        {ICONS.map(({ name, title }) => {
          const Icon = DRAWINGS[name];
          return (
            <li key={name} id={`icon-${name}`} data-picked={name === icon || undefined} className="grid scroll-mt-6 rounded-lg data-picked:bg-fill justify-items-center gap-2 text-center text-ink-2 [&_svg]:size-5 [&_svg]:text-ink">
              <button type="button" aria-label={title} className="grid size-11 place-items-center rounded-lg focus-ring">
                <Icon variant={picked.id} />
              </button>
              <span className="w-full truncate px-1 text-[11px]">{title}</span>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
