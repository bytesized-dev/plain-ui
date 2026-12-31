"use client";

import * as React from "react";

import { sampleAnswers, sampleData, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { ParleyAddresses } from "@/components/parley/blocks/addresses";
import { ParleyEmbed } from "@/components/parley/blocks/embed";
import { ParleyFormSettings } from "@/components/parley/blocks/form-settings";
import { ParleyLinkCard } from "@/components/parley/blocks/link-card";
import { ParleyPictures } from "@/components/parley/blocks/pictures";
import { ParleyShareLink } from "@/components/parley/blocks/share-link";
import { ParleySources } from "@/components/parley/blocks/sources";
import { ParleyFormScreen, ParleyLockedScreen } from "@/components/parley/screens/form-screen";
import { ParleyShareScreen, type ParleyShareView } from "@/components/parley/screens/share-screen";
import { ParleyArt } from "@/components/parley/ui/art";
import { ParleyButton } from "@/components/parley/ui/button";
import { ParleySegment } from "@/components/parley/ui/segment";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import type { FormCard } from "@/lib/form-model";
import type { FormAddress } from "@/lib/form-share";
import { wordsFor } from "@/lib/form-words";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const DATA = sampleData(SAMPLE_ACCOUNT, sampleAnswers());
const SPRING = DATA.forms.find((form) => form.id === "spring")!;
const LINK = `https://forms.example.com/to/${SPRING.slug}`;
const TODAY = new Date().toLocaleDateString("sv-SE");
const WAITING: FormAddress = { id: "new", host: "forms.example.com", ready: false, records: DATA.addresses![0].records.map((one, n) => ({ ...one, name: `${n ? "_check." : ""}forms.example.com`, found: false })) };

function Page() {
  const [show, setShow] = React.useState<"form" | "locked">("form");
  return (
    <div className="grid w-full gap-3">
      <ParleySegment label="Which page" className="w-fit" options={[{ value: "form", label: "The form" }, { value: "locked", label: "With a password" }]} value={show} onValueChange={setShow} />
      <Still>{show === "form" ? <ParleyFormScreen content={SPRING.draft} focus={false} /> : <ParleyLockedScreen words={wordsFor("en")} theme={SPRING.draft.theme} onOpen={async () => ({ error: "That is not the password. Try again." })} />}</Still>
    </div>
  );
}

function Share() {
  const [form, setForm] = React.useState(SPRING);
  const [view, setView] = React.useState<ParleyShareView>("link");
  return (
    <ParleyShareScreen
      form={form}
      view={view}
      onViewChange={setView}
      link={LINK}
      today={TODAY}
      addresses={DATA.addresses}
      onSlug={nothing}
      onInvite={nothing}
      onSettings={(settings) => setForm({ ...form, settings })}
      onCard={(card) => setForm({ ...form, settings: { ...form.settings, card } })}
      onSources={(sources) => setForm({ ...form, sources })}
    />
  );
}

export const SHARE_DEMOS: Demos = {
  "parley-share-link": () => <div className="w-full"><ParleyShareLink link={LINK} slug={SPRING.slug} name={SPRING.name} onSlug={soon} /></div>,
  "parley-sources": () => <Keeps start={SPRING.sources!}>{(sources, set) => <div className="w-full"><ParleySources sources={sources} link={LINK} onChange={set} /></div>}</Keeps>,
  "parley-embed": () => <div className="w-full"><ParleyEmbed link={LINK} name={SPRING.name} theme={SPRING.draft.theme} first={{ title: SPRING.draft.welcome?.title ?? SPRING.name, button: SPRING.draft.welcome?.button }} /></div>,
  "parley-link-card": () => <Keeps<FormCard> start={{ picture: "/samples/parley/clay.webp", listed: true }}>{(card, set) => <ParleyLinkCard name={SPRING.name} content={SPRING.draft} link={LINK} card={card} onChange={set} className="w-full" />}</Keeps>,
  "parley-pictures": () => (
    <Keeps start="/samples/parley/jars.webp">
      {(picture, set) => (
        <div className="grid justify-items-center gap-3">
          <span className="block h-24 w-36 overflow-hidden rounded-xl"><ParleyArt src={picture} /></span>
          <Popover>
            <PopoverTrigger asChild><ParleyButton kind="outline">Change it</ParleyButton></PopoverTrigger>
            <ParleyPictures value={picture} onValueChange={set} />
          </Popover>
        </div>
      )}
    </Keeps>
  ),
  "parley-addresses": () => <Keeps start={[...DATA.addresses!, WAITING]}>{(addresses, set) => <div className="w-full"><ParleyAddresses addresses={addresses} used={{ [DATA.addresses![0].id]: 2 }} onAdd={soon} onCheck={(id) => set(addresses.map((one) => (one.id === id ? { ...one, checkedAt: new Date().toISOString(), records: one.records.map((record, n) => ({ ...record, found: n === 0 })) } : one)))} onDelete={(id) => set(addresses.filter((one) => one.id !== id))} /></div>}</Keeps>,
  "parley-form-settings": () => <div className="w-full"><Keeps start={SPRING.settings}>{(settings, set) => <ParleyFormSettings settings={settings} answers={47} asksEmail today={TODAY} onChange={set} />}</Keeps></div>,
  "parley-form-screen": () => <Page />,
  "parley-share-screen": () => <Still><Share /></Still>,
};
