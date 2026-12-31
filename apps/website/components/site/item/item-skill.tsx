"use client";

import { SKILL_ART } from "@/components/site/skill-art";
import { SkillTest } from "@/components/site/skill-test";

/** The picture of a skill, or without a name what our test of all of them measured. In a file of its own, so the view of a screen does not bring them. */
export default function ItemSkill({ name, className }: { name?: string; className?: string }) {
  return name ? SKILL_ART[name] : <SkillTest className={className} />;
}
