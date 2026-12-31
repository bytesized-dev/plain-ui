"use client";

import { useState } from "react";

import { MinusIcon } from "@/components/icons/minus";
import { PlusIcon } from "@/components/icons/plus";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { toast } from "@/components/ui/toast";

export default function DrawerDemo() {
  const [size, setSize] = useState(24);
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Change the size</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Icon size</DrawerTitle>
          <DrawerDescription>Every icon on the page follows it.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex items-center justify-center gap-6 py-6">
          <Button variant="outline" size="icon" aria-label="Smaller" onClick={() => setSize((g) => Math.max(12, g - 4))}>
            <MinusIcon />
          </Button>
          <span className="w-16 text-center text-[44px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{size}</span>
          <Button variant="outline" size="icon" aria-label="Larger" onClick={() => setSize((g) => Math.min(64, g + 4))}>
            <PlusIcon />
          </Button>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button size="lg" onClick={() => toast.success(`Icons are ${size} px now`)}>
              Use this size
            </Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button size="lg" variant="ghost">
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
