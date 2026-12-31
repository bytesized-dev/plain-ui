"use client";

import { LaptopIcon } from "@/components/icons/laptop";
import { MonitorIcon } from "@/components/icons/monitor";
import { SmartphoneIcon } from "@/components/icons/smartphone";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SelectDemo() {
  return (
    <div className="grid w-full max-w-[240px] gap-1.5">
      <Label>Window</Label>
      <Select defaultValue="computer">
        <SelectTrigger className="w-full" aria-label="Window">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="computer">
            <MonitorIcon />
            Computer
          </SelectItem>
          <SelectItem value="laptop">
            <LaptopIcon />
            Laptop
          </SelectItem>
          <SelectItem value="phone">
            <SmartphoneIcon />
            Phone
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
