import type { Metadata } from "next";

import { ParleySiteBookings } from "@/components/parley/site/bookings";

export const metadata: Metadata = { title: "Bookings", description: "A time, a signature and a deposit in one form." };

export default function Page() {
  return <ParleySiteBookings />;
}
