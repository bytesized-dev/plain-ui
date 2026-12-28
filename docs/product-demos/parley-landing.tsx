"use client";

import * as React from "react";

import { LANDING_IDEAS } from "@/components/parley/app/landing-ideas";
import { SAMPLE_ACCOUNT, sampleAnswers, sampleData } from "@/components/parley/app/sample-data";
import { ParleyLandingEditor } from "@/components/parley/blocks/landing-editor";
import { ParleyLandingIdeas } from "@/components/parley/blocks/landing-ideas";
import { ParleyLandings } from "@/components/parley/blocks/landing-list";
import { ParleyLandingNumbers } from "@/components/parley/blocks/landing-numbers";
import { ParleyLandingView } from "@/components/parley/blocks/landing-view";
import { ParleyLandingFormPeek, ParleyLandingScreen, type ParleyLandingScreenView } from "@/components/parley/screens/landing-screen";
import { ParleyLandingStartScreen } from "@/components/parley/screens/landing-start-screen";
import { ParleyLandingsScreen } from "@/components/parley/screens/landings-screen";
import { ParleyOpenLandingScreen } from "@/components/parley/screens/open-landing-screen";
import { localDay } from "@/lib/block-utils";
import { landingChanged, landingIssues, landingLive, type FormLanding, type FormLandingContent } from "@/lib/form-landing";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const { forms, landings: pages = [] } = sampleData(SAMPLE_ACCOUNT, sampleAnswers());
const formOf = (id: string) => forms.find((form) => form.id === id)!;
const [spring] = pages;
const form = formOf(spring.formId);
const { theme } = form.live!;
const sum = (page: FormLanding, what: "views" | "answers") => page.days.reduce((all, one) => all + one[what], 0);
const LIST = pages.map((page) => ({ id: page.id, name: page.name, href: "#", openHref: page.live && "#", state: page.live ? ("live" as const) : ("draft" as const), changed: landingChanged(page), form: formOf(page.formId).name, theme: formOf(page.formId).draft.theme, content: page.draft, views: sum(page, "views"), answers: sum(page, "answers") }));
const does = { onNavigate: nothing, onRename: soon, onCopy: soon, onHide: soon, onDelete: soon };
const start = { ideas: LANDING_IDEAS, forms: forms.map((one) => ({ id: one.id, name: one.name, theme: one.draft.theme })), form: "spring", onMake: soon };

function Editor() {
  const [content, setContent] = React.useState<FormLandingContent>(spring.draft);
  const [open, setOpen] = React.useState<string | undefined>(content.sections[0].id);
  return <ParleyLandingEditor content={content} open={open} onOpen={setOpen} issues={landingIssues(content, form)} onChange={setContent} />;
}
function Screen() {
  const [page, setPage] = React.useState(spring);
  const [view, setView] = React.useState<ParleyLandingScreenView>("page");
  return <ParleyLandingScreen page={page} state="live" view={view} onView={setView} forms={forms.map((one) => ({ id: one.id, name: one.name, content: one.draft, live: one.live, views: one.views, answers: one.answers }))} look={theme} today={localDay()} link="https://forms.example.com/page/spring" backHref="#" {...does} onChange={(change) => setPage((now) => ({ ...now, ...change }))} onPublish={async () => (await soon(), setPage((now) => ({ ...now, live: landingLive(now) })))} onSlug={async (slug) => (await soon(), setPage((now) => ({ ...now, slug })))} />;
}

export const LANDING_DEMOS: Demos = {
  "parley-landing-list": () => <ParleyLandings pages={LIST} {...does} />,
  "parley-landing-ideas": () => <ParleyLandingIdeas {...start} />,
  "parley-landing-editor": () => <div className="w-full max-w-sm"><Editor /></div>,
  "parley-landing-view": () => <Keeps<string | undefined> start={undefined}>{(selected, select) => <div className="w-full overflow-hidden rounded-(--card-radius) border border-line"><ParleyLandingView main={false} content={spring.draft} theme={theme} form={<ParleyLandingFormPeek content={form.live} />} selected={selected} onSelect={select} /></div>}</Keeps>,
  "parley-landing-numbers": () => <div className="w-full max-w-3xl"><ParleyLandingNumbers days={spring.days} today={localDay()} link={form} /></div>,
  "parley-landings-screen": () => <Still><ParleyLandingsScreen pages={LIST} newHref="#" {...does} /></Still>,
  "parley-landing-start-screen": () => <Still><ParleyLandingStartScreen {...start} backHref="#" formHref="#" onNavigate={nothing} /></Still>,
  "parley-landing-screen": () => <Still><Screen /></Still>,
  "parley-open-landing-screen": () => <Still><ParleyOpenLandingScreen content={spring.draft} theme={theme} form={{ href: "about:blank", name: form.name }} /></Still>,
};
