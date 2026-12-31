"use client";

import { PlainMark } from "@/components/blocks/plain-mark";
import { TilesOnboardingScreen, type TilesOnboardingAnswers, type TilesOnboardingStep } from "@/components/screens/tiles-onboarding-screen";

import { photoAt } from "../samples/free-photo";
import { later, useSteps } from "./shared";

const STEPS: { value: TilesOnboardingStep; label: string }[] = [
  { value: "platform", label: "Where to begin" },
  { value: "about", label: "About you" },
  { value: "source", label: "How you heard" },
  { value: "role", label: "Who you are" },
  { value: "uses", label: "What to make" },
  { value: "plan", label: "Plan" },
  { value: "setup", label: "Setting up" },
  { value: "tour", label: "Studio: tour" },
  { value: "sharing", label: "Studio: sharing" },
  { value: "agent-type", label: "Agents: kind" },
  { value: "agent-use", label: "Agents: job" },
  { value: "agent", label: "Agents: name" },
  { value: "done", label: "All set" },
];

/* What was answered before the step the demo starts on. */
function answered(from: TilesOnboardingStep): Partial<TilesOnboardingAnswers> {
  const at = STEPS.findIndex((step) => step.value === from);
  return {
    ...(from.startsWith("agent") && { platform: "agents" }),
    ...(at > 1 && { name: "Jo Rivera", ofAge: true }),
    ...(at > 2 && { source: "friends" }),
    ...(at > 3 && { role: "creator" }),
    ...(at > 4 && { uses: ["images-film", "read-aloud", "podcasts"] }),
  };
}

/* Free photos. They are listed in THIRD_PARTY_NOTICES.md. */
const PICTURES = ["gallery-dunes", "pin-forests-1", "pin-records-1", "gallery-shore", "pin-cities-1", "pin-balloons-1", "gallery-lamp", "pin-fruit-1"].map(photoAt);

export default function TilesOnboardingScreenPreview() {
  const { from, picked, setAt, finish, picker } = useSteps(STEPS, false, "Setup is finished");
  return (
    <>
      <TilesOnboardingScreen
        key={picked}
        logo={<PlainMark />}
        pictures={PICTURES}
        defaultStep={from}
        defaultAnswers={answered(from)}
        onStepChange={setAt}
        /* The name "error" is not saved, to show what a failed save looks like. */
        onSave={async ({ name }, step) => {
          await later(350);
          if (step === "about" && name.toLowerCase() === "error") return { error: "That name could not be saved. Try another one." };
        }}
        /* The Enterprise plan has nobody to talk to in this demo, so it fails. */
        onPlan={async (plan) => {
          await later();
          if (plan === "enterprise") return { error: "Nobody is there to talk to in this demo. Pick another plan." };
        }}
        onSetup={() => later(3200)}
        onCreateAgent={() => later()}
        onDone={finish}
        plansHref="#"
        termsHref="#"
      />
      {picker}
    </>
  );
}
