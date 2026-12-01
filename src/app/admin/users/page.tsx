"use client";

import React, { useEffect, useState } from "react";
import { Shield, UserPlus, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "STAFF">("STAFF");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings/users");
      const json = await res.json();
      if (res.ok && json.admins) {
        setAdmins(json.admins);
      } else if (json.error) {
        setMessage(json.error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const json = await res.json();
      if (res.ok) {
        setName("");
        setEmail("");
        setPassword("");
        setMessage("Admin user created.");
        await loadAdmins();
      } else {
        setMessage(json.error || "Failed to create user.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleToggle = async (id: string, nextRole: "ADMIN" | "STAFF") => {
    const res = await fetch("/api/admin/settings/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: nextRole }),
    });
    if (res.ok) {
      await loadAdmins();
    }
  };

  const handleActiveToggle = async (id: string, isActive: boolean) => {
    const res = await fetch("/api/admin/settings/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    if (res.ok) {
      await loadAdmins();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
            Admin Users & Roles
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">
            ADMIN has full access. STAFF cannot access Settings, Users, or Reports.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAdmins}
          aria-label="Refresh users"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E8E2D9] bg-white text-[#0F2A1D]"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#E8E2D9] bg-white px-4 py-3 text-xs font-medium text-[#0F2A1D]">
          {message}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F2A1D]">
          <UserPlus className="h-4 w-4 text-[#C9A24B]" />
          Add Admin or Staff Member
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3 text-xs text-[#0F2A1D]"
          />
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3 text-xs text-[#0F2A1D]"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3 text-xs text-[#0F2A1D]"
          />
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "ADMIN" | "STAFF")}
              className="min-h-[44px] flex-1 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#0F2A1D]"
            >
              <option value="STAFF">STAFF</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
            >
              {submitting ? "..." : "Add"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-xl border border-[#E8E2D9] bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
            <tr>
              <th className="py-3 px-4 font-semibold">User</th>
              <th className="py-3 px-4 font-semibold">Role</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Last Login</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {admins.map((adm) => (
              <tr key={adm.id}>
                <td className="py-3 px-4">
                  <p className="font-bold text-[#0F2A1D]">{adm.name}</p>
                  <p className="text-[11px] text-gray-500">{adm.email}</p>
                </td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#E8E2D9] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2A1D]">
                    <Shield className="h-3 w-3 text-[#C9A24B]" />
                    {adm.role}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      adm.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    )}
                  >
                    {adm.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500">
                  {adm.lastLoginAt ? formatISTDateTime(adm.lastLoginAt) : "Never"}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleRoleToggle(adm.id, adm.role === "ADMIN" ? "STAFF" : "ADMIN")
                      }
                      className="min-h-[36px] rounded-lg border border-[#E8E2D9] px-2.5 text-[11px] font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2]"
                    >
                      Make {adm.role === "ADMIN" ? "STAFF" : "ADMIN"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleActiveToggle(adm.id, !adm.isActive)}
                      className="min-h-[36px] rounded-lg border border-[#E8E2D9] px-2.5 text-[11px] font-semibold text-gray-700 hover:bg-[#FAF7F2]"
                    >
                      {adm.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

