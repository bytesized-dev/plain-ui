import { CameraIcon } from "@/components/icons/camera";
import { CatIcon } from "@/components/icons/cat";
import { RocketIcon } from "@/components/icons/rocket";
import { ProIconSmall } from "@/components/docs/pro-icon";
import { CARD_TITLE } from "@/components/site/landing/look";
import { ProductIcon } from "@/components/site/product-icon";
import { ALL_ICONS, PRO_ICONS } from "@/lib/all-icons";
import { COUNT } from "@/lib/catalog";
import { ICONS } from "@/lib/icons";
import { FREE_APPS, FREE_APP_COUNT, PRO_COUNT, PRO_PRODUCTS, picturesOf, type Picture } from "@/lib/pro";
import { SCREEN_COUNT } from "@/lib/screens";
import { shotOf } from "@/lib/shots";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { cn } from "@/lib/utils";

const FREE_SCREENS = SCREEN_COUNT + FREE_APP_COUNT.screens;
const FREE_PARTS = COUNT + FREE_APP_COUNT.blocks + FREE_APP_COUNT.components;

/* What each card shows. The free ones are really free, and stay when Pro is off. */
const PHONES: { free?: boolean; picture: Picture }[] = [
  { picture: picturesOf("confetti-booking-screen").phone! },
  { free: true, picture: shotOf("lime-onboarding-screen").phone },
  { picture: picturesOf("iris-invest-screen").phone! },
  { picture: picturesOf("cover-booking-screen").phone! },
  { picture: picturesOf("vibe-images-screen").phone! },
];
const PARTS: { free?: boolean; name: string }[][] = [
  [{ name: "coffer-cards" }, { name: "gantry-alert-chart" }],
  [{ name: "parley-card", free: true }, { name: "alcove-colour-picker" }],
  [{ name: "trellis-gift-art" }, { name: "parley-form-payment", free: true }],
  [{ name: "vane-speed-card" }, { name: "tender-balance" }, { name: "loft-sources" }],
];
const FREE_ICONS: ((props: { play: "none"; className: string }) => React.ReactNode)[] = [RocketIcon, CameraIcon, CatIcon];
/* About as many of the tiles are free as of all icons. */
const TILES = 18;
const FREE_AT = [2, 7, 15];
const PRO_TILES = Array.from({ length: TILES - FREE_AT.length }, (_, n) => PRO_ICONS[Math.floor(((n + 0.3) * PRO_ICONS.length) / (TILES - FREE_AT.length))]);

function Shot({ picture }: { picture: Picture }) {
  // eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size
  return <img src={picture.srcSet?.split(" ")[0] ?? picture.src} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />;
}

function Card({ tone, what, free, inApp, pro, wide, children }: { tone: number; what: [one: string, many: string]; free: number; /** How many of the free ones are in the forms app. */ inApp?: number; pro: number; wide?: boolean; children: React.ReactNode }) {
  const count = (sum: number) => `${sum.toLocaleString("en-US")} ${what[sum === 1 ? 0 : 1]}`;
  return (
    <li data-tone={tone} className={cn("ld-way relative isolate h-[340px] overflow-hidden rounded-[20px] p-6 sm:p-7", wide ? "lg:col-span-7" : "lg:col-span-5")}>
      <h3 className={CARD_TITLE}>
        <span className="sl-with">{count(pro)}</span>
        <span className="sl-without">{count(free)}</span>
      </h3>
      <p className="mt-1.5 text-[14px] leading-5 font-medium opacity-75">
        <span className="sl-with">
          {free.toLocaleString("en-US")} {free === 1 ? "is" : "are"} free{inApp && `, ${inApp} of them in the forms app`}
        </span>
        <span className="sl-without">{pro.toLocaleString("en-US")} with Pro</span>
      </p>
      <div aria-hidden>{children}</div>
    </li>
  );
}

/** What is free and what Pro makes of it. A switch takes the things of Pro away and brings them back. It needs no script: sales.css reads which one is on. */
export function Compare() {
  let nextPro = 0;
  return (
    <div className="sl-compare">
      <fieldset className="sl-switch">
        <legend className="sr-only">Show what comes with</legend>
        <label>
          <input type="radio" name="comes-with" value="free" />
          Free
        </label>
        <label>
          <input type="radio" name="comes-with" value="pro" defaultChecked />
          Plain Pro
        </label>
      </fieldset>
      <ul role="list" className="grid gap-3.5 lg:grid-cols-12 lg:gap-4">
        <Card tone={0} what={["screen", "screens"]} free={FREE_SCREENS} inApp={FREE_APP_COUNT.screens} pro={FREE_SCREENS + PRO_COUNT.screens} wide>
          <div className="sl-row">
            {PHONES.map(({ free, picture }) => (
              <span key={picture.src} data-pro={!free || undefined}>
                <Shot picture={picture} />
              </span>
            ))}
          </div>
        </Card>
        <Card tone={3} what={["whole app", "whole apps"]} free={FREE_APPS.length} pro={PRO_PRODUCTS.length}>
          <div className="sl-logos">
            {PRODUCT_CARDS.map(({ slug, pro }) => (
              <span key={slug} data-pro={pro || undefined}>
                <ProductIcon slug={slug} />
              </span>
            ))}
          </div>
        </Card>
        <Card tone={2} what={["animated icon", "animated icons"]} free={ICONS.length} pro={ALL_ICONS.length}>
          <div className="sl-tiles absolute inset-x-6 bottom-6 sm:inset-x-7 sm:bottom-7">
            {Array.from({ length: TILES }, (_, n) => {
              const at = FREE_AT.indexOf(n);
              const Free = FREE_ICONS[at];
              const pro = at < 0 ? PRO_TILES[nextPro++] : undefined;
              return (
                <div key={n} data-pro={pro ? true : undefined}>
                  {pro ? <ProIconSmall sheet={pro.sheet} variant="outline" size={26} /> : <Free play="none" className="size-[26px]" />}
                </div>
              );
            })}
          </div>
        </Card>
        <Card tone={4} what={["block and component", "blocks and components"]} free={FREE_PARTS} inApp={FREE_APP_COUNT.blocks + FREE_APP_COUNT.components} pro={FREE_PARTS + PRO_COUNT.blocks + PRO_COUNT.components} wide>
          <div className="sl-parts">
            {PARTS.map((column, n) => (
              <div key={n}>
                {column.map(({ name, free }) => (
                  <span key={name} data-pro={!free || undefined}>
                    <Shot picture={picturesOf(name).light!} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Card>
      </ul>
    </div>
  );
}
