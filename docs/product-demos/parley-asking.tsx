"use client";

import * as React from "react";

import { THEMES } from "@/components/parley/app/themes";
import { ParleyBooking } from "@/components/parley/blocks/booking";
import { useCard } from "@/components/parley/blocks/card";
import { ParleyFormPayment, type ParleyReceipt } from "@/components/parley/blocks/form-payment";
import { ParleyRecorder } from "@/components/parley/blocks/recorder";
import { ParleySignature, type ParleySignatureValue } from "@/components/parley/blocks/signature";
import { ParleyButton } from "@/components/parley/ui/button";
import { themeStyle } from "@/components/parley/ui/theme";
import { makeQuestion, timesFrom, type FormFile } from "@/lib/form-model";
import { wordsFor } from "@/lib/form-words";

import { Keeps, soon, type Demos } from "./parley-parts";

const WORDS = wordsFor("en");
const BOOKING = makeQuestion("booking", "When?");
const PAYMENT = { ...makeQuestion("payment", "The deposit"), price: 2500 };

/* These stand inside a form, so they take its colours. */
function Themed({ children }: { children: React.ReactNode }) {
  return (
    <div style={themeStyle(THEMES[0])} className="@container w-full rounded-xl p-4">
      {children}
    </div>
  );
}

function Card() {
  const root = React.useRef<HTMLDivElement>(null);
  const { check, fields } = useCard(root);
  return (
    <div ref={root} className="grid w-full max-w-sm gap-4">
      {fields}
      <ParleyButton type="button" className="w-fit" onClick={check}>
        Check the card
      </ParleyButton>
    </div>
  );
}

export const ASKING_DEMOS: Demos = {
  "parley-booking": () => (
    <Themed>
      <Keeps<string | undefined> start={undefined}>
        {(time, set) => (
          <ParleyBooking
            question={BOOKING}
            value={time}
            onValueChange={set}
            onTimes={async (question, from, days) => {
              await soon();
              return timesFrom(question.times!, from, days).filter((_, n) => n % 3);
            }}
            words={WORDS}
          />
        )}
      </Keeps>
    </Themed>
  ),
  "parley-signature": () => <Themed><Keeps<ParleySignatureValue | undefined> start={undefined}>{(value, set) => <ParleySignature value={value} onValueChange={set} words={WORDS} />}</Keeps></Themed>,
  "parley-form-payment": () => (
    <Themed>
      <Keeps<ParleyReceipt | undefined> start={undefined}>
        {(receipt, set) => (
          <ParleyFormPayment
            question={PAYMENT}
            value={receipt}
            onValueChange={set}
            onPay={async (question, card) => {
              await soon();
              return { receipt: { id: "pay-1", amount: String(question.price), currency: "USD", last4: card.number.slice(-4) } };
            }}
            words={WORDS}
          />
        )}
      </Keeps>
    </Themed>
  ),
  "parley-card": () => <Card />,
  "parley-recorder": () => <Themed><Keeps<FormFile[] | undefined> start={undefined}>{(files, set) => <ParleyRecorder kind="voice" value={files} onValueChange={set} words={WORDS} />}</Keeps></Themed>,
};
