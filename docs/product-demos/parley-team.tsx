"use client";

import { FULL_ACCOUNT, SAMPLE_ACCOUNT, sampleAnswers, sampleData } from "@/components/parley/app/sample-data";
import { LEAVING, PLANS, SELLER } from "@/components/parley/app/options";
import { sampleDoings } from "@/components/parley/app/sample-doings";
import { ParleyActivity } from "@/components/parley/blocks/activity";
import { ParleyBillToForm } from "@/components/parley/blocks/bill-to";
import { ParleyInvoicePaper } from "@/components/parley/blocks/invoice";
import { ParleyJoin, type ParleyInvite } from "@/components/parley/blocks/join";
import { ParleyLimitBar } from "@/components/parley/blocks/limit-bar";
import { ParleyPlanCancel } from "@/components/parley/blocks/plan-cancel";
import { ParleyPlanChange } from "@/components/parley/blocks/plan-change";
import { ParleySpacePeople } from "@/components/parley/blocks/space-people";
import { ParleyUsageReport } from "@/components/parley/blocks/usage";
import { ParleyCancelPlanScreen } from "@/components/parley/screens/cancel-plan-screen";
import { ParleyChangePlanScreen } from "@/components/parley/screens/change-plan-screen";
import { ParleyInvoiceScreen } from "@/components/parley/screens/invoice-screen";
import { ParleyJoinScreen } from "@/components/parley/screens/join-screen";
import { ParleySpaceScreen } from "@/components/parley/screens/space-screen";
import { doingsIn, type FormDoingFilter, type FormUsage } from "@/lib/form-team";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const data = sampleData(SAMPLE_ACCOUNT, sampleAnswers());
const { billing, members, forms } = data;
const doings = sampleDoings(forms);
const PAID = PLANS.filter((plan) => plan.price.monthly > 0);
const INVITE: ParleyInvite = { workspace: "Fernhill Studio", by: "Jo Reyes", role: "member", email: "sam@example.com" };
const usage: FormUsage = { days: [4, 9, 6, 12, 8, 15, 11, 7, 14].map((count, n) => ({ date: `2026-05-0${n + 1}`, count })), forms: [{ id: "workshop", count: 44 }, { id: "spring", count: 27 }, { id: "quiz", count: 15 }], held: 0, startsOver: "2026-06-01" };
const cancel = {
  planName: "Team",
  until: "June 14",
  reasons: LEAVING,
  loses: ["10,000 answers a month become 100.", "The 3 other people in your workspace can't come in any more.", "Our name is under your forms again."],
  offer: { title: "Studio costs $19 a month", text: "It has 1,000 answers a month, for one person.", href: "#", action: "Look at it" },
  keepHref: "#",
  onNavigate: nothing,
};
const paper = { invoice: billing.invoices[0], from: SELLER, to: ["Fernhill Studio", "12 Kiln Lane", "Portland, OR 97201"], card: "Visa, ends in 4242" };
const change = { plans: PAID, billing, seats: 5, people: 4 };

export const TEAM_DEMOS: Demos = {
  "parley-join": () => <ParleyJoin invite={INVITE} onJoin={soon} onDecline={soon} onSignOut={soon} />,
  "parley-space-people": () => <Keeps start={data.spaces[1].people}>{(people, set) => <div className="w-full max-w-xl"><ParleySpacePeople members={members} people={people} you="jo" onSave={async (next) => (await soon(), set(next))} /></div>}</Keeps>,
  "parley-activity": () => <Keeps<FormDoingFilter> start={{}}>{(filter, set) => <div className="w-full max-w-2xl"><ParleyActivity doings={doingsIn(doings, filter).slice(0, 6)} people={members.filter((one) => one.name)} filter={filter} onFilter={set} onMore={nothing} onRetry={nothing} /></div>}</Keeps>,
  "parley-usage": () => <div className="w-full max-w-2xl"><ParleyUsageReport usage={usage} used={86} limit={100} planName="Free" forms={forms.map(({ id, name }) => ({ id, name, href: "#" }))} plansHref="#" onNavigate={nothing} /></div>,
  "parley-limit-bar": () => <div className="grid w-full gap-4"><ParleyLimitBar used={86} limit={100} usageHref="#" plansHref="#" onNavigate={nothing} /><ParleyLimitBar {...sampleData(FULL_ACCOUNT, []).usage.answers} usageHref="#" plansHref="#" onNavigate={nothing} /></div>,
  "parley-plan-change": () => <div className="w-full"><ParleyPlanChange {...change} start={{ cycle: "yearly" }} onPay={soon} /></div>,
  "parley-plan-cancel": () => <div className="w-full max-w-xl"><ParleyPlanCancel {...cancel} onCancel={soon} /></div>,
  "parley-bill-to": () => <Keeps start={billing.to!}>{(to, set) => <div className="w-full max-w-xl"><ParleyBillToForm to={to} onSave={async (next) => (await soon(), set(next))} /></div>}</Keeps>,
  "parley-invoice": () => <div className="w-full max-w-2xl"><ParleyInvoicePaper {...paper} /></div>,
  "parley-join-screen": () => <Still><ParleyJoinScreen state="open" invite={INVITE} homeHref="#" onJoin={soon} onDecline={soon} onSignOut={soon} onRetry={nothing} /></Still>,
  "parley-space-screen": () => <Still><ParleySpaceScreen name="Shop" forms={4} backHref="#" members={members} people={data.spaces[1].people} you="jo" onSave={soon} onRename={soon} onDelete={soon} /></Still>,
  "parley-change-plan-screen": () => <Still><ParleyChangePlanScreen {...change} start={{ cycle: "yearly" }} backHref="#" doneHref="#" onPay={soon} /></Still>,
  "parley-cancel-plan-screen": () => <Still><ParleyCancelPlanScreen {...cancel} onCancel={soon} /></Still>,
  "parley-invoice-screen": () => <Still><ParleyInvoiceScreen {...paper} backHref="#" /></Still>,
};
