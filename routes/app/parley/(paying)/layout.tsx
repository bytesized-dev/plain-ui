import { ParleyGate } from "@/components/parley/app/gate";

export default function ParleyPayingLayout({ children }: { children: React.ReactNode }) {
  return <ParleyGate>{children}</ParleyGate>;
}
