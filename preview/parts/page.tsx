import Link from "next/link";

import { Look } from "./look";

/** The frame of every page here but the screens, which have the whole window. */
export function Page({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="rounded-lg text-ink-2 focus-ring hover:text-ink">
          Plain UI preview
        </Link>
        <Look />
      </header>
      <main className="mt-10">
        <h1 className="text-2xl font-medium">{title}</h1>
        <p className="mt-2 max-w-prose text-ink-2">{text}</p>
        {children}
      </main>
    </div>
  );
}

export function Links({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <section className="mt-10">
      <h2 className="font-medium">{title}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="rounded-lg text-ink-2 focus-ring hover:text-ink">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
