"use client";

import { QrCode } from "@/components/ui/qr-code";

export default function QrCodeDemo() {
  return (
    <div className="grid w-full max-w-[260px] justify-items-center gap-4 rounded-(--card-radius) border border-line bg-surface p-5 text-center shadow-(--elev-card)">
      <QrCode value="https://example.com/t/PLN-4821" label="QR code for ticket PLN-4821" className="size-40" />
      <div>
        <p className="font-medium text-ink">Admit one</p>
        <p className="mt-0.5 text-[13px] text-ink-2">Friday 14 March, doors at 19:00</p>
      </div>
      <p className="font-mono text-[13px] text-ink-2">PLN-4821</p>
    </div>
  );
}
