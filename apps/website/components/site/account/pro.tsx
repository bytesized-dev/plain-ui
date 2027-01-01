"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { CircleAlertIcon } from "@/components/icons/circle-alert";
import { ClockIcon } from "@/components/icons/clock";
import { InfoIcon } from "@/components/icons/info";
import { LEGAL_LINK } from "@/components/site/legal-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { installOf } from "@/lib/accounts";
import { cn } from "@/lib/utils";

import { call, dateOf, moneyOf, type Answer, type Purchase } from "./api";
import { Box, BoxTitle, TextButton } from "./box";
import { BuyForm } from "./buy";
import { KeyRow } from "./key";
import { ConnectWindow, ReplaceWindow } from "./windows";

export type Product = { name: string; title: string };

async function openBilling() {
  const answer = await call<{ url: string }>("account/billing", "POST");
  if (answer.ok) window.location.assign(answer.data.url);
  else toast.error(answer.error, { id: "billing" });
}

type View = "license" | "billing";

/** The key and how to install with it, or the plan and what was paid. What is wrong with the plan shows on both. */
export function ProTab({ view, products }: { view: View; products: Product[] }) {
  const [answer, setAnswer] = useState<Answer<{ purchase: Purchase | null }> | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let over = false;
    void call<{ purchase: Purchase | null }>("account/pro").then((one) => !over && setAnswer(one));
    return () => {
      over = true;
    };
  }, [round]);

  if (!answer)
    return (
      <div role="status" aria-label="Loading your plan" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-44 rounded-card" />
        <Skeleton className="h-44 rounded-card" />
      </div>
    );
  if (!answer.ok || !answer.data.purchase)
    return (
      <Alert variant="danger">
        <CircleAlertIcon />
        <AlertTitle>We can&apos;t load your plan now</AlertTitle>
        <AlertDescription>{answer.ok ? "Try again in a minute." : answer.error} Your key keeps working.</AlertDescription>
        <div className="col-start-2 mt-2.5">
          <Button
            onClick={() => {
              setAnswer(null);
              setRound(round + 1);
            }}
          >
            Try again
          </Button>
        </div>
      </Alert>
    );
  const { purchase } = answer.data;
  return <Plan view={view} purchase={purchase} products={products} onKey={(key) => setAnswer({ ...answer, data: { purchase: { ...purchase, key } } })} />;
}

const WHEN = { on: "Renews", off: "Ends", failed: "Payment due", ended: "Ended" };

