import type { QA } from "@/components/site/faq";

/** Questions in two columns of quiet cards. The browser opens and closes them, so they need no script. The plus is in landing.css. */
export function Questions({ items }: { items: QA[] }) {
  const half = Math.ceil(items.length / 2);
  return (
    <div className="grid items-start gap-3 text-left lg:grid-cols-2 lg:gap-4">
      {[items.slice(0, half), items.slice(half)].map((column, n) => (
        <div key={n} className="grid gap-3 lg:gap-4">
          {column.map(({ q, a }) => (
            <details key={q} className="ld-ask-more group rounded-2xl bg-ink/5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-[18px] text-[16px] leading-6 font-medium tracking-[-0.01em] focus-ring [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="ld-plus">
                  <i />
                  <i />
                </span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-[1.6] text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      ))}
    </div>
  );
}
