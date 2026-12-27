import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ScreenDemo } from "@/docs/screen-demos";
import { findScreen } from "@/lib/screens";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findScreen((await params).name)?.title };
}

/** One screen with nothing around it. ?mode=light opens it in light, and ?step= or ?view= somewhere else than at the start. */
export default async function ViewPage({ params }: Props) {
  const { name } = await params;
  if (!findScreen(name)) notFound();
  return <ScreenDemo name={name} />;
}
