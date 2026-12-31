import { SlopCompare } from "@/components/site/skill-art";
import { SKILLS } from "@/lib/skills";
import { PAID_PRODUCTS, PRO_COUNT, PRO_SCREENS, picturesOf, type Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { TITLE } from "./look";
import { Stack } from "./stack";

const part = (name: string) => picturesOf(name).light!;

function Shot({ picture, sizes }: { picture: Picture; sizes: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
  return <img src={picture.src} srcSet={picture.srcSet} sizes={sizes} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />;
}

/* What Pro has, a card and a colour each. The numbers are the ones of the pricing page. */
const CARDS = [
  { id: "apps", tone: 0, title: "Start from a finished app", text: `${PAID_PRODUCTS.length} whole apps, with every page from sign in to billing.`, columns: [["trellis-auth-screen", "trellis-venue-screen", "trellis-page-editor-screen"], ["trellis-explore-screen", "trellis-calendar-screen", "trellis-home-screen"], ["trellis-shop-screen", "trellis-performance-screen", "trellis-services-screen"]].map((column) => column.map(part)), sizes: "250px" },
  { id: "screens", tone: 1, title: "The hard screens, done", text: `${PRO_SCREENS.length} more screens for money, booking, checkout and teams.`, columns: ["tide-trading-screen", "brick-checkout-screen", "indigo-booking-screen", "cobalt-stocks-screen"].map((name) => [picturesOf(name).phone!]), sizes: "180px" },
  { id: "parts", tone: 2, title: "Parts that already work", text: `${PRO_COUNT.blocks.toLocaleString("en-US")} blocks and ${PRO_COUNT.components} components to drop into your app.`, columns: [["credit-tank", "price-curve"], ["split-payment", "seat-picker"], ["spend-ceiling", "revenue-line"]].map((column) => column.map(part)), sizes: "220px" },
  { id: "skills", tone: 4, title: "Your agent, with taste", text: `${["No", "One", "Two", "Three", "Four"][SKILLS.length]} skills that stop it from making generic pages.` },
];

/** What Plain Pro has, on cards that pile up. */
export function ProCards() {
  return (
    <Stack>
      {CARDS.map((card, n) => (
        <li key={card.id} className="ld-stacked" data-tone={card.tone} style={{ "--n": n } as React.CSSProperties}>
          <div className="ld-sheet">
            <div className="relative z-10 flex flex-col lg:w-[37%] lg:justify-end">
              <h3 className={cn(TITLE, "max-w-[9.5em] font-semibold")}>{card.title}</h3>
              <p className="mt-2.5 max-w-[300px] text-[15px] leading-6 font-medium opacity-80">{card.text}</p>
            </div>
            {card.columns ? (
              <div aria-hidden className="ld-pro-art" data-art={card.id}>
                {card.columns.map((column, at) => (
                  <div key={at}>
                    {column.map((picture) => (
                      <Shot key={picture.src} picture={picture} sizes={card.sizes} />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="ld-pro-art" data-art={card.id}>
                <SlopCompare />
              </div>
            )}
          </div>
        </li>
      ))}
    </Stack>
  );
}
