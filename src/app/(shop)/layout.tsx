import React from "react";
import dynamic from "next/dynamic";
import { ShopLayoutShell } from "@/components/layout/ShopLayoutShell";

const Footer = dynamic(
  () => import("@/components/layout/Footer").then((m) => m.Footer),
  { ssr: true }
);

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ShopLayoutShell footer={<Footer />}>{children}</ShopLayoutShell>;
}
