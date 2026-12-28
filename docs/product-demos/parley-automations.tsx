"use client";

import { IDEAS } from "@/components/parley/app/automation-ideas";
import { sampleAutomations } from "@/components/parley/app/sample-automations";
import { sampleAnswers, sampleContacts, sampleData, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { ParleyAutomationIdeas } from "@/components/parley/blocks/automation-ideas";
import { ParleyAutomationList } from "@/components/parley/blocks/automation-list";
import { ParleyAutomationNumbers } from "@/components/parley/blocks/automation-numbers";
import { ParleyTryAutomation } from "@/components/parley/blocks/automation-people";
import { ParleyRuns } from "@/components/parley/blocks/runs";
import { ParleyAutomationSteps } from "@/components/parley/blocks/automation-steps";
import { ParleyAutomationScreen } from "@/components/parley/screens/automation-screen";
import { ParleyAutomationsScreen } from "@/components/parley/screens/automations-screen";
import { goOn, startRun } from "@/lib/form-automation";

import { Keeps, nothing, Opens, soon, Still, type Demos } from "./parley-parts";

const ANSWERS = sampleAnswers();
const { forms, preferences, account } = sampleData(SAMPLE_ACCOUNT, ANSWERS);
const PEOPLE = sampleContacts(forms, ANSWERS);
const { contacts, groups } = PEOPLE;
const { automations, runs } = sampleAutomations(forms, ANSWERS, PEOPLE);
const [FIRST] = automations;
const mail = { by: preferences.organization, theme: forms[0].draft.theme, linkOf: () => "https://example.com" };
const PERSON = contacts.find((one) => one.name && !one.quiet);
const all = { forms, groups, mail };

async function attemptOn(id: string) {
  await soon();
  const person = contacts.find((one) => one.id === id)!;
  return goOn(FIRST, startRun(FIRST, person, "try"), { person, groups, forms, hasAnswered: () => false }, Date.now(), true).run;
}

export const AUTOMATIONS_DEMOS: Demos = {
  "parley-automation-steps": () => <Keeps start={FIRST}>{(one, set) => <div className="w-full"><ParleyAutomationSteps {...all} automation={one} person={PERSON} owner={account.email} onChange={(change) => set({ ...one, ...change })} /></div>}</Keeps>,
  "parley-automation-list": () => <Keeps start={automations}>{(list, set) => <div className="w-full max-w-2xl"><ParleyAutomationList automations={list} forms={forms} groups={groups} hrefOf={() => "#"} onNavigate={nothing} onTurn={(id, on) => set(list.map((one) => (one.id === id ? { ...one, on } : one)))} /></div>}</Keeps>,
  "parley-automation-ideas": () => <div className="w-full"><ParleyAutomationIdeas ideas={IDEAS} onPick={soon} /></div>,
  "parley-runs": () => <Keeps start={runs}>{(list, set) => <div className="w-full"><ParleyRuns runs={list.slice(0, 20)} steps={FIRST.steps} forms={forms} groups={groups} personHref={() => "#"} onNavigate={nothing} onStop={(id) => set(list.map((one) => (one.id === id ? { ...one, state: "out", wakesAt: undefined } : one)))} /></div>}</Keeps>,
  "parley-automation-numbers": () => <div className="w-full max-w-2xl"><ParleyAutomationNumbers steps={FIRST.steps} runs={runs} /></div>,
  "parley-automation-people": () => <Opens label="Try it with someone">{(open, set) => <ParleyTryAutomation open={open} onOpenChange={set} people={contacts.slice(0, 40)} onTry={attemptOn} />}</Opens>,
  "parley-automations-screen": () => <Still><ParleyAutomationsScreen automations={automations} forms={forms} groups={groups} ideas={IDEAS} hrefOf={() => "#"} newHref="#" onNavigate={nothing} onPick={nothing} onTurn={nothing} /></Still>,
  "parley-automation-screen": () => <Still><ParleyAutomationScreen {...all} automation={FIRST} runs={runs} view="steps" people={contacts} owner={account.email} backHref="#" personHref={() => "#"} onView={nothing} onNavigate={nothing} onChange={nothing} onTurn={nothing} onDelete={nothing} onTry={attemptOn} onStart={nothing} onStop={nothing} /></Still>,
};
