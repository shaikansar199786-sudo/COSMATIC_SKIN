"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ShieldCheck,
  ArrowRight,
  Phone,
  Lock,
  User as UserIcon,
  Mail,
  Sparkles,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type AuthTab = "login" | "signup";
type SubStep = "form" | "otp";

const SKIN_TYPES = ["Oily", "Dry", "Combination", "Sensitive", "Not sure"];
const GENDERS = ["Female", "Male", "Non-Binary", "Prefer not to say"];

export function LoginModal() {
  const router = useRouter();
  const { isLoginModalOpen, closeLoginModal, returnUrl, setUser } = useAuth();
  const { syncWithServer } = useCart();

  const [tab, setTab] = useState<AuthTab>("login");
  const [subStep, setSubStep] = useState<SubStep>("form");

  // Login Form
  const [loginPhone, setLoginPhone] = useState("");

  // Sign Up Form
  const [signupName, setSignupName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupGender, setSignupGender] = useState("");
  const [signupDob, setSignupDob] = useState("");
  const [signupSkinType, setSignupSkinType] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(true);

  // Common OTP Verification State
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [notFoundPrompt, setNotFoundPrompt] = useState(false);
  const [alreadyExistsPrompt, setAlreadyExistsPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Reset modal state when opened or closed
  useEffect(() => {
    if (isLoginModalOpen) {
      setSubStep("form");
      setError(null);
      setNotFoundPrompt(false);
      setAlreadyExistsPrompt(false);
      setOtp(["", "", "", "", "", ""]);
      setAttemptsLeft(5);
    }
  }, [isLoginModalOpen, tab]);

  // Resend Countdown Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (subStep === "otp" && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            setCanResend(true);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [subStep, countdown]);

  const activePhone = tab === "login" ? loginPhone : signupPhone;

  // SEND OTP FOR LOGIN TAB
  const handleLoginSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setNotFoundPrompt(false);

    const clean = loginPhone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(clean)) {
      setError("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: clean, mode: "login" }),
      });

      const data = await res.json();

      if (data.notFound || res.status === 404) {
        setNotFoundPrompt(true);
        setError("No account found. Please Sign Up");
        return;
      }

      if (!res.ok || data.success === false) {
        setError(data.error || "Failed to send OTP. Please try again.");
        return;
      }

      setSubStep("otp");
      setCountdown(30);
      setCanResend(false);
      setDemoCode(data.debugOtp || null);
      setTimeout(() => otpInputsRef.current[0]?.focus(), 150);
    } catch (err) {
      setError("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  // SEND OTP FOR SIGN UP TAB
  const handleSignupSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setAlreadyExistsPrompt(false);

    // Required fields validation
    if (!signupName.trim()) {
      setError("Please enter your Full Name");
      return;
    }

    const cleanPhone = signupPhone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    const cleanEmail = signupEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!termsAccepted) {
      setError("Please accept the Terms and Privacy Policy to create an account");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          email: cleanEmail,
          mode: "signup",
        }),
      });

      const data = await res.json();

      if (data.alreadyExists || res.status === 409) {
        setAlreadyExistsPrompt(true);
        setError("Account already exists. Please Login");
        return;
      }

      if (!res.ok || data.success === false) {
        setError(data.error || "Failed to send verification OTP.");
        return;
      }

      setSubStep("otp");
      setCountdown(30);
      setCanResend(false);
      setDemoCode(data.debugOtp || null);
      setTimeout(() => otpInputsRef.current[0]?.focus(), 150);
    } catch (err) {
      setError("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  // Switch from Login to Sign Up prefilling phone
  const switchToSignup = (prefillPhone?: string) => {
    setTab("signup");
    setSubStep("form");
    setError(null);
    setNotFoundPrompt(false);
    if (prefillPhone) {
      setSignupPhone(prefillPhone);
    } else if (loginPhone) {
      setSignupPhone(loginPhone);
    }
  };

  // Switch from Sign Up to Login prefilling phone
  const switchToLogin = (prefillPhone?: string) => {
    setTab("login");
    setSubStep("form");
    setError(null);
    setAlreadyExistsPrompt(false);
    if (prefillPhone) {
      setLoginPhone(prefillPhone);
    } else if (signupPhone) {
      setLoginPhone(signupPhone);
    }
  };

  // OTP inputs handler
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const digit = value.slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = digit;
    setOtp(nextOtp);

    if (digit && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const nextOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      nextOtp[i] = pasted[i];
    }
    setOtp(nextOtp);
    const targetIdx = Math.min(pasted.length, 5);
    otpInputsRef.current[targetIdx]?.focus();
  };

  // VERIFY OTP & COMPLETE AUTH
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      setError("Please enter the complete 6-digit code");
      return;
    }

    const clean = activePhone.replace(/\D/g, "");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: clean,
          otp: enteredOtp,
          mode: tab,
          profile:
            tab === "signup"
              ? {
                  name: signupName.trim(),
                  email: signupEmail.trim().toLowerCase(),
                  gender: signupGender,
                  dateOfBirth: signupDob,
                  skinType: signupSkinType,
                  marketingConsent,
                }
              : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (typeof data.remainingAttempts === "number") {
          setAttemptsLeft(data.remainingAttempts);
        }
        setError(data.error || "Invalid OTP code. Please check and retry.");
        return;
      }

      // Success: Save user profile in client context
      setUser(data.user);
      await syncWithServer();
      closeLoginModal();

      if (returnUrl) {
        router.push(returnUrl);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError("Verification failed. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLoginModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/65 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0"
        onClick={closeLoginModal}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#FAF8F5] border border-gold/30 shadow-float overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header with Close Button */}
        <div className="relative bg-gradient-to-b from-[#FAF8F5] to-white p-5 sm:p-6 border-b border-line/60">
          <button
            type="button"
            onClick={closeLoginModal}
            className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white border border-line flex items-center justify-center text-ink/70 hover:text-moss hover:bg-canvas transition-all"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="space-y-1 pr-6">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gold-dark flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              <span>OZELIS Luxury Botanical Skincare</span>
            </span>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-ink">
              {subStep === "otp"
                ? "Verify Mobile Number"
                : tab === "login"
                ? "Welcome Back"
                : "Create Your Account"}
            </h2>
            <p className="text-xs text-muted">
              {subStep === "otp"
                ? `Enter the 6-digit verification code sent to +91 ${activePhone.slice(-10)}`
                : tab === "login"
                ? "Log in with your registered mobile number and OTP"
                : "Join the OZELIS ritual for tailored formulations and perks"}
            </p>
          </div>

          {/* TWO AUTH TABS (Visible during form step) */}
          {subStep === "form" && (
            <div className="mt-4 flex rounded-2xl bg-canvas p-1 border border-line">
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setError(null);
                  setNotFoundPrompt(false);
                  setAlreadyExistsPrompt(false);
                }}
                className={cn(
                  "flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200",
                  tab === "login"
                    ? "bg-moss text-white shadow-xs"
                    : "text-ink/70 hover:text-moss"
                )}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("signup");
                  setError(null);
                  setNotFoundPrompt(false);
                  setAlreadyExistsPrompt(false);
                }}
                className={cn(
                  "flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200",
                  tab === "signup"
                    ? "bg-moss text-white shadow-xs"
                    : "text-ink/70 hover:text-moss"
                )}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 bg-white flex-1">
          {/* Error / Notification Banner */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <div className="flex-1 space-y-2">
                <p className="font-medium">{error}</p>
                {/* Switch to Sign Up Action */}
                {notFoundPrompt && (
                  <button
                    type="button"
                    onClick={() => switchToSignup(loginPhone)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-moss text-white text-[11px] font-bold hover:bg-gold hover:text-ink transition-all shadow-xs"
                  >
                    <span>Sign Up with {loginPhone}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
                {/* Switch to Login Action */}
                {alreadyExistsPrompt && (
                  <button
                    type="button"
                    onClick={() => switchToLogin(signupPhone)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-moss text-white text-[11px] font-bold hover:bg-gold hover:text-ink transition-all shadow-xs"
                  >
                    <span>Login with {signupPhone}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Dev Mode Instant OTP Pill */}
          {demoCode && subStep === "otp" && (
            <div className="p-2.5 rounded-xl bg-gold-surface border border-gold/40 text-xs flex items-center justify-between">
              <span className="text-[11px] text-bronze-dark font-medium">
                Test OTP Code: <strong className="font-mono text-moss text-sm">{demoCode}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setOtp(demoCode.split(""));
                }}
                className="text-[10px] font-bold text-moss underline uppercase"
              >
                Auto-fill
              </button>
            </div>
          )}

          {/* STEP 1A: LOGIN FORM */}
          {subStep === "form" && tab === "login" && (
            <form onSubmit={handleLoginSendOtp} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
                  Registered Mobile Number *
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-3 flex items-center gap-1 text-xs font-bold text-ink">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="9876543210"
                    autoFocus
                    className="w-full h-11 pl-16 pr-3 rounded-xl border border-line bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-1 focus:ring-moss tracking-wider"
                  />
                </div>
                <p className="text-[10px] text-muted mt-1">
                  We will send a 6-digit OTP code to verify your mobile number.
                </p>
              </div>

              <Button
                type="submit"
                disabled={isLoading || loginPhone.length < 10}
                className="w-full h-11 text-xs font-bold uppercase tracking-wider bg-moss hover:bg-gold hover:text-ink shadow-md"
              >
                {isLoading ? "Sending OTP..." : "Send OTP"}
              </Button>

              <div className="pt-2 text-center text-xs text-muted border-t border-line">
                <span>New here? </span>
                <button
                  type="button"
                  onClick={() => switchToSignup()}
                  className="font-bold text-moss hover:text-gold-dark hover:underline"
                >
                  Sign Up
                </button>
              </div>
            </form>
          )}

          {/* STEP 1B: SIGN UP FORM */}
          {subStep === "form" && tab === "signup" && (
            <form onSubmit={handleSignupSendOtp} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Radhika Apte"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-line bg-white text-xs text-ink focus:outline-none focus:ring-1 focus:ring-moss"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-2.5 flex items-center gap-1 text-xs font-bold text-ink">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="9876543210"
                    className="w-full h-10 pl-16 pr-3 rounded-xl border border-line bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-1 focus:ring-moss tracking-wider"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="e.g. radhika@example.com"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-line bg-white text-xs text-ink focus:outline-none focus:ring-1 focus:ring-moss"
                  />
                </div>
              </div>

              {/* Optional Grid: Gender & Date of Birth */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {/* Gender */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1">
                    Gender (Optional)
                  </label>
                  <select
                    value={signupGender}
                    onChange={(e) => setSignupGender(e.target.value)}
                    className="w-full h-9 px-2 rounded-xl border border-line bg-white text-xs text-ink focus:outline-none focus:ring-1 focus:ring-moss"
                  >
                    <option value="">Select Gender</option>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1">
                    Date of Birth (Optional)
                  </label>
                  <input
                    type="date"
                    value={signupDob}
                    onChange={(e) => setSignupDob(e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full h-9 px-2 rounded-xl border border-line bg-white text-xs text-ink focus:outline-none focus:ring-1 focus:ring-moss"
                  />
                </div>
              </div>

              {/* Skin Type Chips (Optional) */}
              <div className="pt-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1.5">
                  Skin Type (Optional - For Personalized Rituals)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SKIN_TYPES.map((type) => {
                    const isSelected = signupSkinType === type;
                    return (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setSignupSkinType(isSelected ? "" : type)}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all",
                          isSelected
                            ? "bg-moss text-white border-moss shadow-xs"
                            : "bg-white text-ink/75 border-line hover:border-gold"
                        )}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-line text-xs">
                {/* Terms & Privacy (Required) */}
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-moss focus:ring-moss"
                  />
                  <span className="text-[11px] text-ink/80 leading-snug">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      className="font-bold underline text-moss hover:text-gold-dark"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      className="font-bold underline text-moss hover:text-gold-dark"
                    >
                      Privacy Policy
                    </Link>{" "}
                    *
                  </span>
                </label>

                {/* WhatsApp / Email Updates (Optional) */}
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="mt-0.5 rounded text-moss focus:ring-moss"
                  />
                  <span className="text-[11px] text-muted leading-snug">
                    Send me order updates, ritual guides, and exclusive offers on WhatsApp and Email.
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 text-xs font-bold uppercase tracking-wider bg-moss hover:bg-gold hover:text-ink shadow-md mt-2"
              >
                {isLoading ? "Validating..." : "Send OTP & Register"}
              </Button>

              <div className="pt-2 text-center text-xs text-muted border-t border-line">
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => switchToLogin()}
                  className="font-bold text-moss hover:text-gold-dark hover:underline"
                >
                  Login
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: 6-DIGIT OTP VERIFICATION (SHARED FOR BOTH TABS) */}
          {subStep === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex items-center justify-between text-xs bg-[#FAF8F5] p-3 rounded-xl border border-gold/25">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted block">
                    Verification Number
                  </span>
                  <span className="font-mono font-bold text-ink">
                    +91 {activePhone.slice(-10)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubStep("form")}
                  className="text-xs font-bold text-moss hover:underline"
                >
                  Change
                </button>
              </div>

              {/* 6-box OTP input */}
              <div className="flex justify-between gap-1.5 sm:gap-2" onPaste={handleOtpPaste}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="h-12 w-11 sm:h-14 sm:w-12 text-center text-lg font-bold rounded-xl border border-line bg-white text-ink shadow-xs focus:outline-none focus:ring-2 focus:ring-moss font-mono"
                  />
                ))}
              </div>

              {/* Resend Timer & Attempts left */}
              <div className="flex items-center justify-between text-xs">
                <div>
                  {canResend ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (tab === "login") handleLoginSendOtp();
                        else handleSignupSendOtp();
                      }}
                      className="font-bold text-moss hover:underline"
                    >
                      Resend OTP Code
                    </button>
                  ) : (
                    <span className="text-muted">
                      Resend in <strong className="text-ink tabular-nums">{countdown}s</strong>
                    </span>
                  )}
                </div>

                <span className="text-[11px] text-muted">
                  Attempts left: <strong className="text-ink">{attemptsLeft}</strong>
                </span>
              </div>

              <Button
                type="submit"
                disabled={isLoading || otp.join("").length !== 6}
                className="w-full h-11 text-xs font-bold uppercase tracking-wider bg-moss hover:bg-gold hover:text-ink shadow-md"
              >
                {isLoading
                  ? "Verifying..."
                  : tab === "login"
                  ? "Verify and Login"
                  : "Verify & Complete Sign Up"}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setSubStep("form")}
                  className="text-xs font-semibold text-muted hover:text-ink"
                >
                  ← Back to form
                </button>
              </div>
            </form>
          )}

          {/* Trust Footnote */}
          <div className="pt-2 border-t border-line flex items-center justify-center gap-1.5 text-[10px] text-muted text-center">
            <ShieldCheck className="h-3.5 w-3.5 text-moss" />
            <span>256-Bit Encrypted Session • 30-Day Authentication Token</span>
          </div>
        </div>
      </div>
    </div>
  );
}
