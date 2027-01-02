"use client";

/*
 * The app shell of every page but the landing page: the sidebar, and the panel set beside it with its bar at
 * the top. It has no footer, so a short page and a long one end alike. The legal pages are in the sidebar.
 */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ACCOUNTS_ON } from "@/lib/accounts";
import type { AppNav } from "@/lib/app-nav";
import { addRecent } from "@/lib/recent";
import { CONTENT_ID } from "@/lib/site";
import { cn } from "@/lib/utils";

import { NavAccount } from "./account/nav-account";
import { AppMenu, MARK } from "./app-menu";
import { AppSidebar, under } from "./app-sidebar";
import { Logo } from "./logo";
import { PanelFrame } from "./panel-frame";
import { whenQuiet } from "./quiet";
import { Search } from "./search";
import { SidebarToggle } from "./sidebar-toggle";
import { ThemeButton } from "./theme-button";
import { useHome } from "./use-home";

function Bar({ nav, github }: { nav: AppNav; github: React.ReactNode }) {
  const path = usePathname();
  const home = useHome();
  /* The icons remember what was picked, which is more than the page. */
  const own = under(path, "/icons");
  useEffect(() => {
    if (!own) addRecent(path);
  }, [path, own]);
  /* The guides have a search of their own, and nothing to start. */
  const docs = under(path, "/docs") || under(path, "/design-system");
  return (
    <header data-site-bar data-silent className="sticky top-0 z-40 bg-page/90 backdrop-blur-md lg:top-2 print:static">
      <div className="flex h-14 items-center gap-x-2 px-4 [--control:36px] sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-3 lg:px-3">
        <div className="shrink-0 lg:min-w-0">
          <Logo mark={MARK} href={home} className="lg:hidden" />
          <SidebarToggle />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:justify-end lg:w-auto lg:justify-center print:hidden">
          <Search scope={docs ? "docs" : "all"} field="full" />
        </div>
        <div className="ms-auto flex items-center gap-1.5 lg:ms-0 lg:justify-self-end lg:gap-2 print:hidden">
          <ThemeButton className={cn(ACCOUNTS_ON && "max-[359px]:hidden")} />
          {github}
          <NavAccount className="max-sm:hidden">
            {docs ? null : (
              <Button asChild className="max-sm:hidden">
                <Link href="/docs/installation">Get started</Link>
              </Button>
            )}
          </NavAccount>
          <AppMenu nav={nav} />
        </div>
      </div>
    </header>
  );
}

/** `github` is the way to the code, from github-link.tsx. */
export function AppShell({ nav, github, children }: { nav: AppNav; github: React.ReactNode; children: React.ReactNode }) {
  const [motion, setMotion] = useState<React.ReactNode>();
  /* How a product opens. It comes after the page, so no page waits for it. */
  useEffect(() => whenQuiet(() => void import("./product-motion").then((m) => setMotion(<m.ProductMotion />), () => {})), []);
  return (
      <div data-shell className="relative min-h-dvh bg-canvas text-ink [--bar-under:3.5rem] lg:[--bar-under:4rem]">
        <Suspense fallback={<div className="fixed inset-y-0 left-0 hidden w-(--rail) bg-canvas lg:block" />}>
          <AppSidebar nav={nav} />
        </Suspense>
        <PanelFrame>
          <div className="flex min-h-[calc(100dvh-1rem)] flex-col bg-page print:min-h-0">
            <Suspense fallback={<div className="h-16" />}>
              <Bar nav={nav} github={github} />
            </Suspense>
            <main id={CONTENT_ID} className="flex flex-1 flex-col outline-none">
              {children}
            </main>
          </div>
        </PanelFrame>
        {motion}
      </div>
  );
}
