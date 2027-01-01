import type { Metadata } from "next";

import { GALLERY, GUTTER } from "@/components/site/frame";
import { ItemCards } from "@/components/site/item/item-cards";
import { LibraryCardItem } from "@/components/site/library-card";
import { CollectionPage } from "@/components/site/page-top";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Landing pages",
  description: "A finished website for every Plain UI product: home, features, prices and more, with the real app in it and every button leading somewhere.",
};

export default function LandingPagesPage() {
  return (
    <CollectionPage title="Landing pages" text={`${LANDING_PAGES.length} websites with many pages, one for each product.`}>
      <section aria-label="Every landing page" className={cn(GUTTER, "@container")}>
        <ItemCards kind="part" items={LANDING_PAGES.map(({ href, name, pro }) => ({ name: href.replace("/products/", ""), title: `${name} website`, pro, of: "flow" as const }))}>
          <ul role="list" className={GALLERY}>
            {LANDING_PAGES.map(({ href, name, pro, logo, pictures }, n) => (
              <LibraryCardItem key={href} card={{ kind: "flow", title: name, href, pro, pictures }} eager={n < 3} logo={logo} />
            ))}
          </ul>
        </ItemCards>
      </section>
    </CollectionPage>
  );
}
