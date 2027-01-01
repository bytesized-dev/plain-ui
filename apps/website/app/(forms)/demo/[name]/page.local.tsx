import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Demo } from "@/components/docs/demos";
import { Example } from "@/components/docs/example";
import { DensitySeg, ModeHotkey, ModeSeg } from "@/components/site/look";
import { COMPONENTS, findComponent } from "@/lib/catalog";
import { componentDetails } from "@/lib/details";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return COMPONENTS.map(({ name }) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findComponent((await params).name)?.title, robots: { index: false } };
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

/*
 * The live demo and examples of one component with nothing around them, in light and in dark. It is where
 * someone who changes a component tries it, and where the kit's browser tests open it. The page people read
 * is /components/<name>.
 */
export default function ComponentDemoPage({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { name } = await params;
  const component = findComponent(name);
  if (!component) notFound();
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <ModeHotkey />
      <div className="mb-8 flex flex-wrap justify-end gap-3">
        <ModeSeg />
        <DensitySeg />
      </div>
      <h1 className="text-2xl font-medium">{component.title}</h1>
      <p className="mt-2 max-w-prose text-ink-2">{component.description}</p>
      <Box title="Demo">
        <Demo name={name} />
      </Box>
      {componentDetails(name)?.examples.map(({ id, title, text }) => (
        <Box key={id} title={title} text={text}>
          <Example component={name} id={id} />
        </Box>
      ))}
    </main>
  );
}
