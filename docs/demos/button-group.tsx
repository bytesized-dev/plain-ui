"use client";

import { useState } from "react";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { MinusIcon } from "@/components/icons/minus";
import { PlusIcon } from "@/components/icons/plus";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function ButtonGroupDemo() {
  const [size, setSize] = useState(24);
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonGroup>
        <Button size="lg">Unlock Pro</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-lg" aria-label="More ways to pay" className="border-l-page/25">
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Pay once</DropdownMenuItem>
            <DropdownMenuItem>Pay each year</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonGroup>
          <Button variant="outline" size="icon" aria-label="Smaller" onClick={() => setSize((now) => Math.max(12, now - 4))}>
            <MinusIcon />
          </Button>
          <ButtonGroupText className="w-16 justify-center bg-surface font-mono text-[12.5px] text-ink">{size} px</ButtonGroupText>
          <Button variant="outline" size="icon" aria-label="Larger" onClick={() => setSize((now) => Math.min(64, now + 4))}>
            <PlusIcon />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" size="icon" aria-label="Previous">
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next">
            <ChevronRightIcon />
          </Button>
        </ButtonGroup>
      </div>
    </div>
  );
}
