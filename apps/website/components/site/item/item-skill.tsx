"use client";

import { SkillAsked, SkillCompare } from "@/components/site/skill-art";
import { SkillTest } from "@/components/site/skill-test";

/** The picture of a skill, or without a name what our test of all of them measured. In a file of its own, so the view of a screen does not bring them. */
export default function ItemSkill({ name, asked, className }: { name?: string; /** The request behind the picture, as text. */ asked?: boolean; className?: string }) {
  if (name && asked) return <SkillAsked id={name} />;
  return name ? <SkillCompare id={name} className="w-full rounded-card border border-line" /> : <SkillTest className={className} />;
}
