"use client";

import React from "react";
import { Check, CheckCircle2, Mail, Phone, User as UserIcon } from "lucide-react";
import type { UserProfile } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

interface ContactStepProps {
  user: UserProfile;
  fallbackPhone?: string;
  isExpanded: boolean;
  onToggle: () => void;
}

export function ContactStep({
  user,
  fallbackPhone,
  isExpanded,
  onToggle,
}: ContactStepProps) {
  const displayName = user.name || "OZELIS Member";
  const displayPhone = user.phone || fallbackPhone || "Verified Mobile";

  return (
    <section
      aria-labelledby="checkout-step-contact"
      className="rounded-[12px] border border-[#E8E8E8] bg-white p-4 sm:p-5 shadow-soft transition-all duration-200"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C9A24B] text-[#0F2A1D] text-xs font-bold"
            aria-hidden="true"
          >
            1
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                id="checkout-step-contact"
                className="![font-family:var(--font-cormorant),Georgia,serif] text-lg sm:text-xl font-bold text-[#0F2A1D] leading-tight"
              >
                Contact
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <Check className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            </div>
            {!isExpanded && (
              <p className="text-xs text-[#667266] truncate mt-0.5">
                {displayName} • {displayPhone}
                {user.email ? ` • ${user.email}` : ""}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className="min-h-[44px] px-2.5 text-xs font-semibold text-[#0F2A1D] underline underline-offset-4 hover:text-[#997125] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] rounded-[12px]"
          aria-expanded={isExpanded}
        >
          {isExpanded ? "Done" : "Edit"}
        </button>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-all duration-200",
          isExpanded ? "mt-4 max-h-64 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[12px] bg-[#FFF8E7]/70 border border-[#C9A24B]/30 p-3.5 text-xs">
          <div className="flex items-start gap-2">
            <UserIcon className="h-4 w-4 text-[#C9A24B] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                Full Name
              </span>
              <span className="font-semibold text-[#0F2A1D] break-words">{displayName}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Phone className="h-4 w-4 text-[#C9A24B] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                Mobile
              </span>
              <span className="font-semibold text-[#0F2A1D] tabular-nums">{displayPhone}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Mail className="h-4 w-4 text-[#C9A24B] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                Email
              </span>
              <span className="font-semibold text-[#0F2A1D] break-all">
                {user.email || "Not provided"}
              </span>
            </div>
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#667266]">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
          Order updates & BlueDart tracking will be sent to your verified mobile.
        </p>
      </div>
    </section>
  );
}

