"use client";

import { useState } from "react";

import { SetupSteps, type SetupStep } from "@/components/ui/setup-steps";

const STEPS: SetupStep[] = [
  { id: "name", title: "Name your workspace", text: "It is what your team sees at the top of every page.", action: "Name it" },
  { id: "team", title: "Invite your team", text: "Add the people you work with. They get an email.", action: "Send invites" },
  { id: "data", title: "Bring in your data", text: "Import a CSV, or start with a few examples.", action: "Import" },
  { id: "pay", title: "Add a card", text: "You pay nothing until your trial ends.", action: "Add card" },
  { id: "live", title: "Go live", text: "Turn it on for your customers. You can turn it off again.", action: "Go live" },
];

export default function SetupStepsDemo() {
  /* Closing it starts the demo again. */
  const [round, setRound] = useState(0);
  return (
    <SetupSteps
      key={round}
      steps={STEPS}
      defaultDone={["name"]}
      onDo={() => new Promise<void>((done) => setTimeout(done, 700))}
      onClose={() => setRound(round + 1)}
    />
  );
}
