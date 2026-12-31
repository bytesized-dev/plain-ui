import type { Metadata } from "next";
import Link from "next/link";

import { GUTTER } from "@/components/site/frame";
import { ItemCards } from "@/components/site/item/item-cards";
import { CollectionPage } from "@/components/site/page-top";
import { ProBadge } from "@/components/site/pro-badge";
import { SkillTest } from "@/components/site/skill-test";
import { SkillCompare } from "@/components/site/skill-art";
import { SKILLS, SKILLS_IN_WORDS } from "@/lib/skills";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Skills",
  description: `${SKILLS.length} skills for your coding agent, part of Plain Pro: ${SKILLS.map(({ title }) => title.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase())).join(", ")}.`,
};

export default function SkillsPage() {
  return (
    <CollectionPage title="Skills" text={`${SKILLS_IN_WORDS} skills that teach your agent good design. They come with Pro.`}>
      <div className={cn(GUTTER, "@container")}>
        <ItemCards kind="skill" items={SKILLS.map(({ id, title }) => ({ name: id, title, pro: true }))}>
          <ul className="grid gap-x-5 gap-y-9 @2xl:grid-cols-2">
            {SKILLS.map(({ id, title, text }, n) => (
              <li key={id} id={id} data-item={id} className="relative min-w-0 scroll-mt-20">
                <div data-item-box className="overflow-hidden rounded-xl bg-canvas p-4 sm:rounded-card sm:p-7 dark:bg-surface">
                  {/* The slider works here too, so it is over the link. */}
                  <div className="relative z-1 grid w-full place-items-center">
                    <div data-item-thing className="grid w-full grid-cols-1 place-items-center">
                      <SkillCompare id={id} lazy={n > 1} className="w-full rounded-card border border-line" />
                    </div>
                  </div>
                </div>
                <h2 className="mt-3 flex text-[14px] font-medium">
                  <Link data-item-link href={`/skills/${id}`} prefetch={false} className="flex items-center gap-2 outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:focus-outline">
                    {title} <ProBadge small />
                  </Link>
                </h2>
                <p className="mt-0.5 text-[13px] text-ink-2">{text}</p>
              </li>
            ))}
          </ul>
        </ItemCards>
        <SkillTest className="mt-24 sm:mt-32" />
      </div>
    </CollectionPage>
  );
}
