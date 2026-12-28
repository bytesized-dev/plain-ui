"use client";

import * as React from "react";

import { SAMPLE_ACCOUNT, sampleAnswers, sampleData } from "@/components/parley/app/sample-data";
import { sampleTopics } from "@/components/parley/app/sample-topics";
import { ParleyColumns } from "@/components/parley/blocks/columns";
import { ParleyCompare } from "@/components/parley/blocks/compare";
import { ParleyDownload } from "@/components/parley/blocks/download";
import { ParleyOverTime } from "@/components/parley/blocks/over-time";
import { ParleyReport } from "@/components/parley/blocks/report";
import { ParleyReportEditor } from "@/components/parley/blocks/report-editor";
import { ParleySavedViews } from "@/components/parley/blocks/saved-views";
import { ParleyTopics } from "@/components/parley/blocks/topics";
import { ParleyReportScreen } from "@/components/parley/screens/report-screen";
import { columnsOf, reportOf } from "@/lib/form-answers";
import type { FormColumns, FormFilter, FormView } from "@/lib/form-model";

import { Keeps, nothing, Opens, soon, Still, type Demos } from "./parley-parts";

const ALL = sampleAnswers();
const FORM = sampleData(SAMPLE_ACCOUNT, ALL).forms.find((form) => form.id === "workshop")!;
const CONTENT = FORM.draft;
const ANSWERS = ALL.filter((answer) => answer.formId === FORM.id && !answer.spam);
const REPORT = FORM.report!;
const PAGE = reportOf(CONTENT, ANSWERS, REPORT);
const LINK = `https://example.com/report/${REPORT.slug}`;
/* Two questions are enough to see how it works. */
const FEW = { ...CONTENT, questions: CONTENT.questions.filter((question) => ["rating", "choice", "scale"].includes(question.kind)).slice(0, 3) };

function Views() {
  const [views, setViews] = React.useState<FormView[]>(FORM.saved!);
  const [filter, setFilter] = React.useState<FormFilter>(FORM.saved![0].filter);
  return <ParleySavedViews views={views} filter={filter} onPick={setFilter} onSave={(view) => setViews(view.id ? views.map((one) => (one.id === view.id ? { ...one, ...view, id: one.id } : one)) : [...views, { ...view, id: view.name }])} onDelete={(id) => setViews(views.filter((one) => one.id !== id))} />;
}

export const ANSWERS_DEMOS: Demos = {
  "parley-saved-views": () => <Views />,
  "parley-columns": () => <Opens label="Columns">{(open, set) => <Keeps<FormColumns | undefined> start={undefined}>{(columns, setColumns) => <ParleyColumns open={open} onOpenChange={set} columns={columnsOf(CONTENT, columns)} onSave={setColumns} />}</Keeps>}</Opens>,
  "parley-download": () => <Opens label="Download">{(open, set) => <ParleyDownload open={open} onOpenChange={set} name={FORM.name} content={CONTENT} columns={columnsOf(CONTENT)} answers={ANSWERS} shown={ANSWERS.slice(0, 12)} />}</Opens>,
  "parley-compare": () => <div className="w-full"><ParleyCompare content={{ ...FEW, hidden: CONTENT.hidden }} answers={ANSWERS} /></div>,
  "parley-over-time": () => <div className="w-full"><ParleyOverTime content={CONTENT} answers={ANSWERS} /></div>,
  "parley-topics": () => (
    <div className="w-full">
      <ParleyTopics
        content={CONTENT}
        answers={ANSWERS}
        onFind={async (id) => {
          await soon();
          return sampleTopics(ANSWERS, id);
        }}
        onPick={nothing}
        onOpen={nothing}
      />
    </div>
  ),
  "parley-report": () => <ParleyReport report={{ ...PAGE, results: PAGE.results.slice(0, 2) }} by="Fernhill Studio" heading="h2" />,
  "parley-report-editor": () => <Keeps start={REPORT}>{(report, set) => <ParleyReportEditor report={report} content={CONTENT} link={LINK} onChange={(change) => set({ ...report, ...change })} onNewLink={soon} className="w-full max-w-[340px]" />}</Keeps>,
  "parley-report-screen": () => <Still><ParleyReportScreen report={REPORT} page={PAGE} content={CONTENT} link={LINK} by="Fernhill Studio" backHref="#" onChange={nothing} onNewLink={nothing} /></Still>,
};
