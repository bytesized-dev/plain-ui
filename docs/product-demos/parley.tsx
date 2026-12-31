"use client";

import * as React from "react";

import { CopyIcon } from "@/components/icons/copy";
import { GridIcon } from "@/components/icons/grid";
import { ListIcon } from "@/components/icons/list";
import { PencilIcon } from "@/components/icons/pencil";
import { PlusIcon } from "@/components/icons/plus";
import { TrashIcon } from "@/components/icons/trash";
import { APPS, PLAN_QUESTIONS, PLANS, USES } from "@/components/parley/app/options";
import { SAMPLE_ACCOUNT, sampleAnswers, sampleData } from "@/components/parley/app/sample-data";
import { SECTIONS } from "@/components/parley/app/sections";
import { TEMPLATE_GROUPS, TEMPLATES } from "@/components/parley/app/templates";
import { THEMES } from "@/components/parley/app/themes";
import { ParleyAnswerDetail } from "@/components/parley/blocks/answer-detail";
import { ParleyAnswerFilters } from "@/components/parley/blocks/answer-filters";
import { ParleyAnswerTable } from "@/components/parley/blocks/answer-table";
import { ParleyBilling } from "@/components/parley/blocks/billing";
import { ParleyCanvas } from "@/components/parley/blocks/canvas";
import { ParleyCheckout } from "@/components/parley/blocks/checkout";
import { ParleyFormConnections } from "@/components/parley/blocks/connections";
import { ParleyDropOff } from "@/components/parley/blocks/drop-off";
import { ParleyFormBar } from "@/components/parley/blocks/form-bar";
import { ParleyForms, type ParleyFormItem } from "@/components/parley/blocks/forms";
import { ParleyInspector } from "@/components/parley/blocks/inspector";
import { ParleyInvites } from "@/components/parley/blocks/invites";
import { ParleyKeys } from "@/components/parley/blocks/keys";
import { ParleyKindPicker } from "@/components/parley/blocks/kind-picker";
import { ParleyLookEditor } from "@/components/parley/blocks/look-editor";
import { ParleyMembers } from "@/components/parley/blocks/members";
import { ParleyNumbers } from "@/components/parley/blocks/numbers";
import { ParleyOutline } from "@/components/parley/blocks/outline";
import { ParleyPage } from "@/components/parley/blocks/page";
import { ParleyPlans, type ParleyCycle } from "@/components/parley/blocks/plans";
import { ParleyPlayer } from "@/components/parley/blocks/player";
import { ParleyQuestion } from "@/components/parley/blocks/question";
import { ParleyResults } from "@/components/parley/blocks/results";
import { ParleyPaths, ParleyRules } from "@/components/parley/blocks/rules";
import { ParleySecurity } from "@/components/parley/blocks/security";
import { ParleySettingGroup, ParleySettingSelect, ParleySettingSwitch } from "@/components/parley/blocks/settings";
import { ParleyAccountMenu, ParleySidebar } from "@/components/parley/blocks/sidebar";
import { ParleyTemplates } from "@/components/parley/blocks/templates";
import { ParleyLook } from "@/components/parley/look";
import { ParleyAnswersScreen } from "@/components/parley/screens/answers-screen";
import { ParleyBuilderScreen } from "@/components/parley/screens/builder-screen";
import { ParleyCheckoutScreen } from "@/components/parley/screens/checkout-screen";
import { ParleyFormsScreen } from "@/components/parley/screens/forms-screen";
import { ParleyLookScreen } from "@/components/parley/screens/look-screen";
import { ParleyPlansScreen } from "@/components/parley/screens/plans-screen";
import { ParleyPreviewScreen } from "@/components/parley/screens/preview-screen";
import { ParleySettingsScreen } from "@/components/parley/screens/settings-screen";
import { ParleyStartScreen } from "@/components/parley/screens/start-screen";
import { ParleyTemplatesScreen } from "@/components/parley/screens/templates-screen";
import { ParleyWelcomeScreen } from "@/components/parley/screens/welcome-screen";
import { PARLEY_ART, ParleyArt } from "@/components/parley/ui/art";
import { ParleyAvatar } from "@/components/parley/ui/avatar";
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button";
import { ParleyChips, ParleyChoice } from "@/components/parley/ui/chips";
import { ParleyCodeInput } from "@/components/parley/ui/code-input";
import { ParleyColor } from "@/components/parley/ui/color";
import { ParleyConfirm, ParleyDialog, ParleyFormDialog } from "@/components/parley/ui/dialog";
import { ParleyEmpty } from "@/components/parley/ui/empty";
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field";
import { ParleyGrow } from "@/components/parley/ui/grow";
import { PARLEY_KINDS, ParleyKind } from "@/components/parley/ui/kind";
import { ParleyMark } from "@/components/parley/ui/mark";
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu";
import { ParleyMeter } from "@/components/parley/ui/meter";
import { ParleyNotice } from "@/components/parley/ui/notice";
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleyViews } from "@/components/parley/ui/views"
import { ParleySelect } from "@/components/parley/ui/select";
import { ParleySwitchRow } from "@/components/parley/ui/switch-row";
import { ParleyTag } from "@/components/parley/ui/tag";
import { ParleyThemeCard } from "@/components/parley/ui/theme";
import { problemWith, type FormAnswer, type FormContent, type FormFilter, type FormQuestion, type FormValue } from "@/lib/form-model";
import { wordsFor } from "@/lib/form-words";
import { later } from "@/lib/later";

