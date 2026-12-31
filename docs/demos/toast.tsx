"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export default function ToastDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button
        variant="outline"
        onClick={() => toast.success("Saved for later", { description: "Trend chart is in your library", action: { label: "Undo", onClick: () => {} } })}
      >
        Success
      </Button>
      <Button variant="outline" onClick={() => toast("Link copied")}>
        Plain
      </Button>
      <Button variant="outline" onClick={() => toast.error("Upload failed", { description: "The file is larger than 5 MB." })}>
        Error
      </Button>
    </div>
  );
}
