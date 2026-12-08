import React from "react";
import localFont from "next/font/local";
import AdminLayoutClient from "./AdminLayoutClient";

const inter = localFont({
  src: "../../fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-inter",
});

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={inter.variable}>
      <AdminLayoutClient>{children}</AdminLayoutClient>
    </div>
  );
}
