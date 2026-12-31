"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const PLANS = [
  ["free", "Free", "Components, screens and icons"],
  ["once", "Pro, once", "Every app, yours to keep"],
  ["yearly", "Pro, yearly", "Every app, paid each year"],
];

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="once" aria-label="Plan" className="w-full max-w-[280px] gap-3.5">
      {PLANS.map(([value, title, text]) => (
        <div key={value} className="flex items-start gap-3">
          <RadioGroupItem value={value} id={`plan-${value}`} className="-mt-px" />
          <div className="grid gap-1">
            <Label htmlFor={`plan-${value}`}>{title}</Label>
            <p className="text-[13px] text-ink-2">{text}</p>
          </div>
        </div>
      ))}
    </RadioGroup>
  );
}
