import { A } from "@/components/docs/page";
import { ProInstall } from "@/components/site/pro-install";
import { BySale } from "@/components/site/sale";
import { ON_SALE, PRICE, SALE } from "@/lib/pricing";

/** What a page says in the place where a free one has its install command. Someone who has Pro gets the command for `names`. */
export function HowToGet({ names }: { names?: string[] }) {
  return (
    <>
      <p className="pro:hidden">
        Part of <A href="/pro">Plain Pro</A>, <A href="/pricing"><BySale sale={`$${SALE.price} once until ${SALE.day},`} normal={`$${PRICE.full} once`} /> or ${PRICE.yearly} a year</A>.{!ON_SALE && " Not on sale yet."}
      </p>
      {names && <ProInstall names={names} />}
    </>
  );
}