import { Keeps, nothing, Opens, Row, soon, Still, type Demos } from "./parley-parts";

const ANSWERS = sampleAnswers();
const DATA = sampleData(SAMPLE_ACCOUNT, ANSWERS);
const SPRING = DATA.forms.find((form) => form.id === "spring")!;
const SPRING_ANSWERS = ANSWERS.filter((answer) => answer.formId === "spring");
const FORMS: ParleyFormItem[] = DATA.forms.map((form) => ({ id: form.id, name: form.name, href: "#", state: form.live ? "live" : "draft", answers: form.answers, edited: "yesterday", spaceId: form.spaceId, cover: <ParleyThemeCard theme={form.draft.theme} title={form.draft.welcome?.title} /> }));
const READY = TEMPLATES.map((one) => ({ ...one, questions: one.content.questions.length, theme: one.content.theme, title: one.content.welcome?.title || one.content.questions[0]?.title }));
const RATING: FormQuestion = { id: "q", kind: "rating", title: "How was the class?" };
const RANK: FormQuestion = { id: "r", kind: "rank", title: "What matters most?", options: [{ id: "a", label: "The teacher" }, { id: "b", label: "The hours" }, { id: "c", label: "The price" }] };

function Asked({ question }: { question: FormQuestion }) {
  const id = React.useId();
  const [value, setValue] = React.useState<FormValue>();
  return (
    <div className="grid gap-3">
      <p id={id} className="text-[17px] font-medium">
        {question.title}
      </p>
      <ParleyQuestion question={question} value={value} onValueChange={setValue} words={wordsFor("en")} labelledBy={id} invalid={!!value && !!problemWith(question, value)} />
    </div>
  );
}

function Builder({ children }: { children: (content: FormContent, set: (content: FormContent) => void, selected: string, select: (id: string) => void) => React.ReactNode }) {
  const [content, setContent] = React.useState(SPRING.draft);
  const [selected, select] = React.useState(SPRING.draft.questions[2].id);
  return children(content, setContent, selected, select);
}

function Answers() {
  const [answers, setAnswers] = React.useState<FormAnswer[]>(() => SPRING_ANSWERS.slice(0, 6));
  const change = (ids: string[], next: (answer: FormAnswer) => Partial<FormAnswer>) => setAnswers((now) => now.map((answer) => (ids.includes(answer.id) ? { ...answer, ...next(answer) } : answer)));
  return (
    <div className="w-full">
      <ParleyAnswerTable
        content={SPRING.draft}
        answers={answers}
        onOpen={nothing}
        onChange={(ids, what) => change(ids, () => what)}
        onTag={(ids, tag) => change(ids, (answer) => ({ tags: [...new Set([...(answer.tags ?? []), tag])] }))}
        onDelete={(ids) => setAnswers((now) => now.filter((answer) => !ids.includes(answer.id)))}
      />
    </div>
  );
}

