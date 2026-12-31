"use client";

import { Label } from "@/components/ui/label";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field";

export default function NumberFieldDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      <NumberField defaultValue={3} min={1} max={12} id="number-columns">
        <Label htmlFor="number-columns">Columns</Label>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <NumberField defaultValue={49} min={0} step={0.5} format={{ style: "currency", currency: "USD" }} id="number-price">
        <Label htmlFor="number-price">Price</Label>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput className="w-[10ch]" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </div>
  );
}
