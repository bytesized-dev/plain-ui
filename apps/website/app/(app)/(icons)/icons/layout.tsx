import type { Metadata } from "next";

import { ICONS_ORIGIN } from "@/lib/addresses";
import { SITE_URL } from "@/lib/site";

/* Their canonical and shared addresses are those of the icons, which can have one of their own. The two are
   said again, because what the root layout says of them is read against the site's address. */
export const metadata: Metadata = {
  metadataBase: new URL(ICONS_ORIGIN),
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: "Plain UI", locale: "en", url: "./", images: `${SITE_URL}/opengraph-image` },
};

export default function IconsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
