import React from "react";
import localFont from "next/font/local";
import AdminLayoutClient, { type AdminSessionUser } from "./AdminLayoutClient";
import { getCurrentAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const inter = localFont({
  src: "../../fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-inter",
});

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let initialAdminUser: AdminSessionUser | null = null;
  try {
    const admin = await getCurrentAdmin();
    if (admin) {
      let allowedPages: string[] | undefined;
      if (admin.role === "STAFF") {
        const perms = await db.pagePermission.findMany({
          where: { userId: admin.id },
          select: { pageKey: true },
        });
        allowedPages = perms.map((p) => p.pageKey);
      }
      initialAdminUser = {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        allowedPages,
      };
    }
  } catch {
    initialAdminUser = null;
  }

  return (
    <div className={inter.variable}>
      <AdminLayoutClient initialAdminUser={initialAdminUser}>{children}</AdminLayoutClient>
    </div>
  );
}
