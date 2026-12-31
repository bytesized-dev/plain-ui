/**
 * The panel set into a window with a sidebar, as in the docs and the icons. It sits to the right of `--rail`,
 * which whoever uses it sets. The window itself scrolls, so links to a heading and Back work as everywhere. The
 * panel is a frame drawn over the page: its shadow covers everything outside it. Its line is over the bar too,
 * and only the sidebar lies on top.
 */
export function PanelFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div data-panel-frame aria-hidden="true" className="pointer-events-none fixed top-2 right-2 bottom-2 left-(--rail) z-41 hidden rounded-2xl border border-line shadow-[0_0_0_100vmax_var(--canvas)] transition-[left] duration-(--motion-slow) ease-(--motion-out) motion-reduce:transition-none lg:block print:hidden" />
      <div data-panel-body className="transition-[padding] duration-(--motion-slow) ease-(--motion-out) motion-reduce:transition-none lg:py-2 lg:pr-2 lg:pl-(--rail) print:p-0">{children}</div>
    </>
  );
}
