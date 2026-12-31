import { Skeleton } from "@/components/ui/skeleton";

/** What shows while the page of one thing loads. */
export function PageLoading() {
  return (
    <div aria-busy className="mx-auto w-full max-w-[1376px] px-5 pt-10 pb-20 sm:px-8 lg:pt-12 xl:px-12">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="mt-4 h-5 w-full max-w-[480px]" />
      <Skeleton className="mt-9 h-[640px] rounded-(--card-radius)" />
    </div>
  );
}
