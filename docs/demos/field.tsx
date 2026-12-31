"use client";

import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function FieldDemo() {
  return (
    <FieldGroup className="w-full max-w-[300px]">
      <Field>
        <FieldLabel htmlFor="field-name">Name on the license</FieldLabel>
        <Input id="field-name" defaultValue="Jo Rivera" aria-describedby="field-name-hint" />
        <FieldDescription id="field-name-hint">It is on your receipt too.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel htmlFor="field-folder">Project folder</FieldLabel>
        <Input id="field-folder" defaultValue="my app" aria-invalid aria-describedby="field-folder-error" />
        <FieldError id="field-folder-error">Use letters, numbers and dashes only.</FieldError>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="field-updates">Email me updates</FieldLabel>
          <FieldDescription id="field-updates-hint">Only when something new is out.</FieldDescription>
        </FieldContent>
        <Switch id="field-updates" aria-describedby="field-updates-hint" />
      </Field>
    </FieldGroup>
  );
}
