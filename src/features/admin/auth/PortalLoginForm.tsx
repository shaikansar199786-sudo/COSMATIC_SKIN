"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface PortalLoginFormProps {
  variant: "admin" | "employee";
}

function PortalLoginInner({ variant }: PortalLoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEmployee = variant === "employee";
  const returnUrl = searchParams.get("returnUrl") || "/admin";

  const [email, setEmail] = useState(isEmployee ? "" : "admin@ozelis.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const target =
          data.admin?.role === "STAFF" && returnUrl === "/admin" && data.redirectTo
            ? data.redirectTo
            : returnUrl;
        router.push(target);
        router.refresh();
      } else {
        setErrorMessage(data.error || "Authentication failed. Please check credentials.");
        if (data.remainingAttempts !== undefined) {
          setRemainingAttempts(data.remainingAttempts);
        }
      }
    } catch {
      setErrorMessage("Network error connecting to authentication service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF7F2] p-4 sm:p-6 lg:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(201,162,75,0.12),_transparent_70%)] pointer-events-none" />

      <div className="relative w-full max-w-md rounded-3xl border border-[#E8E2D9] bg-white p-8 sm:p-10 shadow-xl">
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2A1D] text-[#C9A24B] shadow-md mb-2">
            {isEmployee ? <Users className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
          </div>

          <h1 className="font-serif text-3xl font-bold tracking-widest text-[#0F2A1D]">
            OZELIS
          </h1>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A24B]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#C9A24B]">
            <Sparkles className="h-3 w-3" />
            <span>{isEmployee ? "Employee Login" : "Admin Portal"}</span>
          </div>

          <p className="text-xs text-gray-500 pt-1">
            {isEmployee
              ? "Sign in with your team credentials to access your assigned workspace."
              : "Restricted access. Authorized management & administrative staff only."}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex items-start gap-3 text-rose-800 animate-in fade-in duration-200">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold">{errorMessage}</p>
              {remainingAttempts !== null && remainingAttempts > 0 && (
                <p className="text-[11px] text-rose-600 mt-0.5">
                  Remaining attempts before lockout: {remainingAttempts}
                </p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#0F2A1D] mb-1.5 uppercase tracking-wider">
              {isEmployee ? "Employee Email" : "Administrator Email"}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isEmployee ? "employee@ozelis.com" : "admin@ozelis.com"}
                className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 py-2.5 pl-10 pr-3.5 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2A1D] mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 py-2.5 pl-10 pr-10 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:bg-white focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-[#0F2A1D] transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2A1D] text-[#FAF7F2] py-3 text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#163827] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 border-2 border-[#C9A24B] border-t-transparent rounded-full animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>{isEmployee ? "Sign In as Employee" : "Sign In to Admin"}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#C9A24B]" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-5 border-t border-[#E8E2D9] text-center">
          <Link
            href="/"
            className="text-[11px] font-semibold text-gray-500 hover:text-[#C9A24B] transition-colors"
          >
            ← Back to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PortalLoginForm({ variant }: PortalLoginFormProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
        </div>
      }
    >
      <PortalLoginInner variant={variant} />
    </Suspense>
  );
}

