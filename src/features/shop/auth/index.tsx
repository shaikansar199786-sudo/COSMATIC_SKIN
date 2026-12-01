"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Phone, ArrowRight, ShieldCheck, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error } = useToast();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const [referralCode, setReferralCode] = useState(searchParams.get("ref") || "");
  const [showReferralInput, setShowReferralInput] = useState(Boolean(searchParams.get("ref")));
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Timer countdown for OTP resend
  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((t) => t - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      error("Please enter a valid 10-digit mobile number");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep("otp");
      setResendTimer(30);
      success(`OTP sent to +91 ${phone}`);
    }, 600);
  };

  const handleOtpChange = (idx: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const nextOtp = [...otp];
    nextOtp[idx] = val.slice(-1);
    setOtp(nextOtp);

    // Auto-focus next input
    if (val && idx < 3) {
      const nextInput = document.getElementById(`otp-input-${idx + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length !== 4) {
      error("Please enter the complete 4-digit OTP");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      // Set simple auth cookie/session placeholder
      document.cookie = `auth-session=demo-session; path=/`;
      document.cookie = `user-phone=${phone}; path=/`;
      success("Logged in successfully! Welcome to AURA.");
      const callback = searchParams.get("callbackUrl") || "/account";
      router.push(callback);
    }, 800);
  };

  return (
    <div className="flex min-h-[90vh] items-center justify-center bg-canvas px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-card animate-fade-up">
        {/* Brand header */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-block">
            <span className="font-heading text-3xl font-bold tracking-widest text-ink">
              AURA
            </span>
          </Link>
          <p className="text-xs text-muted mt-1.5 font-medium">
            Classic & Modern Luxury Fashion
          </p>
        </div>

        {step === "phone" ? (
          /* Step 1: Phone number & referral code */
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted block mb-1.5">
                Mobile Number
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-xs font-bold text-ink border-r border-line pr-2">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="Enter 10-digit number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                  required
                  className="w-full rounded-xl border border-line bg-canvas py-3 pl-16 pr-3.5 text-sm font-semibold text-ink focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Optional Referral Code Toggle */}
            {!showReferralInput ? (
              <button
                type="button"
                onClick={() => setShowReferralInput(true)}
                className="text-xs font-semibold text-brand hover:underline"
              >
                + Have a referral code?
              </button>
            ) : (
              <div className="rounded-xl border border-gold/40 bg-gold/5 p-3 animate-fade-up">
                <label className="text-[11px] font-bold text-brand uppercase tracking-wider block mb-1">
                  Referral / Friend Code
                </label>
                <Input
                  placeholder="e.g. FASHION20"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  className="bg-surface uppercase font-bold text-xs"
                />
                <p className="text-[10px] text-muted mt-1">
                  You will receive a welcome reward coupon upon signup.
                </p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full shadow-md"
              size="lg"
              isLoading={isSubmitting}
            >
              Continue with OTP
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>

            <div className="text-center pt-2">
              <Link
                href="/products"
                className="text-xs font-medium text-muted hover:text-ink"
              >
                Continue as Guest →
              </Link>
            </div>
          </form>
        ) : (
          /* Step 2: 4-digit OTP */
          <form onSubmit={handleVerifyOtp} className="space-y-5 animate-fade-up">
            <div className="text-center">
              <p className="text-xs text-muted">
                Enter verification code sent to
              </p>
              <p className="text-sm font-bold text-ink mt-0.5 tabular-nums">
                +91 {phone}
              </p>
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="text-xs text-brand underline font-semibold mt-1"
              >
                Change number
              </button>
            </div>

            {/* 4 Digit Boxes */}
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <input
                  key={idx}
                  id={`otp-input-${idx}`}
                  type="text"
                  maxLength={1}
                  value={otp[idx]}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="h-14 w-12 rounded-xl border border-line bg-canvas text-center text-xl font-bold text-ink shadow-xs focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none tabular-nums"
                />
              ))}
            </div>

            <Button
              type="submit"
              className="w-full shadow-md"
              size="lg"
              isLoading={isSubmitting}
            >
              Verify & Sign In
            </Button>

            {/* Resend Timer */}
            <div className="text-center text-xs">
              {resendTimer > 0 ? (
                <p className="text-muted tabular-nums">
                  Resend code in{" "}
                  <span className="font-semibold text-ink">{resendTimer}s</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setResendTimer(30);
                    success("OTP resent successfully!");
                  }}
                  className="font-semibold text-brand hover:underline"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </form>
        )}

        <div className="mt-8 border-t border-line pt-4 flex items-center justify-center gap-2 text-[11px] text-muted">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>100% Secure & verified authentication</span>
        </div>
      </div>
    </div>
  );
}

export default LoginView;

