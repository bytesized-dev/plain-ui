import { FormFrame } from "@/components/parley/app/editor";
import { ParleyGate } from "@/components/parley/app/gate";

export default function ParleyFormLayout({ children }: { children: React.ReactNode }) {
  return (
    <ParleyGate>
      <FormFrame>{children}</FormFrame>
    </ParleyGate>
  );
}