function Plan({ view, purchase, products, onKey }: { view: View; purchase: Purchase; products: Product[]; onKey: (key: string) => void }) {
  const [item, setItem] = useState(products[0].name);
  const [open, setOpen] = useState<"connect" | "replace" | null>(null);
  const [replaced, setReplaced] = useState(false);
  const { key, plan, renewal, yearly, receipts } = purchase;
  const state = renewal?.state;
  const until = renewal && dateOf(renewal.until);
  const ended = !purchase.pro;
  const paid = receipts[0];
  /* The license ends with the money, so here the code is not theirs to keep. */
  const back = ended && !!paid?.refunded;
  /* The card is tried again for weeks, and the key can be off before that is over. A new plan beside this one would be paid twice. */
  const due = state === "failed";
  /* Paying once ends the yearly plan. Until that is done it has its own line, and the button to manage it. */
  const old = plan === "once" && yearly && yearly.state !== "ended" ? yearly : undefined;

  const facts: [string, string][] = [];
  if (paid) facts.push(["Price", `${moneyOf(paid.amount, paid.currency)}${plan === "yearly" ? " a year" : " once"}`]);
  if (plan === "once") facts.push(old ? ["Yearly plan", `${WHEN[old.state]} ${dateOf(old.until)}`] : ["Renews", "Never"], ["Updates", ended ? "Stopped" : "Every future one"]);
  if (back && !state) facts.push(["Updates", "Stopped"]);
  if (state && until) facts.push([WHEN[state], until], ["Updates", { on: "While it runs", off: "Until it ends", failed: ended ? "Stopped until it is paid" : "While we try your card", ended: "Stopped" }[state]]);

  return (
    <div className="grid gap-4">
      {due && (
        <Alert variant="danger">
          <CircleAlertIcon />
          <AlertTitle>Your card was declined</AlertTitle>
          <AlertDescription>Pro didn&apos;t renew on {until}. {ended ? "Your key is off until it is paid. Update your card, and it works again." : "Your key still works while we try the card again."}</AlertDescription>
          <div className="col-start-2 mt-2.5">
            <Button onClick={openBilling}>Update card</Button>
          </div>
        </Alert>
      )}
      {state === "off" && !ended && (
        <Alert>
          <InfoIcon />
          <AlertTitle>You won&apos;t be charged again</AlertTitle>
          <AlertDescription>Pro works until {until}. After that you keep the code you have.</AlertDescription>
          <div className="col-start-2 mt-2.5">
            <Button variant="secondary" onClick={openBilling}>
              Keep renewing
            </Button>
          </div>
        </Alert>
      )}
      {ended && !due && (
        <Alert className="gap-y-1.5 p-6">
          <ClockIcon />
          <AlertTitle className="text-[17px]">{back ? "You got your money back" : plan === "yearly" ? "Your yearly plan ended" : "Pro is off"}</AlertTitle>
          <AlertDescription>
            {back ? (
              <>
                Your key and your license ended, so delete the Pro code you have.{" "}
                <Link href="/license" className={LEGAL_LINK}>
                  Read the license
                </Link>
              </>
            ) : (
              "The code you have is yours to keep. New installs and updates have stopped."
            )}
          </AlertDescription>
          <div className="col-start-2 mt-3 flex flex-wrap gap-2">
            <BuyForm plan="yearly">
              <Button type="submit" size="lg">
                {back ? "Pay yearly" : "Renew for a year"}
              </Button>
            </BuyForm>
            <BuyForm plan="once">
              <Button type="submit" size="lg" variant="secondary">
                Pay once
              </Button>
            </BuyForm>
          </div>
        </Alert>
      )}
      {view === "license" && (
        <div className="grid min-w-0 gap-4">
          <Box>
            <div className="mb-4 flex min-h-7 items-center gap-2">
              <BoxTitle className="mr-auto">License key</BoxTitle>
              {key ? (
                <Button variant="ghost" size="sm" className="-mr-2" onClick={() => setOpen("replace")}>
                  Replace
                </Button>
              ) : (
                <Badge>Off</Badge>
              )}
            </div>
            {key && <KeyRow key={key} value={key} open={replaced} />}
            <p className="text-[13.5px] leading-relaxed text-ink-2 not-first:mt-3">{key ? "Treat it like a password." : due ? "Update your card to install again." : back ? "Buy Pro again to install." : "Renew to install again."}</p>
          </Box>
          {key && (
            <Box>
              <div className="mb-4 flex min-h-7 flex-wrap items-center gap-2">
                <BoxTitle className="mr-auto">Install</BoxTitle>
                {products.length > 1 && (
                  <Select value={item} onValueChange={setItem}>
                    <SelectTrigger aria-label="What to install" className="w-[230px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((one) => (
                        <SelectItem key={one.name} value={one.name}>
                          {one.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <CodeBlock name="Terminal" code={installOf(item)} />
              <p className="mt-3.5 text-[14px] text-ink-2">
                New project? <TextButton onClick={() => setOpen("connect")}>Set it up first</TextButton>
              </p>
            </Box>
          )}
        </div>
      )}
      {view === "billing" && (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Box>
            <BoxTitle className="flex min-h-7 items-center">{plan === "yearly" ? "Pro, yearly" : "Pro, once"}</BoxTitle>
            <dl className="mt-3 grid gap-2.5 text-[14.5px]">
              {facts.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-3">
                  <dt className="shrink-0 text-ink-2">{name}</dt>
                  <dd className="text-right tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            {plan === "yearly" && (!ended || due) && (
              <BuyForm plan="once" className="mt-5">
                <Button type="submit" variant="secondary" className="w-full">
                  Pay once instead
                </Button>
              </BuyForm>
            )}
            {((plan === "yearly" && (!ended || due)) || old) && (
              <Button variant="secondary" className={cn("w-full", old ? "mt-5" : "mt-2")} onClick={openBilling}>
                Card and renewal
                <ArrowUpRightIcon />
              </Button>
            )}
          </Box>
          {receipts.length > 0 && (
            <Box>
              <BoxTitle className="flex min-h-7 items-center">Receipts</BoxTitle>
              <ul className="mt-2 grid gap-1">
                {receipts.map((one) => (
                  <Receipt key={one.id} receipt={one} />
                ))}
              </ul>
            </Box>
          )}
        </div>
      )}
      {key && (
        <>
          <ConnectWindow open={open === "connect"} onOpenChange={(on) => setOpen(on ? "connect" : null)} value={key} product={products.find((one) => one.name === item)!} />
          <ReplaceWindow
            open={open === "replace"}
            onOpenChange={(on) => setOpen(on ? "replace" : null)}
            onReplaced={(fresh) => {
              setReplaced(true);
              onKey(fresh);
            }}
          />
        </>
      )}
    </div>
  );
}

/** Polar makes the PDF when someone first asks for it, so the first time can take some seconds. */
const WAITS = [1000, 1500, 2000, 3000, 4000, 5000];

function Receipt({ receipt }: { receipt: Purchase["receipts"][number] }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /* Not after "there is none": asking again gets the same answer. */
  const [again, setAgain] = useState(false);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);

  /* It opens in this tab, because a phone blocks a new one that comes after a wait. */
  async function openReceipt() {
    if (busy) return;
    setBusy(true);
    setError("");
    setAgain(false);
    let answer = await call<{ url?: string }>(`account/receipt/${receipt.id}`);
    for (const wait of WAITS) {
      if (!answer.ok || answer.data.url || gone.current) break;
      await new Promise((over) => setTimeout(over, wait));
      if (gone.current) return;
      answer = await call<{ url?: string }>(`account/receipt/${receipt.id}`);
    }
    if (gone.current) return;
    setBusy(false);
    if (answer.ok && answer.data.url) return window.location.assign(answer.data.url);
    setError(answer.ok ? "The receipt is still being made. Try again in a minute." : answer.error);
    setAgain(answer.ok || answer.status !== 404);
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 text-[14.5px] tabular-nums">
      {dateOf(receipt.date)}
      <span className="text-ink-2">{moneyOf(receipt.amount, receipt.currency)}</span>
      {receipt.refunded && <Badge>Refunded</Badge>}
      {/* Polar makes no receipt for an order that cost nothing, such as one with a code for all of the price. */}
      {receipt.amount === 0 ? (
        <span className="ml-auto flex min-h-7 items-center text-[13.5px] text-ink-2">Free, so no receipt</span>
      ) : (
        <Button variant="ghost" size="sm" className="-mr-2 ml-auto" aria-label={`${again ? "Try again to open" : "Open"} the receipt of ${dateOf(receipt.date)}`} aria-disabled={busy || undefined} onClick={openReceipt}>
          {again ? "Try again" : "Open"}
          {busy ? <Spinner /> : <ArrowUpRightIcon />}
        </Button>
      )}
      <p role="alert" className="w-full text-[13.5px] text-ink-2 empty:hidden">
        {error}
      </p>
    </li>
  );
}
