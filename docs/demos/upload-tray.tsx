"use client";

import { UploadTray } from "@/components/ui/upload-tray";

const FILES = [
  { id: "guide", name: "Brand guide.pdf", size: 2400000 },
  { id: "prices", name: "Price list.xlsx", size: 88000 },
];

export default function UploadTrayDemo() {
  return (
    <UploadTray
      defaultFiles={FILES}
      maxSize={20 * 1024 * 1024}
      onUpload={async (file, { signal, onProgress }) => {
        /* Stands in for a server. Nothing leaves the page. */
        const steps = 8 + (file.name.length % 5) * 3;
        for (let n = 1; n <= steps && !signal.aborted; n++) {
          await new Promise((done) => setTimeout(done, 110));
          onProgress(n / steps);
        }
      }}
      onRemove={() => {}}
    />
  );
}
