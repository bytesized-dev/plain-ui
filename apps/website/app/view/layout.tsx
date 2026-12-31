import "@/app/globals.css";

import { KitProviders } from "@/components/site/kit-providers";

export default function ViewLayout({ children }: { children: React.ReactNode }) {
  return (
    <KitProviders>
      {/* It keeps the site's own dark out of the screens (app/site.css). */}
      <div data-view className="contents">
        {children}
      </div>
    </KitProviders>
  );
}
