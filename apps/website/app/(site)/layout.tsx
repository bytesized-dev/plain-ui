import "../landing.css";

import { GitHubLink } from "@/components/site/github-link";
import { LandingFooter } from "@/components/site/landing/landing-footer";
import { KitProviders } from "@/components/site/kit-providers";
import { libraryPages } from "@/components/site/library-pages";
import { ModeHotkey } from "@/components/site/look";
import { Nav } from "@/components/site/nav";
import { OfferBanner } from "@/components/site/offer-banner";
import { SkipLink } from "@/components/site/skip-link";
import { Tips } from "@/components/site/tips";
import { CONTENT_ID } from "@/lib/site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <KitProviders>
      <SkipLink />
      <ModeHotkey />
      <OfferBanner />
      {/* Pages are as wide as the window, and one that needs a column sets it itself. The clip keeps rows that run past the sides from adding a sideways scroll. */}
      <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-page text-ink">
        <Nav library={libraryPages()} github={<GitHubLink className="size-8 max-sm:hidden" mark="size-5" />} />
        <main id={CONTENT_ID} className="flex flex-1 flex-col outline-none">{children}</main>
        {/* Someone signed in leaves the home page for the library, so it has none. On the Pro and Pricing pages everyone has it (sales.css). */}
        <div data-footer="site" className="member-away:hidden">
          <LandingFooter />
        </div>
      </div>
      <Tips />
    </KitProviders>
  );
}
