"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Wallet, Sparkles, Gift, ArrowRight, ShieldCheck, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

interface WalletTx {
  id: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
  reason: string;
  orderId?: string | null;
  note: string;
  balanceAfter: number;
  createdAt: string;
}

export function WalletView() {
  const { user, ensureFullProfile } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTx[]>([]);
  const [termsText, setTermsText] = useState(
    "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI."
  );
  const [expiryDays, setExpiryDays] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.addresses === undefined) {
      ensureFullProfile();
    }
  }, [user, ensureFullProfile]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetch("/api/account/wallet", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setBalance(Number(data.walletBalance || 0));
          setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
          if (data.walletTermsText) setTermsText(data.walletTermsText);
          setExpiryDays(
            typeof data.walletCreditExpiryDays === "number"
              ? data.walletCreditExpiryDays
              : null
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const reasonLabel = (r: string) => {
    switch (r) {
      case "REFUND":
        return "Order Refund";
      case "ORDER_PAYMENT":
        return "Order Payment";
      case "ADMIN_ADJUSTMENT":
        return "Store Credit Adjustment";
      case "BONUS":
        return "Wallet Bonus";
      default:
        return r;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
          OZELIS Wallet
        </h2>
        <p className="text-xs sm:text-sm text-muted mt-0.5">
          Your store credits, cashback rewards, and refund balance
        </p>
      </div>

      {/* Wallet Balance Card */}
      <div className="rounded-xl bg-[#E7EFE9] text-[#162B1F] p-6 sm:p-7 border border-[#CFE0D4] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#2E6F40]">
            <Wallet className="h-3.5 w-3.5" />
            <span>Available Balance</span>
          </span>
          <p className="text-3xl sm:text-4xl font-semibold text-ink tabular-nums">
            {loading ? "—" : formatPrice(balance)}
          </p>
          <p className="text-xs text-[#4A5550]">
            Account: {user?.phone ? `+91 ${user.phone}` : user?.email || user?.name}
          </p>
          {expiryDays !== null && (
            <p className="text-[11px] text-[#2E6F40] font-medium">
              Credits expire {expiryDays} days after issue.
            </p>
          )}
        </div>

        <Link
          href="/products"
          prefetch={true}
          className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-lg bg-[#162B1F] text-white px-5 py-2.5 text-xs font-medium hover:bg-[#234230] transition-colors"
        >
          <span>Shop &amp; Use Balance</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Perks & Terms */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2E6F40]">
            <Gift className="h-4 w-4" />
            <span>Welcome Offer</span>
          </div>
          <p className="text-sm font-semibold text-ink">
            Extra 10% OFF with code <span className="font-mono text-[#162B1F]">{siteConfig.welcomeCouponCode}</span>
          </p>
          <p className="text-xs text-muted">
            Applicable at checkout on orders above {formatPrice(siteConfig.freeDeliveryThreshold)}.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#162B1F]">
            <Sparkles className="h-4 w-4 text-[#2E6F40]" />
            <span>Wallet Terms</span>
          </div>
          <p className="text-xs text-muted leading-relaxed">{termsText}</p>
        </div>
      </div>

      {/* Wallet Ledger */}
      {loading ? (
        <div className="h-32 rounded-xl border border-[#E5EAE7] bg-[#F7F5F3]/60 animate-pulse" />
      ) : transactions.length === 0 ? (
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-6 text-center space-y-2">
          <ShieldCheck className="h-6 w-6 text-[#2E6F40] mx-auto" />
          <p className="text-sm font-semibold text-ink">No wallet transactions yet</p>
          <p className="text-xs text-muted">
            Store credits and instant refunds will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E5EAE7] bg-white overflow-hidden">
          <div className="border-b border-[#EEF2EF] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">Wallet Activity</h3>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[#EEF2EF] md:hidden">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {reasonLabel(tx.reason)}
                  </span>
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      tx.type === "CREDIT" ? "text-emerald-700" : "text-rose-700"
                    )}
                  >
                    {tx.type === "CREDIT" ? "+" : "-"}
                    {formatPrice(tx.amount)}
                  </span>
                </div>
                <p className="text-[11px] text-muted">{tx.note}</p>
                <div className="flex items-center justify-between text-[11px] text-muted pt-1">
                  <span>
                    {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="tabular-nums">
                    Balance: {formatPrice(tx.balanceAfter)}
                  </span>
                </div>
                {tx.orderId && (
                  <Link
                    href={`/account/orders/${tx.orderId}`}
                    className="inline-block text-[11px] font-semibold text-[#162B1F] hover:underline pt-0.5"
                  >
                    View Order →
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EEF2EF] bg-[#F7F5F3] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Reason &amp; Note</th>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3 font-semibold text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EF]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F7F5F3]/50">
                    <td className="px-4 py-3 text-muted whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          tx.type === "CREDIT"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {tx.type === "CREDIT" ? (
                          <ArrowDownLeft className="h-3 w-3" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{reasonLabel(tx.reason)}</p>
                      <p className="text-[11px] text-muted">{tx.note}</p>
                    </td>
                    <td className="px-4 py-3">
                      {tx.orderId ? (
                        <Link
                          href={`/account/orders/${tx.orderId}`}
                          className="font-medium text-[#162B1F] hover:underline"
                        >
                          View Order
                        </Link>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-right font-semibold tabular-nums",
                        tx.type === "CREDIT" ? "text-emerald-700" : "text-rose-700"
                      )}
                    >
                      {tx.type === "CREDIT" ? "+" : "-"}
                      {formatPrice(tx.amount)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-ink tabular-nums">
                      {formatPrice(tx.balanceAfter)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
