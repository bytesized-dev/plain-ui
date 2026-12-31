import { COLUMN } from "@/components/site/frame";
import { cn } from "@/lib/utils";

/** The list of emails: the page to join it (only until Pro is on sale) and the page to leave it (always). */
export default function NotifyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(COLUMN, "flex flex-1 flex-col")}>
      <div className="mx-auto w-full max-w-[420px] px-5 pt-16 pb-24 sm:pt-24">{children}</div>
    </div>
  );
}
