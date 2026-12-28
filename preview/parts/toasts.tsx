"use client";

import { usePathname } from "next/navigation";

import { Toaster } from "@/components/ui/toast";
import { FREE_PRODUCTS } from "@/lib/free-products";

const APPS = FREE_PRODUCTS.map((product) => product.href);

/** The toasts of the demos. An app brings its own, so with these every one of them would show twice. */
export function Toasts() {
  const path = usePathname();
  return APPS.some((app) => path === app || path.startsWith(`${app}/`)) ? null : <Toaster />;
}
