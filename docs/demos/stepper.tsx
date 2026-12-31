"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Stepper, StepperItem } from "@/components/ui/stepper";

const STEPS = [
  ["Add the kit", "One command"],
  ["Pick a look", "Light or dark"],
  ["Build", "Your first page"],
];

export default function StepperDemo() {
  const [step, setStep] = useState(1);
  return (
    <div className="grid w-full max-w-[380px] gap-7">
      <Stepper value={step} aria-label="Setup">
        {STEPS.map(([title, text]) => (
          <StepperItem key={title} title={title} description={text} />
        ))}
      </Stepper>
      <div className="flex items-center gap-2">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button disabled={step === STEPS.length} onClick={() => setStep(step + 1)}>
          {step >= STEPS.length - 1 ? "Finish" : "Continue"}
        </Button>
        {step === STEPS.length && (
          <Button variant="ghost" onClick={() => setStep(0)}>
            Start again
          </Button>
        )}
      </div>
    </div>
  );
}
