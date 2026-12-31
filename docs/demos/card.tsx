"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function CardDemo() {
  return (
    <Card className="w-full max-w-[320px]">
      <CardHeader>
        <CardTitle level={2}>Plain Pro</CardTitle>
        <CardDescription>Whole apps to start from, with every page and state.</CardDescription>
        <CardAction>
          <Badge variant="brand">One payment</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-[26px] leading-none font-semibold tracking-[-0.02em]">Yours to keep</p>
      </CardContent>
      <CardFooter>
        <Button variant="ghost">See what is in it</Button>
        <Button>Unlock Pro</Button>
      </CardFooter>
    </Card>
  );
}
