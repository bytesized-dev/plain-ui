"use client";

import { SAMPLE_ACCOUNT, sampleAnswers, sampleContacts, sampleData } from "@/components/parley/app/sample-data";
import { latestItem } from "@/components/parley/app/latest-page";
import { FOUND_ICONS, itemsOf, lastForms } from "@/components/parley/app/found";
import { ParleyBin } from "@/components/parley/blocks/bin";
import { ParleyFound } from "@/components/parley/blocks/found";
import { ParleyLatest, type ParleyLatestAnswer } from "@/components/parley/blocks/latest";
import { ParleyNotices } from "@/components/parley/blocks/notices";
import { ParleyPulse } from "@/components/parley/blocks/pulse";
import { ParleySearchDialog } from "@/components/parley/blocks/search-dialog";
import { ParleyBinScreen } from "@/components/parley/screens/bin-screen";
import { ParleyLatestScreen } from "@/components/parley/screens/latest-screen";
import { ParleyOverviewScreen } from "@/components/parley/screens/overview-screen";
import { ParleySearchScreen } from "@/components/parley/screens/search-screen";
import { ParleyThemeCard } from "@/components/parley/ui/theme";
import { localDay } from "@/lib/block-utils";
import { findIn, latestOf, noticesIn, pulseOf } from "@/lib/form-home";

import { Keeps, nothing, Opens, soon, Still, type Demos } from "./parley-parts";

const answers = sampleAnswers();
const data = sampleData(SAMPLE_ACCOUNT, answers);
const { forms } = data;
const pulse = pulseOf(answers, 30);
const notices = noticesIn(forms, localDay());
const latest = latestOf(answers, forms).slice(0, 5).flatMap((one) => latestItem(one, forms) ?? []);
const items = itemsOf(data);
const people = sampleContacts(forms, answers).contacts;
const binned = [2, 12].map((left, n) => {
  const form = forms[n + 1];
  return { id: form.id, name: form.name, answers: form.answers, deleted: n ? "18 days ago" : "28 days ago", left, cover: <ParleyThemeCard theme={form.draft.theme} title={form.name} /> };
});
const nowhere = () => "#";
const star = (all: ParleyLatestAnswer[], set: (all: ParleyLatestAnswer[]) => void) => (id: string, on: boolean) => set(all.map((one) => (one.id === id ? { ...one, starred: on } : one)));
const findPeople = async (text: string) => {
  await soon();
  return people.filter((one) => `${one.name} ${one.email}`.toLowerCase().includes(text.toLowerCase())).slice(0, 5).map((one) => ({ id: one.id, group: "People", title: one.name || one.email, href: "#" }));
};

export const HOME_DEMOS: Demos = {
  "parley-pulse": () => <div className="w-full max-w-2xl"><ParleyPulse pulse={pulse} /></div>,
  "parley-latest": () => <Keeps start={latest.slice(0, 4)}>{(all, set) => <ParleyLatest answers={all} onNavigate={nothing} onStar={star(all, set)} className="w-full max-w-xl" />}</Keeps>,
  "parley-notices": () => <div className="w-full max-w-sm"><ParleyNotices notices={notices} hrefOf={nowhere} onNavigate={nothing} /></div>,
  "parley-search-dialog": () => <Opens label="Search">{(open, set) => <ParleySearchDialog open={open} onOpenChange={set} items={items} start={lastForms(data)} icons={FOUND_ICONS} onFind={findPeople} onNavigate={nothing} />}</Opens>,
  "parley-found": () => <div className="w-full max-w-xl"><ParleyFound found={findIn(items, "clay")} find="clay" icons={FOUND_ICONS} onNavigate={nothing} /></div>,
  "parley-bin": () => (
    <Keeps start={binned}>
      {(all, set) => {
        const take = async (ids: string[]) => (await soon(), set(all.filter((one) => !ids.includes(one.id))));
        return <div className="w-full max-w-2xl">{all.length ? <ParleyBin items={all} onRestore={take} onDelete={take} /> : <p className="text-center text-ink-2">The bin is empty.</p>}</div>;
      }}
    </Keeps>
  ),
  "parley-overview-screen": () => <Still><ParleyOverviewScreen greeting="Good morning, Jo" days={30} onDays={nothing} hasForms pulse={pulse} busy={pulse.forms.slice(0, 5).flatMap(({ id, now, before }) => { const form = forms.find((one) => one.id === id); return form ? [{ id, now, before, name: form.name, href: "#" }] : []; })} notices={notices} noticeHref={nowhere} latest={latest} latestHref="#" newHref="#" onRetry={nothing} onNavigate={nothing} /></Still>,
  "parley-latest-screen": () => <Still><ParleyLatestScreen answers={latest} more forms={forms} filter={{}} onFilter={nothing} onMore={nothing} onStar={nothing} onRetry={nothing} onNavigate={nothing} /></Still>,
  "parley-search-screen": () => <Still><ParleySearchScreen text="clay" onText={nothing} found={findIn(items, "clay")} onRetry={nothing} icons={FOUND_ICONS} onNavigate={nothing} /></Still>,
  "parley-bin-screen": () => <Still><ParleyBinScreen items={binned} onRestore={nothing} onDelete={nothing} onRetry={nothing} backHref="#" onNavigate={nothing} /></Still>,
};
