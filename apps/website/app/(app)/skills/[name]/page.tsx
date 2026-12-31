import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLoading } from "@/components/docs/page-loading";
import { ItemPage } from "@/components/site/item/item-page";
import { SKILLS } from "@/lib/skills";

type Props = { params: Promise<{ name: string }> };

const find = async ({ params }: Props) => {
  const { name } = await params;
  return SKILLS.find(({ id }) => id === name);
};

export function generateStaticParams() {
  return SKILLS.map(({ id }) => ({ name: id }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const skill = await find(props);
  return skill ? { title: `${skill.title} skill for your agent`, description: `${skill.text} ${skill.when}` } : {};
}

export default function SkillPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content(props: Props) {
  const skill = await find(props);
  if (!skill) notFound();
  return <ItemPage kind="skill" item={{ name: skill.id, title: skill.title, pro: true }} />;
}
