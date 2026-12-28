"use client";

import { sampleAnswers, sampleData, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { sampleKits } from "@/components/parley/app/sample-kits";
import { ParleyKitColours } from "@/components/parley/blocks/kit-colours";
import { ParleyKitForms } from "@/components/parley/blocks/kit-forms";
import { ParleyKits } from "@/components/parley/blocks/kit-list";
import { ParleyKitStart } from "@/components/parley/blocks/kit-start";
import { ParleyLogoField } from "@/components/parley/blocks/logo-field";
import { ParleyThemeFields } from "@/components/parley/blocks/theme-fields";
import { ParleyKitScreen } from "@/components/parley/screens/kit-screen";
import { ParleyKitStartScreen } from "@/components/parley/screens/kit-start-screen";
import { ParleyKitsScreen } from "@/components/parley/screens/kits-screen";
import { ParleyLogo } from "@/components/parley/ui/logo";
import { kitState, themeOfKit, type FormKit } from "@/lib/form-kit";
import { mailOf } from "@/lib/form-mail";

import { Keeps, nothing, soon, Still, type Demos } from "./parley-parts";

const { forms, preferences, account } = sampleData(SAMPLE_ACCOUNT, sampleAnswers());
const [STUDIO] = sampleKits;
const USES = { [STUDIO.id]: 2 };

/* It stays on this page. */
const upload = async (file: File) => (await soon(), { src: URL.createObjectURL(file) });
const read = async () => (await soon(), { name: "Harbour Tea", colours: ["#8c2128", "#eba947", "#351d1e"] });
const rows = (kit: FormKit, all: typeof forms) => all.map((form) => ({ id: form.id, name: form.name, href: "#", state: kitState(form.draft, kit), look: form.draft.theme.name }));

export const BRAND_DEMOS: Demos = {
  "parley-logo": () => <ParleyLogo logo={STUDIO.theme.logo!} />,
  "parley-logo-field": () => <Keeps start={STUDIO.theme.logo}>{(logo, set) => <ParleyLogoField value={logo} page={STUDIO.theme.page} name="Fernhill" onUpload={upload} onValueChange={set} className="w-full max-w-xs" />}</Keeps>,
  "parley-theme-fields": () => (
    <Keeps start={STUDIO.theme}>
      {(theme, set) => (
        <div className="grid w-full max-w-xs grid-cols-[minmax(0,1fr)] gap-5">
          <ParleyThemeFields theme={theme} swatches={STUDIO.colours} onUpload={upload} onEdit={(change) => set({ ...theme, ...change })} />
        </div>
      )}
    </Keeps>
  ),
  "parley-kit-list": () => <div className="w-full max-w-3xl"><ParleyKits kits={sampleKits} first={STUDIO.id} uses={USES} hrefOf={() => "#"} onNavigate={nothing} onCopy={soon} onFirst={soon} onDelete={soon} /></div>,
  "parley-kit-start": () => <ParleyKitStart onRead={read} onUpload={upload} onMake={soon} className="w-full max-w-2xl" />,
  "parley-kit-colours": () => <Keeps start={STUDIO.colours}>{(colours, set) => <ParleyKitColours colours={colours} onChange={set} className="w-full max-w-xs" />}</Keeps>,
  "parley-kit-forms": () => (
    <Keeps start={forms.slice(3)}>
      {(all, set) => (
        <div className="w-full max-w-2xl">
          <ParleyKitForms kit={STUDIO.name} forms={rows(STUDIO, all)} onNavigate={nothing} onUse={async (ids) => (await soon(), set(all.map((form) => (ids.includes(form.id) ? { ...form, draft: { ...form.draft, theme: themeOfKit(STUDIO) } } : form))))} />
        </div>
      )}
    </Keeps>
  ),
  "parley-kits-screen": () => <Still><ParleyKitsScreen kits={sampleKits} first={STUDIO.id} uses={USES} newHref="#" hrefOf={() => "#"} onNavigate={nothing} onCopy={soon} onFirst={soon} onDelete={soon} /></Still>,
  "parley-kit-start-screen": () => <Still><ParleyKitStartScreen backHref="#" onNavigate={nothing} onRead={read} onUpload={upload} onMake={soon} /></Still>,
  "parley-kit-screen": () => (
    <Still>
      <Keeps start={{ kit: STUDIO, view: "look" as "look" | "forms" }}>
        {({ kit, view }, set) => (
          <ParleyKitScreen
            kit={kit}
            view={view}
            onView={(next) => set({ kit, view: next })}
            examples={forms.map((form) => ({ id: form.id, name: form.name, content: form.draft }))}
            mailFor={(id, theme) => {
              const form = forms.find((one) => one.id === id)!;
              return mailOf({ kind: "thanks", mail: form.settings.mails?.thanks, content: { ...form.draft, theme }, name: form.name, by: preferences.organization, owner: account.email });
            }}
            forms={rows(kit, forms)}
            onChange={(change) => set({ view, kit: { ...kit, ...change } })}
            onUse={soon}
            onUpload={upload}
            backHref="#"
            onNavigate={nothing}
            onCopy={soon}
            onFirst={soon}
            onDelete={soon}
          />
        )}
      </Keeps>
    </Still>
  ),
};