function Detail() {
  const [at, setAt] = React.useState(-1);
  return (
    <>
      <ParleyButton type="button" kind="outline" onClick={() => setAt(0)}>
        Open an answer
      </ParleyButton>
      <ParleyAnswerDetail content={SPRING.draft} answer={SPRING_ANSWERS[at]} at={at} of={6} onClose={() => setAt(-1)} onMove={(by) => setAt(Math.min(5, Math.max(0, at + by)))} onChange={nothing} onDelete={() => setAt(-1)} />
    </>
  );
}

const DEMOS: Demos = {
  "parley-button": () => (
    <div className="grid gap-3">
      <Row>
        <ParleyButton type="button">Publish</ParleyButton>
        <ParleyButton type="button" kind="outline">Cancel</ParleyButton>
        <ParleyButton type="button" kind="quiet">Skip</ParleyButton>
        <ParleyButton type="button" kind="danger">Delete</ParleyButton>
      </Row>
      <Row>
        <ParleyButton type="button" size="lg">Go on</ParleyButton>
        <ParleyButton type="button" pending>Saving</ParleyButton>
        <ParleyIconButton label="New form"><PlusIcon /></ParleyIconButton>
        <ParleyIconButton label="Delete"><TrashIcon /></ParleyIconButton>
      </Row>
    </div>
  ),
  "parley-chips": () => (
    <div className="grid gap-4">
      <Keeps start={["signups"]}>{(value, set) => <ParleyChips label="What for" chips={USES.slice(0, 4)} value={value} onValueChange={set} />}</Keeps>
      <Keeps start="feedback">{(value, set) => <ParleyChoice label="First of all" chips={USES.slice(0, 2)} value={value} onValueChange={set} />}</Keeps>
    </div>
  ),
  "parley-segment": () => <Keeps<"cards" | "lines"> start="cards">{(value, set) => <ParleySegment label="Show as" value={value} onValueChange={set} options={[{ value: "cards", label: "Cards", icon: <GridIcon /> }, { value: "lines", label: "Lines", icon: <ListIcon /> }]} />}</Keeps>,
  "parley-views": () => <Keeps<"link" | "emails" | "site"> start="link">{(value, set) => <div className="w-full max-w-md overflow-hidden rounded-xl border border-line"><ParleyViews value={value} onValueChange={set} options={[{ value: "link", label: "Link" }, { value: "emails", label: "Emails" }, { value: "site", label: "Your site" }]} /></div>}</Keeps>,
  "parley-switch-row": () => (
    <div className="grid w-full max-w-sm gap-4">
      <Keeps start={true}>{(on, set) => <ParleySwitchRow label="Needed" hint="They can't go on without it." checked={on} onCheckedChange={set} />}</Keeps>
      <Keeps start={false}>{(on, set) => <ParleySwitchRow label="Mix the order" checked={on} onCheckedChange={set} />}</Keeps>
    </div>
  ),
  "parley-field": () => (
    <div className="grid w-full max-w-sm gap-4">
      <ParleyField label="Email" placeholder="you@company.com" defaultValue="jo@" error="That does not look like an email address." />
      <ParleyField label="Password" type="password" hint="Use 8 characters or more." defaultValue="something" autoComplete="off" />
      <ParleyTextArea label="A note with it" placeholder="It takes two minutes." />
    </div>
  ),
  "parley-select": () => <ParleySelect label="Language" defaultValue="en" options={[{ value: "en", label: "English" }, { value: "es", label: "Spanish" }]} className="w-56" />,
  "parley-code-input": () => <Keeps start="246">{(code, set) => <ParleyCodeInput label="The code" value={code} onChange={set} className="w-full max-w-80" />}</Keeps>,
  "parley-color": () => <div className="w-full max-w-60"><Keeps start="#2f6b45">{(color, set) => <ParleyColor label="Buttons" value={color} onValueChange={set} />}</Keeps></div>,
  "parley-grow": () => <Keeps start="What would make you come back?">{(value, set) => <ParleyGrow label="Question" value={value} onValueChange={set} placeholder="Write your question" className="max-w-sm text-[22px] font-medium" />}</Keeps>,
  "parley-kind": () => <Row>{PARLEY_KINDS.flatMap((group) => group.kinds).map(({ kind, label }) => <span key={kind} className="flex items-center gap-2 pe-3 text-[14px]"><ParleyKind kind={kind} />{label}</span>)}</Row>,
  "parley-theme": () => <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">{THEMES.slice(0, 3).map((theme) => <ParleyThemeCard key={theme.id} theme={theme} />)}</div>,
  "parley-art": () => <div className="grid w-full grid-cols-3 gap-3">{PARLEY_ART.slice(0, 6).map(({ id }) => <span key={id} className="aspect-[4/3] overflow-hidden rounded-lg"><ParleyArt src={id} /></span>)}</div>,
  "parley-notice": () => (
    <div className="grid w-full gap-2.5">
      <ParleyNotice title="Changes are not out yet">People still see the form from yesterday.</ParleyNotice>
      <ParleyNotice tone="warn" title="80 of 100 answers this month" action={<ParleyButton type="button" kind="outline" size="sm">See the plans</ParleyButton>} />
      <ParleyNotice tone="danger" title="It was not saved." action={<ParleyButton type="button" kind="outline" size="sm">Try again</ParleyButton>} />
    </div>
  ),
  "parley-meter": () => (
    <div className="grid w-full max-w-sm gap-5">
      <ParleyMeter label="This month" used={38} limit={100} unit="answers" />
      <ParleyMeter label="This month" used={86} limit={100} unit="answers" />
      <ParleyMeter label="Seats" used={5} limit={5} />
    </div>
  ),
  "parley-tag": () => (
    <Row>
      <ParleyTag>Draft</ParleyTag>
      <ParleyTag tone="brand">Owner</ParleyTag>
      <ParleyTag tone="ok">Open</ParleyTag>
      <ParleyTag tone="warn">Changed</ParleyTag>
      <ParleyTag tone="danger">Failed</ParleyTag>
    </Row>
  ),
  "parley-avatar": () => (
    <Row>
      <ParleyAvatar name="Jo Reyes" size="lg" />
      <ParleyAvatar name="Mina Okafor" />
      <ParleyAvatar name="Theo Lindqvist" size="sm" />
    </Row>
  ),
  "parley-empty": () => <ParleyEmpty title="No answers yet" action={<ParleyButton type="button">Send it to people</ParleyButton>}>They show up here as they come in.</ParleyEmpty>,
  "parley-mark": () => (
    <Row>
      <ParleyMark className="text-[22px]" />
      <ParleyMark bare className="ms-4 text-[22px]" />
    </Row>
  ),
  "parley-menu": () => (
    <ParleyMenu>
      <ParleyMenuTrigger asChild>
        <ParleyButton type="button" kind="outline">Open the menu</ParleyButton>
      </ParleyMenuTrigger>
      <ParleyMenuContent className="w-44">
        <ParleyMenuItem><PencilIcon />Rename</ParleyMenuItem>
        <ParleyMenuItem><CopyIcon />Make a copy</ParleyMenuItem>
        <ParleyMenuItem variant="destructive"><TrashIcon />Delete</ParleyMenuItem>
      </ParleyMenuContent>
    </ParleyMenu>
  ),
  "parley-dialog": () => (
    <Row>
      <Opens label="Dialog">{(open, set) => <ParleyDialog open={open} onOpenChange={set} title="Before you go" footer={<ParleyButton type="button" onClick={() => set(false)}>Good</ParleyButton>}>Your form is saved as you write.</ParleyDialog>}</Opens>
      <Opens label="With a form">{(open, set) => <ParleyFormDialog open={open} onOpenChange={set} title="Rename the form" submit="Rename" onSubmit={(form) => (String(form.get("name")).trim() ? soon() : { error: "Give it a name." })}><ParleyField name="name" label="Name" defaultValue="Open day" /></ParleyFormDialog>}</Opens>
      <Opens label="Before deleting">{(open, set) => <ParleyConfirm open={open} onOpenChange={set} title="Delete this form?" description="Its answers go away with it, for good." action="Delete the form" onConfirm={soon} />}</Opens>
    </Row>
  ),
  "parley-player": () => <div className="h-[460px] w-full overflow-hidden rounded-xl"><ParleyPlayer content={SPRING.draft} focus={false} onFinish={soon} /></div>,
  "parley-question": () => <div className="grid w-full gap-8"><Asked question={RATING} /><Asked question={RANK} /></div>,
  "parley-form-bar": () => <ParleyFormBar name="Spring class sign-up" onRename={soon} state="live" changed saving="saved" tabs={[{ id: "build", label: "Questions", href: "#" }, { id: "look", label: "Look", href: "#" }, { id: "answers", label: "Answers", href: "#", count: 47 }]} tab="build" backHref="#" previewHref="#" onNavigate={nothing} onUndo={nothing} onRedo={null} onPublish={soon} className="w-full" />,
  "parley-outline": () => (
    <Builder>
      {(content, set, selected, select) => (
        <ParleyOutline
          content={content}
          selected={selected}
          onSelect={select}
          onAdd={nothing}
          onEnding={nothing}
          onMove={(id, to) => {
            const rest = content.questions.filter((one) => one.id !== id);
            set({ ...content, questions: rest.toSpliced(to, 0, content.questions.find((one) => one.id === id)!) });
          }}
          className="h-[420px] w-full max-w-[280px]"
        />
      )}
    </Builder>
  ),
  "parley-canvas": () => <Builder>{(content, set, selected) => <ParleyCanvas content={content} selected={selected} onEdit={set} className="h-[420px] w-full" />}</Builder>,
  "parley-inspector": () => <Builder>{(content, set, selected) => <ParleyInspector content={content} selected={selected} onEdit={set} onKind={nothing} onCopy={nothing} onDelete={nothing} className="h-[460px] w-full max-w-[320px]" />}</Builder>,
  "parley-kind-picker": () => <Opens label="Add a question">{(open, set) => <ParleyKindPicker open={open} onOpenChange={set} onPick={() => set(false)} />}</Opens>,
  "parley-rules": () => (
    <Builder>
      {(content, set, selected) => (
        <div className="grid w-full max-w-[360px] gap-5">
          <ParleyRules content={content} question={content.questions.find((one) => one.id === selected)!} onQuestion={(change) => set({ ...content, questions: content.questions.map((one) => (one.id === selected ? { ...one, ...change } : one)) })} />
          <Opens label="See every way through">{(open, setOpen) => <ParleyPaths open={open} onOpenChange={setOpen} content={content} onSelect={() => setOpen(false)} />}</Opens>
        </div>
      )}
    </Builder>
  ),
  "parley-look-editor": () => <Builder>{(content, set) => <ParleyLookEditor content={content} themes={THEMES} onEdit={set} className="h-[460px] w-full max-w-[340px]" />}</Builder>,
  "parley-templates": () => <ParleyTemplates templates={READY.slice(0, 4)} groups={TEMPLATE_GROUPS} onPick={nothing} className="w-full" />,
  "parley-invites": () => <div className="w-full"><Keeps start={SPRING.invites}>{(invites, set) => <ParleyInvites invites={invites} onSend={(emails) => set([...emails.map((email) => ({ id: email, email, sentAt: new Date().toISOString() })), ...invites])} />}</Keeps></div>,
  "parley-connections": () => <div className="w-full"><Keeps start={SPRING.connections}>{(connections, set) => <ParleyFormConnections connections={connections} apps={APPS.map((app) => ({ ...app, account: DATA.connections[app.id] }))} onChange={set} onJoin={soon} onTest={soon} />}</Keeps></div>,
  "parley-numbers": () => <div className="w-full"><ParleyNumbers answers={SPRING_ANSWERS} views={173} /></div>,
  "parley-results": () => <div className="w-full"><ParleyResults content={{ ...SPRING.draft, questions: SPRING.draft.questions.filter((_, n) => n === 1 || n === 4) }} answers={SPRING_ANSWERS} onPick={nothing} /></div>,
  "parley-drop-off": () => <div className="w-full"><ParleyDropOff content={SPRING.draft} answers={SPRING_ANSWERS} /></div>,
  "parley-answer-filters": () => <Keeps<FormFilter> start={{}}>{(filter, set) => <ParleyAnswerFilters filter={filter} tags={["Called back"]} onFilter={set} />}</Keeps>,
  "parley-answer-table": () => <Answers />,
  "parley-answer-detail": () => <Detail />,
  "parley-sidebar": () => (
    <div className="flex h-[440px] overflow-hidden rounded-xl border border-line">
      <ParleySidebar className="flex" homeHref="#" active="forms" items={[{ id: "forms", label: "Forms", href: "#", icon: <ListIcon /> }, { id: "templates", label: "Templates", href: "#", icon: <GridIcon /> }]} spaces={DATA.spaces.map((space) => ({ id: space.id, label: space.name, href: "#", count: 3 }))} onNavigate={nothing} account={<ParleyAccountMenu name="Jo Reyes" detail="Fernhill Studio" onNavigate={nothing} onSignOut={nothing} />} />
    </div>
  ),
  "parley-page": () => <div className="flex h-[260px] w-full"><ParleyPage title="Connections" description="Send answers to the tools you work with." action={<ParleyButton type="button">Add one</ParleyButton>}><p className="text-ink-2">What is on the page goes here.</p></ParleyPage></div>,
  "parley-forms": () => <ParleyForms forms={FORMS.slice(0, 3)} onNavigate={nothing} onRename={soon} onCopy={soon} onDelete={soon} className="w-full" />,
  "parley-settings": () => (
    <ParleySettingGroup title="By email" className="w-full">
      <ParleySettingSwitch title="A new answer" hint="For every form you make from now on." value onSave={soon} />
      <ParleySettingSelect title="Language" value="en" options={[{ value: "en", label: "English" }, { value: "es", label: "Spanish" }]} onSave={soon} />
    </ParleySettingGroup>
  ),
  "parley-members": () => <div className="w-full"><ParleyMembers members={DATA.members} you="jo" seats={5} onInvite={soon} onRole={soon} onRemove={soon} /></div>,
  "parley-keys": () => <div className="w-full"><ParleyKeys keys={DATA.keys} onMake={async () => ({ secret: "plain_sample_4fz19f2c" })} onDelete={soon} /></div>,
  "parley-security": () => <div className="grid w-full gap-8"><ParleySecurity twoStep={false} onStartTwoStep={async () => ({ secret: "PLAIN SAMP LEKE Y234" })} onTwoStep={soon} onPassword={soon} sessions={DATA.security.sessions} onEndSession={soon} /></div>,
  "parley-plans": () => <Keeps<ParleyCycle> start="monthly">{(cycle, set) => <ParleyPlans plans={PLANS} current="free" cycle={cycle} onCycleChange={set} onPick={nothing} className="w-full" />}</Keeps>,
  "parley-checkout": () => <Keeps<ParleyCycle> start="monthly">{(cycle, set) => <ParleyCheckout plan={PLANS[1]} cycle={cycle} onCycleChange={set} onPay={soon} className="w-full" />}</Keeps>,
  "parley-billing": () => <div className="grid w-full gap-8"><ParleyBilling billing={DATA.billing} planName="Team" onChangePlan={nothing} onCancel={nothing} onInvoice={nothing} /></div>,
  "parley-builder-screen": () => <Still><ParleyBuilderScreen content={SPRING.draft} selected={SPRING.draft.questions[2].id} onSelect={nothing} onEdit={nothing} /></Still>,
  "parley-answers-screen": () => <Still><ParleyAnswersScreen name={SPRING.name} content={SPRING.draft} answers={SPRING_ANSWERS} views={173} view="summary" onViewChange={nothing} onOpenChange={nothing} onChange={nothing} onTag={nothing} onDelete={nothing} /></Still>,
  "parley-look-screen": () => <Still><ParleyLookScreen content={SPRING.draft} themes={THEMES} onEdit={nothing} /></Still>,
  "parley-forms-screen": () => <Still><ParleyFormsScreen forms={FORMS} view="cards" onViewChange={nothing} onNew={nothing} onRename={soon} many={{ onMove: soon, onClosed: soon, onDelete: soon }} binHref="#" /></Still>,
  "parley-start-screen": () => <Still><ParleyStartScreen templatesHref="#" closeHref="#" onBlank={nothing} onDescribe={nothing} onPaste={nothing} /></Still>,
  "parley-templates-screen": () => <Still><ParleyTemplatesScreen templates={READY} groups={TEMPLATE_GROUPS} onUse={nothing} /></Still>,
  "parley-preview-screen": () => <Still><ParleyPreviewScreen content={SPRING.draft} backHref="#" /></Still>,
  "parley-welcome-screen": () => <Still><ParleyWelcomeScreen name="Jo" uses={USES} suggest={() => READY.slice(0, 3)} onDone={nothing} /></Still>,
  "parley-settings-screen": () => (
    <Still>
      <ParleySettingsScreen sections={SECTIONS} active="notifications" indexHref="#">
        <ParleySettingGroup title="By email">
          <ParleySettingSwitch title="A new answer" value onSave={nothing} />
          <ParleySettingSwitch title="The week in short" hint="How your forms did, every Monday." value onSave={nothing} />
        </ParleySettingGroup>
      </ParleySettingsScreen>
    </Still>
  ),
  "parley-plans-screen": () => <Still><ParleyPlansScreen title="Pick the plan that fits" plans={PLANS} current="free" cycle="monthly" onCycleChange={nothing} onPick={nothing} closeHref="#" questions={PLAN_QUESTIONS} /></Still>,
  "parley-checkout-screen": () => <Still><ParleyCheckoutScreen plan={PLANS[1]} cycle="monthly" onCycleChange={nothing} onPay={nothing} backHref="#" doneHref="#" /></Still>,
};

