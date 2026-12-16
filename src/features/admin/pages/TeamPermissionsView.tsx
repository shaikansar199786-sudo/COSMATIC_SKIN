"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  UserPlus,
  Shield,
  Save,
  X,
  SlidersHorizontal,
  Pencil,
  Trash2,
  Plus,
  ChevronDown,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { CMS_PAGE_SEEDS } from "./defaults";
import { SIDEBAR_PERMISSION_PAGES } from "@/lib/admin/permissions";

const ALL_PERMISSION_KEYS = [
  ...SIDEBAR_PERMISSION_PAGES.map((p) => p.key),
  ...CMS_PAGE_SEEDS.map((p) => p.key),
];

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
  isActive: boolean;
  lastLoginAt?: string | null;
  pagePermissions: { pageKey: string }[];
}

export function TeamPermissionsView({ currentAdminId }: { currentAdminId: string }) {
  const { success, error } = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [teamRoles, setTeamRoles] = useState<string[]>([
    "Sales",
    "Accountant",
    "Production Team",
  ]);
  const [memberDepts, setMemberDepts] = useState<Record<string, string>>({});
  const [newRoleInput, setNewRoleInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Add / Edit Member Modal State
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [editingMemberRow, setEditingMemberRow] = useState<TeamMember | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [department, setDepartment] = useState("");

  // Page Visibility Modal State
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [pageAccessMap, setPageAccessMap] = useState<Record<string, string[]>>({});

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const admins: TeamMember[] = Array.isArray(data.admins) ? data.admins : [];
        setMembers(admins);
        if (Array.isArray(data.teamRoles)) setTeamRoles(data.teamRoles);
        if (data.memberDepartments && typeof data.memberDepartments === "object") {
          setMemberDepts(data.memberDepartments);
        }
        const nextMap: Record<string, string[]> = {};
        for (const a of admins) {
          nextMap[a.id] = (a.pagePermissions || []).map((p) => p.pageKey);
        }
        setPageAccessMap(nextMap);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const openAddModal = () => {
    setEditingMemberRow(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("STAFF");
    setDepartment(teamRoles[0] || "");
    setRoleDropdownOpen(false);
    setMemberModalOpen(true);
  };

  const openEditModal = (m: TeamMember) => {
    setEditingMemberRow(m);
    setName(m.name);
    setEmail(m.email);
    setPassword("");
    setRole(m.role);
    setDepartment(memberDepts[m.id] || "");
    setRoleDropdownOpen(false);
    setMemberModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingMemberRow) {
        const res = await fetch("/api/admin/settings/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingMemberRow.id,
            action: "UPDATE_INFO",
            name,
            email,
            role,
            department,
            newPassword: password || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          success(`Updated ${name}`);
          setMemberModalOpen(false);
          await loadTeam();
        } else {
          error(data.error || "Failed to update team member.");
        }
      } else {
        const res = await fetch("/api/admin/settings/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role, department }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          success(`Added ${name}`);
          setMemberModalOpen(false);
          await loadTeam();
        } else {
          error(data.error || "Failed to add team member.");
        }
      }
    } catch {
      error("Network error saving team member.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMember = async (m: TeamMember) => {
    if (!confirm(`Delete team member "${m.name}" (${m.email})?`)) return;
    setSavingId(m.id);
    try {
      const res = await fetch(`/api/admin/settings/users?id=${encodeURIComponent(m.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMembers((prev) => prev.filter((item) => item.id !== m.id));
        success(`Deleted ${m.name}`);
      } else {
        error(data.error || "Failed to delete member.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleQuickDeptChange = async (member: TeamMember, nextDept: string) => {
    setSavingId(member.id);
    try {
      const res = await fetch("/api/admin/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: member.id,
          action: "UPDATE_INFO",
          name: member.name,
          email: member.email,
          role: member.role,
          department: nextDept,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMemberDepts((prev) => {
          const next = { ...prev };
          if (nextDept) next[member.id] = nextDept;
          else delete next[member.id];
          return next;
        });
        success(`Updated role for ${member.name}`);
      } else {
        error(data.error || "Failed to update role.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleLock = async (member: TeamMember) => {
    setSavingId(member.id);
    try {
      const res = await fetch("/api/admin/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: member.id,
          action: "TOGGLE_ACTIVE",
          isActive: !member.isActive,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMembers((prev) =>
          prev.map((m) => (m.id === member.id ? { ...m, isActive: !member.isActive } : m))
        );
        success(!member.isActive ? `${member.name} unlocked` : `${member.name} locked`);
      } else {
        error(data.error || "Failed to update status.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const persistRolesList = async (nextRoles: string[]) => {
    const res = await fetch("/api/admin/settings/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SAVE_ROLES", roles: nextRoles }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setTeamRoles(data.roles);
    } else {
      error(data.error || "Failed to update roles.");
    }
  };

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newRoleInput.trim();
    if (!clean) return;
    if (teamRoles.some((r) => r.toLowerCase() === clean.toLowerCase())) {
      error("Role already exists.");
      return;
    }
    const next = [...teamRoles, clean];
    setTeamRoles(next);
    setNewRoleInput("");
    await persistRolesList(next);
    success(`Added role "${clean}"`);
  };

  const handleRemoveRole = async (roleToRemove: string) => {
    const next = teamRoles.filter((r) => r !== roleToRemove);
    setTeamRoles(next);
    await persistRolesList(next);
    success(`Removed role "${roleToRemove}"`);
  };

  const togglePageKey = (userId: string, pageKey: string) => {
    setPageAccessMap((prev) => {
      const cur = prev[userId] || [];
      const next = cur.includes(pageKey)
        ? cur.filter((k) => k !== pageKey)
        : [...cur, pageKey];
      return { ...prev, [userId]: next };
    });
  };

  const handleSavePages = async (member: TeamMember) => {
    setSavingId(member.id);
    try {
      const pageKeys = pageAccessMap[member.id] || [];
      const res = await fetch("/api/admin/cms/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: member.id, pageKeys }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success(`Saved visible pages for ${member.name}`);
        setEditingMemberId(null);
      } else {
        error(data.error || "Failed to save page access.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const editingMember = members.find((m) => m.id === editingMemberId) || null;
  const editingAssigned = editingMember ? pageAccessMap[editingMember.id] || [] : [];

  return (
    <div className="space-y-5 pb-20 w-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pages"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#0F2A1D]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
              Team, Locking &amp; Page Access
            </h1>
            <p className="text-xs text-slate-500">
              Manage team members, roles, account locking, and visible pages.
            </p>
          </div>
        </div>

        <Button type="button" size="sm" onClick={openAddModal}>
          <UserPlus className="h-4 w-4 mr-1.5" />
          Add Team Member
        </Button>
      </div>

      {/* Team Members Table */}
      <div className="rounded-2xl border border-[#E8E2D9] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-6 animate-pulse space-y-3">
            <div className="h-10 bg-slate-100 rounded-xl" />
            <div className="h-12 bg-slate-50 rounded-xl" />
            <div className="h-12 bg-slate-50 rounded-xl" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#FAF9F7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Team Member</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Account Lock</th>
                  <th className="px-4 py-3.5">Visible Pages</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {members.map((m) => {
                  const isSelf = m.id === currentAdminId;
                  const assignedCount = (pageAccessMap[m.id] || []).length;
                  const dept = memberDepts[m.id];
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Member */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                              m.isActive
                                ? "border-emerald-200 bg-emerald-50 text-[#0F2A1D]"
                                : "border-rose-200 bg-rose-50 text-rose-600"
                            }`}
                          >
                            {m.isActive ? (
                              <Shield className="h-4 w-4" />
                            ) : (
                              <Lock className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#0F2A1D]">{m.name}</span>
                              {isSelf && (
                                <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500">{m.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              m.role === "ADMIN"
                                ? "bg-[#0F2A1D] text-white"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {m.role}
                          </span>
                          <select
                            value={dept || ""}
                            disabled={savingId === m.id}
                            onChange={(e) => handleQuickDeptChange(m, e.target.value)}
                            aria-label={`Team role for ${m.name}`}
                            className="h-8 rounded-lg border border-slate-200 bg-[#FAF9F7] px-2.5 text-xs font-semibold text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none disabled:opacity-60"
                          >
                            <option value="">No Role</option>
                            {teamRoles.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* Account Lock Switch */}
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={m.isActive}
                          disabled={isSelf || savingId === m.id}
                          onClick={() => handleToggleLock(m)}
                          className="inline-flex items-center gap-2.5 cursor-pointer select-none disabled:opacity-50"
                        >
                          <span
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                              m.isActive ? "bg-emerald-600" : "bg-rose-500"
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                m.isActive ? "translate-x-4" : "translate-x-1"
                              }`}
                            />
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              m.isActive ? "text-emerald-700" : "text-rose-600"
                            }`}
                          >
                            {m.isActive ? "Active" : "Locked"}
                          </span>
                        </button>
                      </td>

                      {/* Visible Pages */}
                      <td className="px-4 py-3.5">
                        {m.role === "ADMIN" ? (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                            All Pages
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEditingMemberId(m.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F2A1D]/30 bg-[#FAF9F7] px-3 py-1.5 text-xs font-bold text-[#0F2A1D] hover:bg-[#0F2A1D] hover:text-white transition-colors"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>
                              Pages ({assignedCount}/{ALL_PERMISSION_KEYS.length})
                            </span>
                          </button>
                        )}
                      </td>

                      {/* Actions (Edit + Delete) */}
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(m)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#0F2A1D] hover:text-[#0F2A1D] transition-colors"
                            title="Edit member"
                            aria-label={`Edit ${m.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || savingId === m.id}
                            onClick={() => handleDeleteMember(m)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition-colors"
                            title={isSelf ? "Cannot delete own account" : "Delete member"}
                            aria-label={`Delete ${m.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Team Member Popup Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMemberModalOpen(false)}
          />
          <form
            onSubmit={handleSaveMember}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2A1D]">
                <UserPlus className="h-4 w-4 text-amber-600" />
                <span>{editingMemberRow ? "Edit Team Member" : "Add Team Member"}</span>
              </div>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close popup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Name</label>
                <Input
                  placeholder="e.g. Riya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email</label>
                <Input
                  type="email"
                  placeholder="riya@ozelis.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {editingMemberRow ? "New Password (optional)" : "Password (min 8 chars)"}
                </label>
                <Input
                  type="password"
                  placeholder={editingMemberRow ? "Leave blank to keep current" : "••••••••"}
                  minLength={editingMemberRow ? undefined : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingMemberRow}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Team Role
                  </label>
                  <button
                    type="button"
                    onClick={() => setRoleDropdownOpen((v) => !v)}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-[#FAF9F7] px-3 text-xs font-semibold text-[#0F2A1D] flex items-center justify-between focus:border-[#0F2A1D] focus:outline-none"
                  >
                    <span className="truncate">{department || "None"}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  </button>

                  {roleDropdownOpen && (
                    <div className="absolute left-0 right-0 mt-1 z-30 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                      <div className="max-h-44 overflow-y-auto divide-y divide-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setDepartment("");
                            setRoleDropdownOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-medium text-slate-500 hover:bg-[#FAF9F7] flex items-center justify-between"
                        >
                          <span>None</span>
                          {!department && <Check className="h-3.5 w-3.5 text-[#0F2A1D]" />}
                        </button>
                        {teamRoles.map((r) => (
                          <div
                            key={r}
                            className="flex items-center justify-between px-3 py-2 hover:bg-[#FAF9F7]"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setDepartment(r);
                                setRoleDropdownOpen(false);
                              }}
                              className="flex-1 text-left text-xs font-semibold text-[#0F2A1D] flex items-center gap-1.5"
                            >
                              {department === r && (
                                <Check className="h-3.5 w-3.5 text-[#0F2A1D] shrink-0" />
                              )}
                              <span className="truncate">{r}</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (department === r) setDepartment("");
                                handleRemoveRole(r);
                              }}
                              className="ml-2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                              aria-label={`Remove ${r} role`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-slate-200 bg-[#FAF9F7] p-2 flex items-center gap-1.5">
                        <Input
                          placeholder="New role..."
                          value={newRoleInput}
                          onChange={(e) => setNewRoleInput(e.target.value)}
                          className="h-7 text-xs bg-white flex-1 px-2"
                        />
                        <button
                          type="button"
                          onClick={handleAddRole}
                          className="h-7 px-2 rounded-lg bg-[#0F2A1D] text-white text-[11px] font-bold hover:bg-black shrink-0 inline-flex items-center gap-0.5"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Access Level
                  </label>
                  <select
                    value={role}
                    disabled={editingMemberRow?.id === currentAdminId}
                    onChange={(e) => setRole(e.target.value as "STAFF" | "ADMIN")}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-[#FAF9F7] px-3 text-xs font-semibold text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none disabled:opacity-60"
                  >
                    <option value="STAFF">STAFF</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMemberModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                <Save className="h-3.5 w-3.5 mr-1.5" />
                {submitting
                  ? "Saving..."
                  : editingMemberRow
                  ? "Save Changes"
                  : "Add Member"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Page Visibility On/Off Popup Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setEditingMemberId(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D]">
                  Visible Pages — {editingMember.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Turn pages On or Off for this team member.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMemberId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close popup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="font-semibold text-slate-500">
                {editingAssigned.length} of {ALL_PERMISSION_KEYS.length} On
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPageAccessMap((prev) => ({
                      ...prev,
                      [editingMember.id]: ALL_PERMISSION_KEYS,
                    }))
                  }
                  className="font-bold text-[#0F2A1D] hover:underline"
                >
                  All On
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() =>
                    setPageAccessMap((prev) => ({ ...prev, [editingMember.id]: [] }))
                  }
                  className="font-bold text-slate-500 hover:text-rose-600 hover:underline"
                >
                  All Off
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-[#FAF9F7]">
              <div className="px-3.5 py-2 bg-slate-100/80 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Admin Sidebar Pages
              </div>
              <div className="divide-y divide-slate-100">
                {SIDEBAR_PERMISSION_PAGES.map((pg) => {
                  const isOn = editingAssigned.includes(pg.key);
                  return (
                    <div
                      key={pg.key}
                      className="flex items-center justify-between px-3.5 py-2.5"
                    >
                      <span className="text-xs font-semibold text-[#0F2A1D]">{pg.title}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        onClick={() => togglePageKey(editingMember.id, pg.key)}
                        className="inline-flex items-center gap-2 cursor-pointer select-none"
                      >
                        <span
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            isOn ? "bg-[#0F2A1D]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                              isOn ? "translate-x-4" : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span
                          className={`w-6 text-right text-[11px] font-bold ${
                            isOn ? "text-[#0F2A1D]" : "text-slate-400"
                          }`}
                        >
                          {isOn ? "On" : "Off"}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="px-3.5 py-2 bg-slate-100/80 border-y border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Storefront CMS Pages
              </div>
              <div className="divide-y divide-slate-100">
                {CMS_PAGE_SEEDS.map((pg) => {
                  const isOn = editingAssigned.includes(pg.key);
                  return (
                    <div
                      key={pg.key}
                      className="flex items-center justify-between px-3.5 py-2.5"
                    >
                      <span className="text-xs font-semibold text-[#0F2A1D]">{pg.title}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        onClick={() => togglePageKey(editingMember.id, pg.key)}
                        className="inline-flex items-center gap-2 cursor-pointer select-none"
                      >
                        <span
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            isOn ? "bg-[#0F2A1D]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                              isOn ? "translate-x-4" : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span
                          className={`w-6 text-right text-[11px] font-bold ${
                            isOn ? "text-[#0F2A1D]" : "text-slate-400"
                          }`}
                        >
                          {isOn ? "On" : "Off"}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingMemberId(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={savingId === editingMember.id}
                onClick={() => handleSavePages(editingMember)}
              >
                <Save className="h-3.5 w-3.5 mr-1.5" />
                {savingId === editingMember.id ? "Saving..." : "Save Access"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
