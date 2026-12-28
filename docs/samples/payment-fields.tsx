import type { PaymentLook } from "@/components/blocks/payment-slot";

/*
 * Stands in for the frame of a payment provider in the demos. These are
 * drawings and not inputs, so nobody can type a real card number into a demo.
 * It takes the same plain look the provider would get.
 */
export function SampleFields({
  look,
  shape = "above",
  height = 40,
  last4 = "4242",
}: {
  look: PaymentLook;
  /** Where the name of a field is: above it, inside it, or under a line. */
  shape?: "above" | "inside" | "line";
  height?: number;
  last4?: string;
}) {
  const field = (name: string, value: string) => (
    <div style={{ minWidth: 0 }}>
      {shape === "above" && <div style={{ color: look.ink, fontSize: 13, lineHeight: "18px", marginBlockEnd: 6 }}>{name}</div>}
      <div
        style={{
          height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingInline: shape === "line" ? 0 : 12,
          background: shape === "line" ? "transparent" : look.field,
          color: look.ink2,
          fontSize: look.fontSize,
          borderRadius: shape === "line" ? 0 : look.radius,
          border: shape === "line" ? "0" : `1px solid ${look.line}`,
          borderBlockEnd: `1px solid ${look.line}`,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {shape === "inside" && <span style={{ fontSize: 11, lineHeight: "14px" }}>{name}</span>}
        <span style={{ lineHeight: "20px", color: look.ink }}>{value}</span>
      </div>
      {shape === "line" && <div style={{ color: look.ink2, fontSize: 11, lineHeight: "14px", marginBlockStart: 5 }}>{name}</div>}
    </div>
  );
  return (
    <div role="img" aria-label={`Sample card fields, card ending in ${last4}. Your payment provider draws the real ones.`} style={{ display: "grid", gap: 12, fontFamily: look.fontFamily }}>
      <div aria-hidden style={{ display: "grid", gap: 12 }}>
        {field("Card number", `•••• •••• •••• ${last4}`)}
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          {field("Expiry date", "04 / 30")}
          {field("Security code", "•••")}
        </div>
      </div>
    </div>
  );
}
