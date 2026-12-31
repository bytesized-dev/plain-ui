"use client";

import { Badge } from "@/components/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        <Badge dot="#4c8bf5">Components</Badge>
        <Badge dot="#a371f7">Screens</Badge>
        <Badge dot="#e5a23a">Icons</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="ok">Installed</Badge>
        <Badge variant="warn">Update ready</Badge>
        <Badge variant="danger">Failed</Badge>
        <Badge variant="brand">Pro</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="solid">New</Badge>
        <Badge variant="outline">Free</Badge>
      </div>
    </div>
  );
}
