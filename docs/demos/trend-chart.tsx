"use client";

import { TrendChart } from "@/components/ui/trend-chart";

const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function TrendChartDemo() {
  return (
    <TrendChart
      className="h-56 max-w-xl"
      label="Balance this year"
      labels={labels}
      lines={[{ name: "Balance", values: [4200, 4650, 4380, 5100, 5900, 5640, 6300, 7050, 6880, 7600, 8240, 8900], area: true }]}
      format={(value) => `$${value.toLocaleString("en-US")}`}
      min={4000}
      max={9000}
      guides={3}
      ticks={6}
    />
  );
}
