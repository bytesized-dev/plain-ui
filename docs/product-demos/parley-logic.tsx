"use client";

import { sampleAnswers } from "@/components/parley/app/sample-data";
import { TEMPLATES } from "@/components/parley/app/templates";
import { ParleyActs } from "@/components/parley/blocks/acts";
import { ParleyMap } from "@/components/parley/blocks/map";
import { ParleyQuizMark, ParleyReview } from "@/components/parley/blocks/quiz-marks";
import { ParleyQuizResults } from "@/components/parley/blocks/quiz-results";
import { ParleyQuizSetup } from "@/components/parley/blocks/quiz-setup";
import { ParleyLinkValues, ParleyVariables } from "@/components/parley/blocks/variables";
import { ParleyLogicScreen } from "@/components/parley/screens/logic-screen";
import { themeStyle } from "@/components/parley/ui/theme";
import { wordsFor } from "@/lib/form-words";

import { Keeps, nothing, Still, type Demos } from "./parley-parts";

const contentOf = (id: string) => TEMPLATES.find((one) => one.id === id)!.content;
const QUIZ = contentOf("knowledge-quiz");
const PRICE = { ...contentOf("price"), hidden: ["source"] };
const SHOPS = contentOf("wholesale");
const LINK = "https://forms.example.com/to/party-price";
const SAID = { first: ["wet"], leather: false, handle: ["leather"], times: 2, name: ["slip"] };

export const LOGIC_DEMOS: Demos = {
  "parley-map": () => <Keeps start={SHOPS.questions[0].id}>{(selected, set) => <ParleyMap content={SHOPS} selected={selected} onSelect={set} className="h-[360px] w-full rounded-xl border border-line" />}</Keeps>,
  "parley-acts": () => (
    <Keeps start={PRICE}>
      {(content, set) => (
        <div className="max-h-[480px] w-full max-w-[340px] overflow-y-auto">
          <ParleyActs content={content} question={content.questions[0]} onQuestion={(change) => set({ ...content, questions: content.questions.with(0, { ...content.questions[0], ...change }) })} />
        </div>
      )}
    </Keeps>
  ),
  "parley-quiz-setup": () => <Keeps start={{ ...QUIZ, questions: QUIZ.questions.slice(0, 2) }}>{(content, set) => <div className="w-full max-w-[680px]"><ParleyQuizSetup content={content} onEdit={set} /></div>}</Keeps>,
  "parley-quiz-marks": () => (
    <div style={themeStyle(QUIZ.theme)} className="@container w-full rounded-xl p-6">
      <ParleyQuizMark question={QUIZ.questions[0]} value={SAID.first} words={wordsFor("en")} />
      <ParleyReview content={QUIZ} ids={QUIZ.questions.map((one) => one.id)} values={SAID} say={(text) => text} words={wordsFor("en")} />
    </div>
  ),
  "parley-quiz-results": () => <div className="w-full"><ParleyQuizResults content={QUIZ} answers={sampleAnswers().filter((one) => one.formId === "quiz")} /></div>,
  "parley-variables": () => <Keeps start={PRICE}>{(content, set) => <div className="grid w-full max-w-[680px] gap-10"><ParleyVariables content={content} onEdit={set} /><ParleyLinkValues content={content} link={LINK} onEdit={set} /></div>}</Keeps>,
  "parley-logic-screen": () => <Still><ParleyLogicScreen content={SHOPS} link={LINK} view="map" onViewChange={nothing} selected={SHOPS.questions[0].id} onSelect={nothing} onEdit={nothing} /></Still>,
};
