"use client";

import { sampleAnswers, sampleData, sampleMails, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { ParleyInsert } from "@/components/parley/blocks/insert";
import { ParleyMailEditor } from "@/components/parley/blocks/mail-editor";
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview";
import { ParleyOwnWords } from "@/components/parley/blocks/own-words";
import { ParleySentMails } from "@/components/parley/blocks/sent-mails";
import { ParleyMessagesScreen } from "@/components/parley/screens/messages-screen";
import { mailOf } from "@/lib/form-mail";
import { nameIn, type FormMail } from "@/lib/form-model";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const ANSWERS = sampleAnswers();
const FORMS = sampleData(SAMPLE_ACCOUNT, ANSWERS).forms;
const SPRING = FORMS.find((form) => form.id === "spring")!;
const CONTENT = SPRING.draft;
const ANSWER = ANSWERS.find((one) => one.formId === "spring" && one.finishedAt)!;
const MAIL: FormMail = SPRING.settings.mails!.thanks!;
const ABOUT = { name: SPRING.name, by: "Fernhill Studio", owner: SAMPLE_ACCOUNT.email };
const READY = mailOf({ kind: "thanks", mail: MAIL, content: CONTENT, answer: ANSWER, ...ABOUT })!;

export const MESSAGES_DEMOS: Demos = {
  "parley-insert": () => (
    <Keeps start="See you soon,">
      {(text, set) => (
        <div className="grid justify-items-center gap-3">
          <p>{nameIn(text, CONTENT)}</p>
          <ParleyInsert content={CONTENT} label="Goes at the end" onPick={(id) => set(`${text} {{${id}}}`)} />
        </div>
      )}
    </Keeps>
  ),
  "parley-mail-editor": () => <Keeps start={{ mail: MAIL, on: true }}>{({ mail, on }, set) => <div className="w-full max-w-[400px]"><ParleyMailEditor kind="thanks" content={CONTENT} mail={mail} on={on} owner={ABOUT.owner} onOn={(next) => set({ mail, on: next })} onChange={(next) => set({ mail: next, on })} /></div>}</Keeps>,
  "parley-mail-preview": () => <ParleyMailPreview mail={READY} title="The email to them" className="w-full max-w-[640px]" />,
  "parley-sent-mails": () => <div className="w-full"><ParleySentMails mails={sampleMails(FORMS).slice(0, 12)} onAgain={soon} /></div>,
  "parley-own-words": () => <Keeps start={{ ...CONTENT, words: { next: "Go on" } as Record<string, string> | undefined }}>{(content, set) => <div className="max-h-[480px] w-full max-w-[680px] overflow-y-auto p-1"><ParleyOwnWords content={content} onEdit={(next) => set({ ...next, words: next.words })} /></div>}</Keeps>,
  "parley-messages-screen": () => <Still><ParleyMessagesScreen {...ABOUT} content={CONTENT} live={CONTENT} settings={SPRING.settings} answer={ANSWER} view="thanks" onViewChange={nothing} onEdit={nothing} onSettings={nothing} onTest={nothing} onLoadMails={nothing} onAgain={nothing} /></Still>,
};
