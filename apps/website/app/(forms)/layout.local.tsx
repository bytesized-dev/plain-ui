import { Suspense } from "react";

import "@/app/forms.css";

import { PartToasts } from "@/components/site/part-toasts";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function FormsLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      {/* It keeps the site's own dark out of the app (app/site.css). */}
      <div data-view className="contents">
        {/* The app reads its address in the browser, so its pages fill in after the first paint. */}
        <Suspense>{children}</Suspense>
      </div>
      <Suspense>
        <PartToasts />
      </Suspense>
    </TooltipProvider>
  );
}
