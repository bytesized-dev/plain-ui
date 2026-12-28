import { ParleyFrame } from "@/components/parley/app/frame";

export default function ParleyAppLayout({ children }: { children: React.ReactNode }) {
  return <ParleyFrame>{children}</ParleyFrame>;
}
