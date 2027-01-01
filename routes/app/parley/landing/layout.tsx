import { ParleySiteFrame } from "@/components/parley/site/frame";

/* The website of the product: what people see before they sign up. */
export default function ParleySiteLayout({ children }: { children: React.ReactNode }) {
  return <ParleySiteFrame>{children}</ParleySiteFrame>;
}
