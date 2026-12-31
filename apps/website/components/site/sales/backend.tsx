import { CreditCardIcon } from "@/components/icons/credit-card";
import { DatabaseIcon } from "@/components/icons/database";
import { KeyIcon } from "@/components/icons/key";
import { MailIcon } from "@/components/icons/mail";
import { TITLE } from "@/components/site/landing/look";
import { picturesOf } from "@/lib/pro";
import { cn } from "@/lib/utils";

/* Four pages of the booking app, and what someone puts behind each. */
const PLACES = [
  { name: "Sign in", icon: <KeyIcon play="none" />, screen: "trellis-auth-screen" },
  { name: "Database", icon: <DatabaseIcon play="none" />, screen: "trellis-calendar-screen" },
  { name: "Payments", icon: <CreditCardIcon play="none" />, screen: "trellis-checkout-screen" },
  { name: "Emails", icon: <MailIcon play="none" />, screen: "trellis-receipt-screen" },
];

/** What Pro leaves to the one who buys it: four real screens, each with the service that goes behind it. */
export function Backend() {
  return (
    <div data-tone={5} className="ld-way sl-backend">
      <div>
        <h2 className={cn(TITLE, "font-semibold")}>You bring the backend</h2>
        <p className="mt-2 max-w-[17em] text-[15px] leading-6 font-medium opacity-75">Every screen is finished. You connect these four.</p>
      </div>
      <ul role="list">
        {PLACES.map(({ name, icon, screen }) => {
          const { src, width, height } = picturesOf(screen).phone!;
          return (
            <li key={name}>
              <p>
                {icon}
                {name}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
              <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
