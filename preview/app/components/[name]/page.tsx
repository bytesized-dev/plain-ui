import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Demo } from "@/docs/demos";
import { Example } from "@/docs/example";
import { findComponent } from "@/lib/catalog";
import { componentDetails } from "@/lib/details";

import { Page } from "../../../parts/page";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findComponent((await params).name)?.title };
}

function Box({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-medium">{title}</h2>
      {text && <p className="mt-1 max-w-prose text-ink-2">{text}</p>}
      <div className="mt-3 grid min-h-60 grid-cols-[minmax(0,1fr)] place-items-center rounded-(--card-radius) border border-line bg-page p-6 max-sm:p-4">{children}</div>
    </section>
  );
}

export default async function ComponentPage({ params }: Props) {
  const { name } = await params;
  const component = findComponent(name);
  if (!component) notFound();
  return (
    <Page title={component.title} text={component.description}>
      <Box title="Demo">
        <Demo name={name} />
      </Box>
      {componentDetails(name)?.examples.map(({ id, title, text }) => (
        <Box key={id} title={title} text={text}>
          <Example component={name} id={id} />
        </Box>
      ))}
    </Page>
  );
}
