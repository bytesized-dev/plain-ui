"use client";

import { sampleAnswers, sampleContacts, sampleData, sampleMails, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data";
import { ParleyContactFields } from "@/components/parley/blocks/contact-fields";
import { ParleyPeopleImport } from "@/components/parley/blocks/people-import";
import { ParleyPeopleTable } from "@/components/parley/blocks/people-table";
import { ParleyPersonDialog } from "@/components/parley/blocks/person-dialog";
import { ParleyPersonTimeline } from "@/components/parley/blocks/person-timeline";
import { ParleySendForm } from "@/components/parley/blocks/send-form";
import { ParleyContactsScreen } from "@/components/parley/screens/contacts-screen";
import { ParleyPersonScreen } from "@/components/parley/screens/person-screen";
import { eventsOf } from "@/lib/form-contacts";

import { Keeps, nothing, Opens, soon, Still, type Demos } from "./parley-parts";

const ANSWERS = sampleAnswers();
const DATA = sampleData(SAMPLE_ACCOUNT, ANSWERS);
const ALL = sampleContacts(DATA.forms, ANSWERS);
const MAILS = sampleMails(DATA.forms);
const FORMS = DATA.forms.filter((form) => form.live).map(({ id, name }) => ({ id, name }));
const nameOf = ({ formId }: { formId: string }) => DATA.forms.find((form) => form.id === formId)?.name ?? "A form";
/* The one with the most to show. */
const EVENTS = ALL.contacts.slice(0, 60).map((person) => ({ person, events: eventsOf(person, { forms: DATA.forms, answers: ANSWERS, mails: MAILS }) })).sort((a, b) => b.events.length - a.events.length)[0];
const USED = Object.fromEntries(ALL.fields.map((field) => [field.id, ALL.contacts.filter((one) => one.fields[field.id]).length]));

export const CONTACTS_DEMOS: Demos = {
  "parley-people-table": () => <Keeps start={ALL.contacts.slice(0, 6)}>{(people, set) => <div className="w-full"><ParleyPeopleTable people={people} groups={ALL.groups} hrefOf={() => "#"} onNavigate={nothing} onGroup={(ids, group, on) => set(people.map((one) => (ids.includes(one.id) ? { ...one, groups: [...one.groups.filter((id) => id !== group), ...(on ? [group] : [])] } : one)))} onDelete={(ids) => set(people.filter((one) => !ids.includes(one.id)))} /></div>}</Keeps>,
  "parley-person-timeline": () => <div className="w-full max-w-md"><ParleyPersonTimeline events={EVENTS.events} addedAt={EVENTS.person.addedAt} from="form" nameOf={nameOf} hrefOf={() => "#"} onNavigate={nothing} /></div>,
  "parley-person-dialog": () => <Opens label="Change a person">{(open, set) => <ParleyPersonDialog open={open} onOpenChange={set} person={EVENTS.person} groups={ALL.groups} fields={ALL.fields} onSave={soon} />}</Opens>,
  "parley-people-import": () => <div className="w-full max-w-xl"><ParleyPeopleImport fields={ALL.fields} groups={ALL.groups} onImport={async (people) => (await soon(), { added: people.length, changed: 0 })} onDone={nothing} /></div>,
  "parley-send-form": () => <Opens label="Send a form">{(open, set) => <ParleySendForm open={open} onOpenChange={set} people={ALL.contacts.slice(0, 12)} forms={FORMS} onSend={soon} />}</Opens>,
  "parley-contact-fields": () => <Keeps start={ALL.fields}>{(fields, set) => <div className="grid w-full gap-6"><ParleyContactFields fields={fields} used={USED} onSave={({ id, ...field }) => set(id ? fields.map((one) => (one.id === id ? { ...field, id } : one)) : [...fields, { ...field, id: `field-${fields.length}-${field.name}` }])} onDelete={(id) => set(fields.filter((one) => one.id !== id))} /></div>}</Keeps>,
  "parley-contacts-screen": () => <Still><ParleyContactsScreen {...ALL} forms={FORMS} hrefOf={() => "#"} groupHref={() => "#"} importHref="#" fieldsHref="#" onNavigate={nothing} onAdd={nothing} onGroup={nothing} onDelete={nothing} onSaveGroup={nothing} onDeleteGroup={nothing} onSend={nothing} onDownload={nothing} /></Still>,
  "parley-person-screen": () => <Still><ParleyPersonScreen {...ALL} {...EVENTS} forms={FORMS} nameOf={nameOf} hrefOf={() => "#"} backHref="#" onNavigate={nothing} onSave={nothing} onDelete={nothing} onSend={nothing} /></Still>,
};
