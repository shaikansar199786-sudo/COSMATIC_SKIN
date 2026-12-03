"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  MapPin,
  ShoppingBag,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
  DollarSign,
  Smartphone,
  Calendar,
  Wallet,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { ConfirmDialog } from "@/features/admin/shared";
import { formatISTDateTime } from "@/lib/admin/dateRange";

interface CustomerDetailViewProps {
  customerId: string;
}

export function CustomerDetailView({ customerId }: CustomerDetailViewProps) {
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockingLoading, setBlockingLoading] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [walletAdjustType, setWalletAdjustType] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [walletAdjustAmount, setWalletAdjustAmount] = useState("");
  const [walletAdjustReason, setWalletAdjustReason] = useState("");
  const [walletAdjustLoading, setWalletAdjustLoading] = useState(false);

  const handleWalletAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(walletAdjustAmount);
    if (!Number.isFinite(amt) || amt <= 0 || walletAdjustReason.trim().length < 3) {
      alert("Please enter a valid positive amount and reason (min 3 characters).");
      return;
    }
    setWalletAdjustLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: walletAdjustType,
          amount: amt,
          reason: walletAdjustReason.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setWalletModalOpen(false);
        setWalletAdjustAmount("");
        setWalletAdjustReason("");
        fetchCustomer();
      } else {
        alert(json.error || "Failed to update wallet.");
      }
    } catch {
      alert("Network error updating wallet.");
    } finally {
      setWalletAdjustLoading(false);
    }
  };

  const fetchCustomer = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`);
      if (res.ok) {
        const json = await res.json();
        setCustomer(json.customer);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    }
  }, [customerId]);

  const handleToggleBlock = async () => {
    setBlockingLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ block: !customer.isBlocked }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        setCustomer((prev: any) => ({ ...prev, isBlocked: data.isBlocked }));
        setBlockModalOpen(false);
      } else {
        alert(data.error || "Action failed.");
      }
    } catch (e) {
      alert("Network error.");
    } finally {
      setBlockingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-8 text-center text-sm text-gray-500">
        <p>Customer profile not found.</p>
        <Link href="/admin/customers" className="mt-4 inline-block text-xs font-semibold text-[#C9A24B]">
          ← Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8E2D9] bg-white text-gray-600 hover:bg-[#FAF7F2]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-xl font-bold text-[#0F2A1D]">
                {customer.name || "Customer Profile"}
              </h1>
              {customer.isBlocked ? (
                <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                  <ShieldAlert className="h-3.5 w-3.5" /> Suspended
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" /> Active Account
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Registered on {formatISTDateTime(customer.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Button: Block / Unblock */}
        <div>
          <button
            type="button"
            onClick={() => setBlockModalOpen(true)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold shadow-sm transition-colors",
              customer.isBlocked
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100"
            )}
          >
            {customer.isBlocked ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Unblock Customer
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" /> Block Customer Account
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-semibold uppercase text-gray-500">
            Total Lifetime Spend
          </span>
          <p className="mt-1 text-2xl font-bold text-[#0F2A1D]">
            {formatPrice(customer.totalSpent || 0)}
          </p>
          <span className="text-[11px] text-gray-400">Excludes cancelled orders</span>
        </div>

        <div className="rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-semibold uppercase text-gray-500">
            Completed Orders
          </span>
          <p className="mt-1 text-2xl font-bold text-[#0F2A1D]">
            {customer.totalOrders || 0}
          </p>
          <span className="text-[11px] text-gray-400">Total transaction count</span>
        </div>

        <div className="rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-semibold uppercase text-gray-500">
            Average Order Value (AOV)
          </span>
          <p className="mt-1 text-2xl font-bold text-[#0F2A1D]">
            {formatPrice(customer.aov || 0)}
          </p>
          <span className="text-[11px] text-gray-400">Per valid transaction</span>
        </div>
      </div>

      {/* 2 Columns: Profile & Addresses vs Orders & Login History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Personal Profile & Saved Addresses (1 col) */}
        <div className="space-y-6">
          {/* Personal Info Card */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E8E2D9] pb-3">
              <User className="h-4 w-4 text-[#C9A24B]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                Patron Profile
              </h2>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-gray-500">Full Name</span>
                <p className="font-semibold text-[#0F2A1D]">{customer.name || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">Mobile Number</span>
                <p className="font-mono font-medium text-[#0F2A1D]">{customer.phone || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">Email Address</span>
                <p className="font-medium text-[#0F2A1D]">{customer.email || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">Skin Type</span>
                <p className="inline-block mt-0.5 rounded bg-[#FAF7F2] border border-[#E8E2D9] px-2 py-0.5 font-bold text-[#0F2A1D]">
                  {customer.skinType || "Not specified"}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Gender / DOB</span>
                <p className="font-medium text-[#0F2A1D]">
                  {customer.gender || "-"} • {customer.dob || "-"}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Marketing Consent</span>
                <p className="font-medium text-[#0F2A1D]">
                  {customer.marketingConsent ? "Opted In (WhatsApp / Email)" : "Opted Out"}
                </p>
              </div>
            </div>
          </div>

          {/* Saved Addresses Card */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E8E2D9] pb-3">
              <MapPin className="h-4 w-4 text-[#C9A24B]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                Saved Delivery Addresses ({customer.addresses?.length || 0})
              </h2>
            </div>

            <div className="space-y-3">
              {customer.addresses?.length ? (
                customer.addresses.map((addr: any) => (
                  <div
                    key={addr.id}
                    className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F2A1D]">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="rounded bg-[#C9A24B]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#C9A24B]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700">{addr.street}</p>
                    <p className="text-gray-700">
                      {addr.city}, {addr.state} - <span className="font-bold">{addr.postalCode}</span>
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono">Ph: {addr.phone}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400">No saved addresses on file.</p>
              )}
            </div>
          </div>

          {/* Wallet Balance & Adjust */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#C9A24B]" />
                <h2 className="text-sm font-bold text-[#0F2A1D]">Store Wallet</h2>
              </div>
              <button
                type="button"
                onClick={() => setWalletModalOpen(true)}
                className="min-h-[36px] rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-[11px] font-semibold text-[#0F2A1D] hover:border-[#C9A24B]"
              >
                Add or remove credit
              </button>
            </div>
            <p className="text-2xl font-bold text-[#0F2A1D] tabular-nums">
              {formatPrice(Number(customer.walletBalance || 0))}
            </p>
          </div>
        </div>

        {/* Right Column: Order History & Login History (2 cols) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Orders History Table */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#C9A24B]" />
                <h2 className="text-sm font-bold text-[#0F2A1D]">
                  Order History ({customer.orders?.length || 0})
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Order #</th>
                    <th className="py-2.5 px-3 font-semibold">Date (IST)</th>
                    <th className="py-2.5 px-3 font-semibold">Items</th>
                    <th className="py-2.5 px-3 font-semibold">Total</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold">Payment</th>
                    <th className="py-2.5 px-3 font-semibold"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customer.orders?.length ? (
                    customer.orders.map((o: any) => (
                      <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-3 px-3 font-bold text-[#0F2A1D]">
                          #{o.orderNumber}
                        </td>
                        <td className="py-3 px-3 text-gray-500">
                          {formatISTDateTime(o.createdAt)}
                        </td>
                        <td className="py-3 px-3 text-gray-600">
                          {o.items?.length || 0} items
                        </td>
                        <td className="py-3 px-3 font-bold text-[#0F2A1D]">
                          {formatPrice(o.total)}
                        </td>
                        <td className="py-3 px-3">
                          <span className="rounded bg-[#0F2A1D]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0F2A1D]">
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            {o.payment?.status || o.paymentMode}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            href={`/admin/orders/${o.id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9A24B] hover:text-[#0F2A1D]"
                          >
                            Details <ExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-400">
                        Customer has not placed any orders yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Wallet Ledger */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#C9A24B]" />
              <h2 className="text-sm font-bold text-[#0F2A1D]">
                Wallet Ledger ({customer.walletTransactions?.length || 0})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Date (IST)</th>
                    <th className="py-2.5 px-3 font-semibold">Type</th>
                    <th className="py-2.5 px-3 font-semibold">Reason &amp; Note</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customer.walletTransactions?.length ? (
                    customer.walletTransactions.map((tx: any) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                          {formatISTDateTime(tx.createdAt)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">
                          <span
                            className={
                              tx.type === "CREDIT"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-[#0F2A1D]">{tx.reason}</p>
                          <p className="text-[11px] text-gray-500">{tx.note}</p>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                          {tx.type === "CREDIT" ? "+" : "-"}
                          {formatPrice(tx.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium tabular-nums">
                          {formatPrice(tx.balanceAfter)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-400">
                        No wallet transactions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Login History Table */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#C9A24B]" />
              <h2 className="text-sm font-bold text-[#0F2A1D]">
                Authentication & Login Audit Log
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Login Timestamp (IST)</th>
                    <th className="py-2.5 px-3 font-semibold">IP Address</th>
                    <th className="py-2.5 px-3 font-semibold">Browser / User Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customer.loginHistories?.length ? (
                    customer.loginHistories.map((log: any) => (
                      <tr key={log.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-2.5 px-3 font-medium text-[#0F2A1D]">
                          {formatISTDateTime(log.loggedInAt)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-gray-700">
                          {log.ip || "127.0.0.1"}
                        </td>
                        <td className="py-2.5 px-3 text-gray-500 truncate max-w-xs">
                          {log.userAgent || "Unknown Device"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-gray-400">
                        No login history records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Wallet Ledger */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#C9A24B]" />
              <h2 className="text-sm font-bold text-[#0F2A1D]">
                Wallet Ledger ({customer.walletTransactions?.length || 0})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Date (IST)</th>
                    <th className="py-2.5 px-3 font-semibold">Type</th>
                    <th className="py-2.5 px-3 font-semibold">Reason &amp; Note</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customer.walletTransactions?.length ? (
                    customer.walletTransactions.map((tx: any) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                          {formatISTDateTime(tx.createdAt)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">
                          <span
                            className={
                              tx.type === "CREDIT"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-[#0F2A1D]">{tx.reason}</p>
                          <p className="text-[11px] text-gray-500">{tx.note}</p>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                          {tx.type === "CREDIT" ? "+" : "-"}
                          {formatPrice(tx.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium tabular-nums">
                          {formatPrice(tx.balanceAfter)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-400">
                        No wallet transactions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog for Block / Unblock */}
      <ConfirmDialog
        isOpen={blockModalOpen}
        title={customer.isBlocked ? "Unblock Customer Account" : "Block Customer Account"}
        description={
          customer.isBlocked
            ? `Are you sure you want to unblock ${customer.name}? They will be able to log in and checkout again.`
            : `Are you sure you want to block ${customer.name}? They will be immediately prevented from logging in or placing new orders.`
        }
        confirmLabel={customer.isBlocked ? "Yes, Unblock" : "Yes, Block Account"}
        variant={customer.isBlocked ? "info" : "danger"}
        isLoading={blockingLoading}
        onConfirm={handleToggleBlock}
        onClose={() => setBlockModalOpen(false)}
      />

      {/* Wallet Credit / Debit Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
              <h3 className="text-base font-bold text-[#0F2A1D]">
                Add or remove store credit
              </h3>
              <button
                type="button"
                onClick={() => setWalletModalOpen(false)}
                className="min-h-[36px] min-w-[36px] text-gray-500 hover:text-[#0F2A1D] font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleWalletAdjust} className="space-y-3 text-xs">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setWalletAdjustType("CREDIT")}
                  className={cn(
                    "min-h-[44px] flex-1 rounded-lg border font-semibold",
                    walletAdjustType === "CREDIT"
                      ? "border-[#0F2A1D] bg-[#0F2A1D] text-white"
                      : "border-[#E8E2D9] bg-white text-[#0F2A1D]"
                  )}
                >
                  Add Credit (+)
                </button>
                <button
                  type="button"
                  onClick={() => setWalletAdjustType("DEBIT")}
                  className={cn(
                    "min-h-[44px] flex-1 rounded-lg border font-semibold",
                    walletAdjustType === "DEBIT"
                      ? "border-rose-700 bg-rose-700 text-white"
                      : "border-[#E8E2D9] bg-white text-[#0F2A1D]"
                  )}
                >
                  Remove Credit (-)
                </button>
              </div>

              <div>
                <label className="block font-semibold text-[#0F2A1D] mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={walletAdjustAmount}
                  onChange={(e) => setWalletAdjustAmount(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#E8E2D9] px-3 text-xs"
                  placeholder="e.g. 250"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F2A1D] mb-1">
                  Reason *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={walletAdjustReason}
                  onChange={(e) => setWalletAdjustReason(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[#E8E2D9] px-3 text-xs"
                  placeholder="e.g. Goodwill credit for delayed delivery"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWalletModalOpen(false)}
                  className="min-h-[44px] rounded-lg border border-[#E8E2D9] px-4 text-xs font-semibold text-[#0F2A1D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={walletAdjustLoading}
                  className="min-h-[44px] rounded-lg bg-[#0F2A1D] px-4 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {walletAdjustLoading ? "Saving..." : "Save Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

