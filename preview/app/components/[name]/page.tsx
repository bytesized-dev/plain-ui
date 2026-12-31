import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Demo } from "@/docs/demos";
import { Example } from "@/docs/example";
import { CATEGORIES, byCategory, findComponent } from "@/lib/catalog";
import { componentDetails } from "@/lib/details";

import { Page } from "../../../parts/page";

/* In the order of the first page, to walk through all of them. */
const ORDER = CATEGORIES.flatMap(({ id }) => byCategory(id));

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
  const at = ORDER.indexOf(component);
  const [before, after] = [ORDER[at - 1], ORDER[at + 1]];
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
      <nav aria-label="Components" className="mt-10 flex flex-wrap justify-between gap-4">
        {before && (
          <Link href={`/components/${before.name}`} className="rounded-lg text-ink-2 focus-ring hover:text-ink">
            Previous: {before.title}
          </Link>
        )}
        {after && (
          <Link href={`/components/${after.name}`} className="ms-auto rounded-lg text-ink-2 focus-ring hover:text-ink">
            Next: {after.title}
          </Link>
        )}
      </nav>
    </Page>
  );
}
