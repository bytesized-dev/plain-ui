import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { CARD_TITLE } from "@/components/site/landing/look";
import { PRO_ICONS } from "@/lib/all-icons";
import { PRO_GRADIENTS, PRO_SURFACES, proGradientPicture } from "@/lib/gradients";
import { ICON_STYLES } from "@/lib/icons";
import { PRO_COUNT, picturesOf } from "@/lib/pro";
import { SKILLS, RESULTS } from "@/lib/skills";
import { cn } from "@/lib/utils";

import { GradientPick } from "./gradient-pick";
import { IconStyles } from "./icon-styles";

/* Blocks that say what they are without a word, in three columns. */
const BLOCKS = [
  ["coffer-cards", "gantry-alert-chart"],
  ["alcove-colour-picker", "tender-balance", "vane-speed-card"],
  ["trellis-gift-art", "loft-sources"],
].map((column) => column.map((name) => picturesOf(name).light!));

/* One gradient of each surface, so they look as unlike as they can. */
const GRADIENTS = PRO_SURFACES.slice(0, 5).map((surface) => PRO_GRADIENTS.filter((one) => one.surface === surface)[1]);
/* A few of every kind, spread over the whole list. */
const ICONS = Array.from({ length: 18 }, (_, n) => PRO_ICONS[Math.floor(((n + 0.5) * PRO_ICONS.length) / 18)]).map(({ name, sheet }) => ({ name, sheet }));

function Card({ title, href, tone, className, children }: { title: string; href: string; /** Its colour. The one with a gradient has none. */ tone?: number; className?: string; children: React.ReactNode }) {
  return (
    <li data-tone={tone} className={cn("light relative isolate flex min-h-[370px] flex-col overflow-hidden rounded-[20px] p-6 sm:p-7", tone === undefined ? "text-white" : "ld-way", className)}>
      <div className="flex items-start justify-between gap-4">
        <h3 className={CARD_TITLE}>{title}</h3>
        <Link href={href} aria-label={`${title}: see them`} data-icon-trigger className={cn("grid size-9 shrink-0 place-items-center rounded-full focus-ring", tone === undefined ? "bg-white text-(--on)" : "bg-(--on) text-white")}>
          <ArrowUpRightIcon className="size-4" />
        </Link>
      </div>
      {children}
    </li>
  );
}

/** The smaller things that come with Pro. Three of the cards can be used. */
export function Also() {
  return (
    <ul role="list" className="grid gap-3.5 lg:grid-cols-12 lg:gap-4">
      <Card title={`${PRO_COUNT.blocks} blocks and ${PRO_COUNT.components} components`} href="/blocks" tone={4} className="lg:col-span-7">
        <div aria-hidden className="sl-blocks">
          {BLOCKS.map((column, n) => (
            <div key={n}>
              {column.map((picture) => (
                /* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */
                <img key={picture.src} src={picture.src} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />
              ))}
            </div>
          ))}
        </div>
      </Card>
      <Card title={`${PRO_ICONS.length.toLocaleString("en-US")} animated icons`} href="/icons" tone={2} className="lg:col-span-5">
        <IconStyles icons={ICONS} styles={ICON_STYLES.slice(0, 5).map(({ id, label }) => ({ id, label }))} />
      </Card>
      <Card title={`${PRO_GRADIENTS.length} moving gradients`} href="/gradients" className="lg:col-span-5">
        <GradientPick picks={GRADIENTS.map(({ name, title }) => ({ name, title, small: proGradientPicture(name), large: proGradientPicture(name, true) }))} />
      </Card>
      <Card title={`${["No", "One", "Two", "Three", "Four"][SKILLS.length]} skills for your agent`} href="/skills" tone={1} className="lg:col-span-7">
        <ul role="list" className="mt-auto grid gap-2.5 pt-6 sm:grid-cols-2">
          {RESULTS.map((row) => (
            <li key={row.title} className="rounded-2xl bg-white/35 p-4">
              <h4 className="text-[15px] leading-5 font-semibold tracking-[-0.01em]">{row.title}</h4>
              <dl className="mt-4 flex justify-between gap-4 text-[13px]">
                {([["Without", row.without], ["With", row.with]] as const).map(([when, good]) => (
                  <div key={when}>
                    <dt className="font-medium opacity-75">{when}</dt>
                    <dd className="mt-1.5">
                      <span className="sr-only">
                        {good} of {row.of}
                      </span>
                      <span aria-hidden className="flex gap-1">
                        {Array.from({ length: row.of }, (_, at) => (
                          <i key={at} className={cn("size-2.5 rounded-full", at < good ? "bg-(--on)" : "border border-(--on)/40")} />
                        ))}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] opacity-75">Our own small test, with two Claude models.</p>
      </Card>
    </ul>
  );
}
