"use client";

import { CircleCheckIcon } from "@/components/icons/circle-check";
import { TriangleAlertIcon } from "@/components/icons/triangle-alert";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AlertDemo() {
  return (
    <div className="grid w-full max-w-[380px] gap-3">
      <Alert variant="warn">
        <TriangleAlertIcon />
        <AlertTitle>This file has your changes</AlertTitle>
        <AlertDescription>A new install would write over them.</AlertDescription>
      </Alert>
      <Alert variant="ok">
        <CircleCheckIcon />
        <AlertTitle>Button is installed</AlertTitle>
        <AlertDescription>It is in components/ui, and yours to change.</AlertDescription>
      </Alert>
    </div>
  );
}
