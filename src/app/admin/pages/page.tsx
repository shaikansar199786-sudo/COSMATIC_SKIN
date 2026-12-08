import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Globe, ArrowRight, Users } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { ensureCmsSeeded } from "@/lib/cms/queries";
import { CMS_PAGE_SEEDS } from "@/features/admin/pages/defaults";

export const dynamic = "force-dynamic";

export default async function AdminPagesIndex() {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) {
    redirect("/admin/login");
  }

  await ensureCmsSeeded();

  let allowedKeys: string[] | null = null;
  if (guard.user.role === "STAFF") {
    const perms = await db.pagePermission.findMany({
      where: { userId: guard.user.id },
      select: { pageKey: true },
    });
    allowedKeys = perms.map((p) => p.pageKey);
  }

  const pages = await db.page.findMany({
    where: allowedKeys ? { key: { in: allowedKeys } } : undefined,
    include: {
      sections: {
        select: { id: true, draftData: true, publishedData: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Storefront Pages</h1>
          <p className="text-xs text-slate-500">
            Edit text, images, links, and section order for every storefront page.
          </p>
        </div>
        {guard.user.role === "ADMIN" && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/pages/permissions"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0F2A1D] bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-[#FAF9F7]"
            >
              <Users className="h-4 w-4" />
              <span>Team &amp; Page Access</span>
            </Link>
            <Link
              href="/admin/pages/site-settings"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
            >
              <Globe className="h-4 w-4" />
              <span>Site Settings</span>
            </Link>
          </div>
        )}
      </div>

      {pages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          You do not have permission to edit any pages yet. Ask an administrator to assign page permissions.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => {
            const seed = CMS_PAGE_SEEDS.find((s) => s.key === p.key);
            const hasDraft = p.sections.some(
              (s) => JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData)
            );
            return (
              <Link
                key={p.id}
                href={`/admin/pages/${p.key}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-[#0F2A1D] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <FileText className="h-5 w-5 text-[#0F2A1D]" />
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        hasDraft
                          ? "bg-amber-100 text-amber-900"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {hasDraft ? "Draft changes" : "Published"}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#0F2A1D]">{p.title}</h2>
                  <p className="text-xs text-slate-500">
                    {p.sections.length} editable section{p.sections.length === 1 ? "" : "s"} ·{" "}
                    {seed?.livePath || `/${p.key}`}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2A1D] group-hover:underline">
                  Edit sections <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

