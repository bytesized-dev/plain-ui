import { HAS_SALE } from "@/lib/sale";

/** One thing while the sale runs, and another once it is over. Both are in the page, and the styles show one (lib/sale.ts). */
export function BySale({ sale, normal }: { sale: React.ReactNode; normal?: React.ReactNode }) {
  if (!HAS_SALE) return normal;
  return (
    <>
      <span className="sale-over:hidden">{sale}</span>
      {normal !== undefined && <span className="not-sale-over:hidden">{normal}</span>}
    </>
  );
}
