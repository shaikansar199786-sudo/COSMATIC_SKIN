import React from "react";
import { getPublishedPage } from "@/lib/cms/queries";
import { sanitizeRichHtml } from "@/features/admin/pages/schemas";

export async function CmsPolicyOverride({
  sectionKey,
  fallback,
}: {
  sectionKey: string;
  fallback: React.ReactNode;
}) {
  const cmsPolicies = await getPublishedPage("policies");
  const sec = cmsPolicies?.sections.find((s) => s.key === sectionKey);
  const d = (sec?.data || {}) as Record<string, any>;
  const html = typeof d.contentHtml === "string" ? d.contentHtml.trim() : "";

  // Use CMS HTML when admin has authored rich/multi-section content; otherwise preserve built-in layout
  const isCustomRichContent = html.length > 250 || /<(h[1-6]|ul|ol)\b/i.test(html);
  if (!isCustomRichContent) {
    return <>{fallback}</>;
  }

  const safeHtml = sanitizeRichHtml(html);

  return (
    <div className="space-y-4">
      {d.heading && (
        <h2 className="font-serif text-xl font-bold text-[#0F2A1D]">{String(d.heading)}</h2>
      )}
      {d.lastUpdated && (
        <p className="text-xs text-[#0F2A1D]/60">Last updated: {String(d.lastUpdated)}</p>
      )}
      <div
        className="space-y-4 text-sm text-[#0F2A1D]/80 leading-relaxed [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#0F2A1D] [&_h2]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-[#2E6F40] [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    </div>
  );
}