/* The parts of the bigger areas. The code of an area loads with the first part of it. */
const from = (load: () => Promise<Demos>) => later<{ name: string }>(() => load().then((demos) => ({ default: ({ name }) => demos[name]?.() })));
const AREAS = [
  { names: /^parley-(map|acts|quiz-setup|quiz-marks|quiz-results|variables|logic-screen)$/, Area: from(() => import("./parley-logic").then((file) => file.LOGIC_DEMOS)) },
  { names: /^parley-(two-step|articles|article|ask-help|news|shortcuts|(two-step|help|article|news|lost)-screen)$/, Area: from(() => import("./parley-help").then((file) => file.HELP_DEMOS)) },
  { names: /^parley-(landing-(list|ideas|editor|view|numbers)|(landings|landing-start|landing|open-landing)-screen)$/, Area: from(() => import("./parley-landing").then((file) => file.LANDING_DEMOS)) },
  { names: /^parley-(join|space-people|activity|usage|limit-bar|plan-change|plan-cancel|bill-to|invoice|(join|space|change-plan|cancel-plan|invoice)-screen)$/, Area: from(() => import("./parley-team").then((file) => file.TEAM_DEMOS)) },
  { names: /^parley-(pulse|latest|notices|found|bin|search-dialog|(overview|latest|search|bin)-screen)$/, Area: from(() => import("./parley-home").then((file) => file.HOME_DEMOS)) },
  { names: /^parley-(logo|logo-field|theme-fields|kit-.*|kits-screen)$/, Area: from(() => import("./parley-brand").then((file) => file.BRAND_DEMOS)) },
  { names: /^parley-(comments|versions|versions-screen|changes|form-check|translate-screen|language-picker)$/, Area: from(() => import("./parley-review").then((file) => file.REVIEW_DEMOS)) },
  { names: /^parley-(automation-(steps|list|ideas|numbers|people|screen)|runs|automations-screen)$/, Area: from(() => import("./parley-automations").then((file) => file.AUTOMATIONS_DEMOS)) },
  { names: /^parley-(people-table|person-timeline|person-dialog|people-import|send-form|contact-fields|contacts-screen|person-screen)$/, Area: from(() => import("./parley-contacts").then((file) => file.CONTACTS_DEMOS)) },
  { names: /^parley-(share-link|sources|embed|link-card|pictures|addresses|form-settings|form-screen|share-screen)$/, Area: from(() => import("./parley-share").then((file) => file.SHARE_DEMOS)) },
  { names: /^parley-(insert|mail-editor|mail-preview|sent-mails|own-words|messages-screen)$/, Area: from(() => import("./parley-messages").then((file) => file.MESSAGES_DEMOS)) },
  { names: /^parley-(booking|signature|form-payment|card|recorder)$/, Area: from(() => import("./parley-asking").then((file) => file.ASKING_DEMOS)) },
  { names: /^parley-(report|report-editor|report-screen|compare|over-time|topics|columns|download|saved-views)$/, Area: from(() => import("./parley-answers").then((file) => file.ANSWERS_DEMOS)) },
];

/** One part of Parley, alive and in its own look. */
export function ParleyDemo({ name }: { name: string }) {
  const Demo = DEMOS[name];
  const Area = AREAS.find((area) => area.names.test(name))?.Area;
  const screen = name.endsWith("-screen");
  return (
    <ParleyLook className={screen ? "overflow-hidden rounded-xl border border-line" : "flex min-w-0 items-center justify-center overflow-hidden rounded-xl border border-line p-5 *:min-w-0 sm:p-7"}>
      {Demo ? <Demo /> : Area && <Area name={name} />}
    </ParleyLook>
  );
}
