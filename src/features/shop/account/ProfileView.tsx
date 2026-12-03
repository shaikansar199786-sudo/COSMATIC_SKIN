"use client";

import React, { useState, useEffect } from "react";
import {
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  Lock,
  Save,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function ProfileView() {
  const { user, refreshUser, ensureFullProfile } = useAuth();
  const { success, error: toastError } = useToast();

  useEffect(() => {
    if (user && user.addresses === undefined) {
      ensureFullProfile();
    }
  }, [user, ensureFullProfile]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [skinType, setSkinType] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email && !user.email.startsWith("guest_") ? user.email : "");
      setGender(user.gender || "");
      setDob(user.dateOfBirth || "");
      setSkinType(user.skinType || "");
      setMarketingConsent(user.marketingConsent !== undefined ? Boolean(user.marketingConsent) : true);
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toastError("Please enter your full name.");
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toastError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          gender,
          dateOfBirth: dob,
          skinType,
          marketingConsent,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        success("Profile details updated successfully!");
        refreshUser();
      } else {
        toastError(data.error || "Failed to update profile.");
      }
    } catch (err) {
      toastError("Error updating profile details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="border-b border-[#EEF2EF] pb-4">
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
          My profile
        </h1>
        <p className="text-sm text-muted mt-1">
          Manage your personal information, contact email, and customized skin type preferences.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6 space-y-5">
          {/* Personal Information */}
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted border-b border-[#EEF2EF] pb-2.5">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted block mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Iyer"
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink focus:border-[#162B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink focus:border-[#162B1F] focus:outline-none"
                />
              </div>
            </div>

            {/* Read-Only Mobile Number */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-muted flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#4A5550]" />
                  Primary Mobile Number (Read-Only)
                </label>
                <span className="text-[11px] font-medium text-[#2E6F40] bg-[#E7EFE9] border border-[#CFE0D4] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified via OTP
                </span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  disabled
                  value={user?.phone ? `+91 ${user.phone}` : "Not linked"}
                  className="w-full rounded-lg border border-[#E5EAE7] bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-gray-600 cursor-not-allowed select-none"
                />
              </div>
              <p className="text-[11px] text-muted mt-1">
                Your mobile number is permanently tied to your OTP authentication and cannot be changed here.
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-muted block mb-1.5">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink focus:border-[#162B1F] focus:outline-none"
              >
                <option value="">Select Gender (Optional)</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted block mb-1.5">
                Date of Birth
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink focus:border-[#162B1F] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Skincare Diagnostics */}
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted border-b border-[#EEF2EF] pb-2.5 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2E6F40]" />
            Skincare Diagnostic Profile
          </h2>

          <div>
            <label className="text-xs font-medium text-muted block mb-1.5">
              Primary Skin Type
            </label>
            <select
              value={skinType}
              onChange={(e) => setSkinType(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink focus:border-[#162B1F] focus:outline-none"
            >
              <option value="">Select Your Skin Type</option>
              <option value="Dry">Dry — Needs deep lipid hydration</option>
              <option value="Oily">Oily — Prone to excess sebum and pores</option>
              <option value="Combination">Combination — Oily T-zone, normal/dry cheeks</option>
              <option value="Normal">Normal — Balanced and healthy</option>
              <option value="Sensitive">Sensitive — Easily reacts, needs calming botanicals</option>
            </select>
            <p className="text-[11px] text-muted mt-1">
              Used by our algorithm to curate personalized 4-step glass skin routine recommendations.
            </p>
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-0.5 rounded border-[#DCE3DF] text-[#162B1F] focus:ring-[#162B1F]"
              />
              <span className="text-xs text-muted leading-relaxed">
                Receive exclusive ritual launches, VIP member seasonal discounts, and formulation updates via WhatsApp &amp; Email.
              </span>
            </label>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-[#162B1F] hover:bg-[#234230] text-white text-xs font-semibold h-10 px-6 rounded-lg"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving Changes..." : "Save Profile Details"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

