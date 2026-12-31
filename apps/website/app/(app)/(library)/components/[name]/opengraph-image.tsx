import { notFound } from "next/navigation";

import { COMPONENTS, findComponent } from "@/lib/catalog";
import { OG_SIZE, ogImage } from "@/lib/og";
import { findProComponent, PRO_COMPONENTS } from "@/lib/pro";

export const alt = "The name of the component and what it does";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return [...COMPONENTS, ...PRO_COMPONENTS].map(({ name }) => ({ name }));
}

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const pro = findProComponent(name);
  if (pro) return ogImage({ kind: "Pro component", title: pro.title, text: pro.summary ?? pro.description, foot: "Comes with Plain Pro" });
  const item = findComponent(name);
  if (!item) notFound();
  return ogImage({ kind: "Component", title: item.title, text: item.summary ?? item.description, foot: `npx shadcn@latest add @plain-ui/${item.name}` });
}
