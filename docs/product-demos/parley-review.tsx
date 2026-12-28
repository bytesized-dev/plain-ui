"use client";

import { sampleAnswers, sampleData, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { sampleComments, sampleVersions } from "@/components/parley/app/sample-review";
import { SAMPLE_WORDS } from "@/components/parley/app/sample-words";
import { ParleyChanges } from "@/components/parley/blocks/changes";
import { ParleyComments } from "@/components/parley/blocks/comments";
import { ParleyFormCheck } from "@/components/parley/blocks/form-check";
import { ParleyLanguagePicker } from "@/components/parley/blocks/language-picker";
import { DRAFT, ParleyVersions } from "@/components/parley/blocks/versions";
import { ParleyTranslateScreen } from "@/components/parley/screens/translate-screen";
import { ParleyVersionsScreen } from "@/components/parley/screens/versions-screen";
import { checkForm } from "@/lib/form-check";
import type { FormContent } from "@/lib/form-model";
import { changesIn } from "@/lib/form-review";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const { forms, account } = sampleData(SAMPLE_ACCOUNT, sampleAnswers());
const SPRING = forms.find((one) => one.id === "spring")!;
const RULES = forms.find((one) => one.id === "rules")!;
const VERSIONS = sampleVersions(forms).filter((one) => one.formId === SPRING.id);
const HALF: FormContent = { ...SPRING.draft, translations: { ...SPRING.draft.translations, fr: {} } };
const said = (text: string) => ({ id: crypto.randomUUID(), by: { id: account.id, name: account.name }, at: new Date().toISOString(), text });

async function translate(language: string, texts: { key: string; text: string }[]) {
  await soon();
  return Object.fromEntries(texts.flatMap(({ key, text }) => (SAMPLE_WORDS[language]?.[text] ? [[key, SAMPLE_WORDS[language][text]]] : [])));
}

export const REVIEW_DEMOS: Demos = {
  "parley-comments": () => (
    <Keeps start={sampleComments(forms)}>
      {(list, set) => (
        <div className="w-full max-w-sm">
          <ParleyComments
            comments={list}
            about="who"
            you={account.id}
            nameOf={(id) => SPRING.draft.questions.find((one) => one.id === id)?.title ?? "Welcome"}
            onSelect={nothing}
            onSay={async (about, text) => (await soon(), set([{ ...said(text), formId: SPRING.id, about, replies: [] }, ...list]))}
            onReply={async (id, text) => (await soon(), set(list.map((one) => (one.id === id ? { ...one, replies: [...one.replies, said(text)] } : one))))}
            onDone={(id, done) => set(list.map((one) => (one.id === id ? { ...one, done } : one)))}
            onDelete={(id) => set(list.filter((one) => one.id !== id))}
          />
        </div>
      )}
    </Keeps>
  ),
  "parley-versions": () => <Keeps start={DRAFT}>{(picked, set) => <ParleyVersions versions={VERSIONS} changed selected={picked} onSelect={set} className="w-full max-w-sm" />}</Keeps>,
  "parley-changes": () => <div className="w-full max-w-2xl"><ParleyChanges changes={changesIn(VERSIONS[2].content, VERSIONS[0].content)} /></div>,
  "parley-form-check": () => <Keeps start={RULES.draft}>{(content, set) => <div className="w-full max-w-2xl"><ParleyFormCheck checks={checkForm(content)} onShow={nothing} onFix={(one) => set(one.fixed!)} /></div>}</Keeps>,
  "parley-language-picker": () => <Keeps start="en">{(language, set) => <ParleyLanguagePicker languages={["en", "es", "fr", "de"]} value={language} onChange={set} />}</Keeps>,
  "parley-translate-screen": () => <Still><Keeps start={HALF}>{(content, set) => <ParleyTranslateScreen content={content} onEdit={(change) => set(change(content))} onTranslate={translate} />}</Keeps></Still>,
  "parley-versions-screen": () => <Still><ParleyVersionsScreen versions={VERSIONS} draft={SPRING.draft} live={SPRING.live} onRestore={nothing} onNote={soon} /></Still>,
};
