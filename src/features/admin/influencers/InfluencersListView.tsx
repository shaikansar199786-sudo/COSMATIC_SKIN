"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, UserPlus, X, ArrowRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { OVERALL_STATUS_LABELS, type InfluencerOverallStatus } from "@/lib/influencers";
import { formatISTDate } from "@/lib/admin/dateRange";

const STATUS_FILTERS: Array<{ id: string; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "NOT_SET_UP", label: "Not set up" },
  { id: "NOT_STARTED", label: "Scheduled" },
  { id: "ACTIVE", label: "Active" },
  { id: "EXPIRED", label: "Expired" },
  { id: "PAUSED", label: "Paused" },
];

const STATUS_BADGE_STYLES: Record<InfluencerOverallStatus, string> = {
  NOT_SET_UP: "bg-slate-100 text-slate-700",
  NOT_STARTED: "bg-blue-100 text-blue-800",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  EXPIRED: "bg-rose-100 text-rose-800",
  PAUSED: "bg-amber-100 text-amber-900",
};

export function InfluencersListView() {
  const router = useRouter();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // Add influencer modal
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadInfluencers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        status: statusFilter,
        ...(search.trim() ? { q: search.trim() } : {}),
      });
      const res = await fetch(`/api/admin/influencers?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.influencers) {
        setRows(json.influencers);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadInfluencers();
  }, [loadInfluencers]);

  useEffect(() => {
    if (!modalOpen || mode !== "existing") return;
    const t = setTimeout(async () => {
      const res = await fetch(
        `/api/admin/influencers?searchUsers=${encodeURIComponent(userSearch.trim())}`
      );
      const json = await res.json();
      if (res.ok && Array.isArray(json.users)) {
        setUserResults(json.users);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [modalOpen, mode, userSearch]);

  const handleCreateInfluencer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const payload =
        mode === "existing"
          ? { mode: "existing", userId: selectedUserId, notes }
          : { mode: "new", name: newName, phone: newPhone, email: newEmail, notes };

      const res = await fetch("/api/admin/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Could not create influencer.");
        return;
      }
      setModalOpen(false);
      router.push(`/admin/influencers/${json.influencer.id}`);
    } catch {
      setFormError("Network error creating influencer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Influencers</h1>
          <p className="text-xs text-slate-500">
            Add creators first, then set up one or more campaign codes and track commissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setSelectedUserId("");
            setNewName("");
            setNewPhone("");
            setNewEmail("");
            setNotes("");
            setModalOpen(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
        >
          <Plus className="h-4 w-4" />
          <span>Add influencer</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={cn(
                "min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors",
                statusFilter === f.id
                  ? "bg-[#0F2A1D] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, or code..."
            className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-[#0F2A1D] focus:border-[#0F2A1D] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="py-3 px-4 font-semibold">Influencer</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Active / Latest Code</th>
              <th className="py-3 px-4 font-semibold">Ends on</th>
              <th className="py-3 px-4 font-semibold text-right">Clicks</th>
              <th className="py-3 px-4 font-semibold text-right">Orders</th>
              <th className="py-3 px-4 font-semibold text-right">Sales</th>
              <th className="py-3 px-4 font-semibold text-right">Waiting Commission</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-500">
                  Loading influencers...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-slate-500">
                  No influencers match this filter.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/influencers/${r.id}`}
                      className="font-bold text-[#0F2A1D] hover:underline"
                    >
                      {r.name}
                    </Link>
                    <p className="text-[11px] text-slate-500">{r.phone}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                        STATUS_BADGE_STYLES[r.status as InfluencerOverallStatus] ||
                          "bg-slate-100 text-slate-700"
                      )}
                    >
                      {OVERALL_STATUS_LABELS[r.status as InfluencerOverallStatus] || r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[#0F2A1D]">
                    {r.activeCode || "—"}
                    {r.codesCount > 1 && (
                      <span className="ml-1.5 text-[10px] font-sans font-normal text-slate-500">
                        (+{r.codesCount - 1})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {r.endsAt ? formatISTDate(r.endsAt) : "—"}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">{r.clicks}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{r.ordersCount}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {formatPrice(r.sales)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-amber-800 tabular-nums">
                    {formatPrice(r.waitingCommission)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/admin/influencers/${r.id}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
                    >
                      <span>{r.codesCount === 0 ? "Set up code" : "Manage"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Influencer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#0F2A1D]" />
                <h2 className="text-base font-bold text-[#0F2A1D]">Add Influencer</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("existing")}
                className={cn(
                  "min-h-[38px] rounded-lg transition-colors",
                  mode === "existing" ? "bg-white text-[#0F2A1D] shadow-xs" : "text-slate-600"
                )}
              >
                Select Existing User
              </button>
              <button
                type="button"
                onClick={() => setMode("new")}
                className={cn(
                  "min-h-[38px] rounded-lg transition-colors",
                  mode === "new" ? "bg-white text-[#0F2A1D] shadow-xs" : "text-slate-600"
                )}
              >
                Create User by Phone
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateInfluencer} className="space-y-3 text-xs">
              {mode === "existing" ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Search user by name or phone..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                  <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                    {userResults.length === 0 ? (
                      <p className="p-3 text-center text-slate-500">No matching users found.</p>
                    ) : (
                      userResults.map((u) => (
                        <label
                          key={u.id}
                          className="flex min-h-[44px] cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-slate-50"
                        >
                          <input
                            type="radio"
                            name="existingUser"
                            checked={selectedUserId === u.id}
                            onChange={() => setSelectedUserId(u.id)}
                          />
                          <div>
                            <p className="font-semibold text-[#0F2A1D]">
                              {u.name || "Customer"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {u.phone || u.email}
                            </p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#0F2A1D]">Creator Name *</span>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Riya Sharma"
                      className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#0F2A1D]">10-Digit Phone Number *</span>
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#0F2A1D]">Email (optional)</span>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="creator@example.com"
                      className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                </>
              )}

              <label className="block space-y-1">
                <span className="font-semibold text-[#0F2A1D]">Notes (optional)</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Instagram handle or campaign notes..."
                  className="w-full rounded-xl border border-slate-200 p-2.5"
                />
              </label>

              <button
                type="submit"
                disabled={saving || (mode === "existing" && !selectedUserId)}
                className="w-full min-h-[44px] rounded-xl bg-[#0F2A1D] font-semibold text-white hover:bg-black disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Influencer & Continue"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

