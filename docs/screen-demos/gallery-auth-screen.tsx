"use client";

import { PlainMark } from "@/components/blocks/plain-mark";
import { GalleryAuthScreen, type GalleryAuthStep, type GalleryImage } from "@/components/screens/gallery-auth-screen";
import { photoAt } from "@/docs/samples/free-photo";

import { later, useSteps } from "./shared";

const STEPS: { value: GalleryAuthStep; label: string }[] = [
  { value: "log-in", label: "Log in" },
  { value: "sign-up", label: "Sign up" },
  { value: "create-password", label: "Choose a password" },
  { value: "name", label: "Name" },
  { value: "age", label: "Age" },
  { value: "interests", label: "Interests" },
  { value: "done", label: "Signed up" },
  { value: "reset", label: "Reset password" },
  { value: "sent", label: "Check your inbox" },
  { value: "new-password", label: "New password" },
  { value: "changed", label: "Password updated" },
];

/* The first and the last are the wide ones, and the others are tall. */
const IMAGES: GalleryImage[] = [
  ["lamp", "A lamp on a small table in a pale room"],
  ["room", "A corner of a dining room with three framed prints"],
  ["flowers", "Pink peonies in a stone pot"],
  ["dunes", "Sand dunes at sunset"],
  ["plants", "Green plants in pots by a pale wall"],
  ["steps", "A staircase seen from above"],
  ["fruit", "A bowl of fruit"],
  ["shore", "A sandy beach and green water from above"],
].map(([name, alt], n) => ({ src: photoAt(`gallery-${name}`), alt, ...(n % 7 ? { width: 600, height: 800 } : { width: 800, height: 640 }) }));

/* A password under eight characters is the wrong one here, to show what that looks like. */
export default function GalleryAuthScreenPreview() {
  const { from, picked, setAt, finish, picker } = useSteps(STEPS, true);
  return (
    <>
      <GalleryAuthScreen
        key={picked}
        logo={<PlainMark small={false} className="size-10" />}
        images={IMAGES}
        defaultStep={from}
        defaultEmail={from === "create-password" || from === "sent" || from === "new-password" ? "jo@plain.dev" : ""}
        onStepChange={setAt}
        onLogIn={async ({ password }) => {
          await later();
          if (password.length < 8) return "That email and password don't match";
        }}
        onSignUp={() => later()}
        onProfile={() => later()}
        onSendLink={() => later()}
        onNewPassword={() => later()}
        onDone={finish}
        homeHref="#"
        contactHref="#"
        termsHref="#"
        privacyHref="#"
      />
      {picker}
    </>
  );
}
