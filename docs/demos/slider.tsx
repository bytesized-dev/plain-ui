"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function SliderDemo() {
  const [size, setSize] = useState([32]);
  const [width, setWidth] = useState([390, 1200]);
  return (
    <div className="grid w-full max-w-[300px] gap-7">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-size">Icon size</Label>
          <span className="font-mono text-[12.5px] text-ink-2">{size[0]} px</span>
        </div>
        <Slider value={size} onValueChange={setSize} min={16} max={48} getValueText={(value) => `${value} px`} aria-labelledby="slider-size" />
      </div>
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-width">Window width</Label>
          <span className="font-mono text-[12.5px] text-ink-2">
            {width[0]} to {width[1]} px
          </span>
        </div>
        <Slider
          value={width}
          onValueChange={setWidth}
          min={320}
          max={1440}
          step={10}
          aria-labelledby="slider-width"
          thumbLabels={["From", "To"]}
          getValueText={(value) => `${value} px`}
        />
      </div>
    </div>
  );
}
