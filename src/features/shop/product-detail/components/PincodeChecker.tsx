"use client";

import React, { useState } from "react";
import { MapPin, CheckCircle2 } from "lucide-react";

export function PincodeChecker() {
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "error">("idle");

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length !== 6) {
      setStatus("error");
      return;
    }
    setStatus("checking");
    setTimeout(() => {
      setStatus("available");
    }, 400);
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
      <div className="flex items-center gap-2 mb-2">
        <MapPin className="h-4 w-4 text-brand" />
        <h4 className="text-xs font-semibold text-ink uppercase tracking-wider">
          Delivery & Services
        </h4>
      </div>

      <form onSubmit={checkPincode} className="flex gap-2">
        <input
          type="text"
          maxLength={6}
          placeholder="Enter 6-digit Pincode"
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ""));
            setStatus("idle");
          }}
          className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-brand focus:outline-none tabular-nums"
        />
        <button
          type="submit"
          className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-black transition-colors"
        >
          Check
        </button>
      </form>

      {status === "available" && (
        <div className="mt-2.5 flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg animate-fade-up">
          <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Delivery by Tuesday, 24 Nov</p>
            <p className="text-[11px] text-muted">Free standard delivery on this item | Cash on Delivery Available</p>
          </div>
        </div>
      )}

      {status === "error" && (
        <p className="mt-2 text-xs text-sale font-medium">Please enter a valid 6-digit pincode.</p>
      )}
    </div>
  );
}

