"use client";

import { PlainMark } from "@/components/blocks/plain-mark";
import { RailOnboardingScreen, type RailAnswers, type RailOnboardingStep, type RailPhoto } from "@/components/screens/rail-onboarding-screen";

import { photoAt } from "../samples/free-photo";
import { later, useSteps } from "./shared";

const STEPS: { value: RailOnboardingStep; label: string }[] = [
  { value: "service", label: "Service" },
  { value: "start", label: "Start" },
  { value: "years", label: "Years of work" },
  { value: "qualifications", label: "Background" },
  { value: "profiles", label: "Online profiles" },
  { value: "location", label: "Location" },
  { value: "photos", label: "Photos" },
  { value: "title", label: "Name of the service" },
  { value: "expertise", label: "Expertise" },
  { value: "offerings-intro", label: "Price list" },
  { value: "offerings", label: "Offerings" },
  { value: "offering-kind", label: "Offering: type" },
  { value: "offering-photo", label: "Offering: photo" },
  { value: "offering-title", label: "Offering: name" },
  { value: "offering-text", label: "Offering: description" },
  { value: "offering-price", label: "Offering: price" },
  { value: "requirements", label: "Terms" },
  { value: "submit", label: "Last look" },
  { value: "submitted", label: "Sent" },
];

const SAMPLES: RailPhoto[] = [
  { id: "sample-vase", name: "Vase with a branch", url: photoAt("vase-celadon") },
  { id: "sample-beach", name: "Beach from above", url: photoAt("gallery-shore") },
  { id: "sample-dunes", name: "Dunes at sunset", url: photoAt("gallery-dunes") },
  { id: "sample-city", name: "Street in the morning", url: photoAt("pin-cities-1") },
  { id: "sample-chair", name: "Chair with sunflowers", url: photoAt("cosy-corner") },
];

const DRAFT: Partial<RailAnswers> = {
  service: "photography",
  years: 6,
  qualifications: { experience: "Shot the opening season of a small theatre, on stage and behind it", training: "Two years as an assistant in a portrait studio" },
  area: { place: "Lisbon", radius: 12 },
  photos: SAMPLES,
  title: "Portraits by Jo",
  expertise: "I work with daylight, one lens and no rush",
  offerings: [
    { id: "offering-1", kind: "portrait", photo: "sample-chair", title: "Portrait session", text: "One hour in the studio or outside. You get ten edited photos in a private album within a week.", price: 90, unit: "session" },
    { id: "offering-2", kind: "family", photo: "sample-beach", title: "Family morning", text: "Two easy hours on the beach, before it gets busy.", price: 140, unit: "session" },
  ],
};

/* Opened in the middle, a step has the answers of the steps before it. */
function draftFor(past: (step: RailOnboardingStep) => boolean): Partial<RailAnswers> {
  return {
    ...(past("service") && { service: DRAFT.service }),
    ...(past("years") && { years: DRAFT.years }),
    ...(past("qualifications") && { qualifications: DRAFT.qualifications }),
    ...(past("location") && { area: DRAFT.area }),
    ...(past("photos") && { photos: DRAFT.photos }),
    ...(past("title") && { title: DRAFT.title }),
    ...(past("expertise") && { expertise: DRAFT.expertise }),
    ...(past("offerings-intro") && { offerings: DRAFT.offerings }),
    ...(past("requirements") && { agreed: true }),
  };
}

/*
 * Beside the mark on a phone, narrower under 380 so it stays off the first tile. Under 360 the tiles
 * need all of that line, so it goes between the step and Save. On a wide window it is in the line of the header.
 */
const BESIDE = "bottom-auto max-md:top-2.5 max-md:left-[57px] max-md:[&_button]:w-16 max-md:[&_button]:px-2.5 max-[23.75rem]:[&_button]:w-11 max-[23.75rem]:[&_button_span]:hidden max-[22.5rem]:top-[58px] max-[22.5rem]:left-[182px] max-[22.5rem]:[&_button]:h-7 md:top-[34px] md:max-lg:left-52 lg:left-auto lg:right-48";

export default function RailOnboardingScreenPreview() {
  const { from, picked, setAt, finish, past, picker } = useSteps(STEPS, true, "Your listing is sent", BESIDE);
  return (
    <>
      <RailOnboardingScreen
        key={picked}
        logo={<PlainMark small={false} />}
        personName="Jo Rivera"
        defaultStep={from}
        defaultAnswers={draftFor(past)}
        samplePhotos={SAMPLES}
        onStepChange={setAt}
        onSave={async (answers, step) => {
          await later(500);
          /* Name the service "Taken" to see a save that fails. */
          if (step === "title" && answers.title.toLowerCase() === "taken") return { error: "Another listing has that name. Try a different one." };
        }}
        onUpload={() => later(1100)}
        onSubmit={() => later(1600)}
        onExit={() => later(700)}
        onDone={finish}
        termsHref="#"
        rulesHref="#"
        cancellationHref="#"
        privacyHref="#"
        homeHref="#"
      />
      {picker}
    </>
  );
}
