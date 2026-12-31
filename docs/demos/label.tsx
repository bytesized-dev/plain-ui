"use client";

import { useId } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function LabelDemo() {
  const id = useId();
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2.5">
        <Checkbox id={`${id}-a`} defaultChecked />
        <Label htmlFor={`${id}-a`}>Email me new components</Label>
      </div>
      <div className="flex items-center gap-2.5">
        <Checkbox id={`${id}-b`} disabled />
        <Label htmlFor={`${id}-b`}>Save my place in a list</Label>
      </div>
    </div>
  );
}
