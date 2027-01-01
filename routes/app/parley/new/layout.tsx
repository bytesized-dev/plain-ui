import { ParleyGate } from "@/components/parley/app/gate";

export default function ParleyNewLayout({ children }: { children: React.ReactNode }) {
  return <ParleyGate>{children}</ParleyGate>;
}
