import { AppShell } from "@/components/site/app-shell";
import { GitHubLink } from "@/components/site/github-link";
import { KitProviders } from "@/components/site/kit-providers";
import { ModeHotkey } from "@/components/site/look";
import { OfferEarly } from "@/components/site/offer-banner";
import { SkipLink } from "@/components/site/skip-link";
import { Tips } from "@/components/site/tips";
import { appNav } from "@/lib/app-nav";

/** One shell for every page but the landing page, so the sidebar stays as it is from page to page. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <KitProviders>
      <SkipLink />
      <ModeHotkey />
      <OfferEarly />
      <AppShell nav={appNav()} github={<GitHubLink className="-me-0.5 max-sm:hidden lg:-me-1" mark="size-5" />}>
        {children}
      </AppShell>
      <Tips />
    </KitProviders>
  );
}
