"use client";

import React, { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Save,
  Shield,
  UserPlus,
  KeyRound,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function SettingsView() {
  const { success, error } = useToast();
  const [settings, setSettings] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New admin modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"ADMIN" | "STAFF">("ADMIN");
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // Reset password modal state
  const [resetModalAdmin, setResetModalAdmin] = useState<any | null>(null);
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);

  // Change own password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        setAdmins(data.admins || []);
      } else {
        error(data.error || "Failed to load settings");
      }
    } catch (e) {
      error("Network error fetching settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (data.success) {
        success("Store configurations updated live across website!");
      } else {
        error(data.error || "Failed to save settings");
      }
    } catch (e) {
      error("Network error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: string, val: string) => {
    setSettings((prev) =>
      prev.map((s) => (s.key === key ? { ...s, value: val } : s))
    );
  };

  // Add new admin user
  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim() || !newAdminPassword) {
      error("Please fill in all required fields.");
      return;
    }

    try {
      setCreatingAdmin(true);
      const res = await fetch("/api/admin/settings/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAdminName.trim(),
          email: newAdminEmail.trim(),
          password: newAdminPassword,
          role: newAdminRole,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message || "Admin account created successfully.");
        setShowAddModal(false);
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPassword("");
        fetchSettings();
      } else {
        error(data.error || "Failed to create admin account.");
      }
    } catch (err) {
      error("Error creating admin account.");
    } finally {
      setCreatingAdmin(false);
    }
  };

  // Toggle active status
  const handleToggleActive = async (adminId: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/admin/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminId,
          action: "TOGGLE_ACTIVE",
          isActive: !currentActive,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message);
        fetchSettings();
      } else {
        error(data.error || "Failed to toggle status.");
      }
    } catch (err) {
      error("Error updating account status.");
    }
  };

  // Change role
  const handleChangeRole = async (adminId: string, newRole: "ADMIN" | "STAFF") => {
    try {
      const res = await fetch("/api/admin/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminId,
          action: "CHANGE_ROLE",
          role: newRole,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message);
        fetchSettings();
      } else {
        error(data.error || "Failed to update role.");
      }
    } catch (err) {
      error("Error updating role.");
    }
  };

  // Reset password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalAdmin || !resetNewPassword || resetNewPassword.length < 8) {
      error("Password must be at least 8 characters long.");
      return;
    }

    try {
      setResettingPassword(true);
      const res = await fetch("/api/admin/settings/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: resetModalAdmin.id,
          action: "RESET_PASSWORD",
          newPassword: resetNewPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message);
        setResetModalAdmin(null);
        setResetNewPassword("");
      } else {
        error(data.error || "Failed to reset password.");
      }
    } catch (err) {
      error("Error resetting password.");
    } finally {
      setResettingPassword(false);
    }
  };

  // Change own password
  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      error("Please fill in current and new password.");
      return;
    }
    if (newPassword.length < 8) {
      error("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      error("New passwords do not match.");
      return;
    }

    try {
      setChangingPassword(true);
      const res = await fetch("/api/admin/settings/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success("Your password has been changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        error(data.error || "Failed to change password.");
      }
    } catch (err) {
      error("Error changing password.");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gold/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon className="h-6 w-6 text-gold-dark" />
            <h1 className="font-heading text-2xl font-bold text-ink">
              Store Settings & Admin Accounts
            </h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Site-wide configurations, shipping thresholds, administrator roles, and security settings.
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 shadow-gold"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Store Config"}</span>
        </Button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-sm text-muted">Loading settings...</div>
      ) : (
        <div className="space-y-6">
          {/* SECTION 1: ADMIN & STAFF ACCOUNTS */}
          <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between border-b border-gold/15 pb-3">
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-bronze-dark">
                  Administrative Accounts ({admins.length})
                </h3>
                <p className="text-[11px] text-muted">
                  Manage administrator and staff login credentials with role-based access.
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 text-xs"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Add Admin / Staff</span>
              </Button>
            </div>

            <div className="divide-y divide-gold/10">
              {admins.map((adm) => (
                <div
                  key={adm.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2A1D] text-xs font-bold text-[#C9A24B]">
                      {adm.name?.charAt(0) || "A"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-ink">{adm.name || "Administrator"}</p>
                        <span
                          className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            adm.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-600 border border-red-200"
                          }`}
                        >
                          {adm.isActive ? "Active" : "Deactivated"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted">{adm.email}</p>
                      {adm.lastLoginAt && (
                        <p className="text-[10px] text-gray-400">
                          Last login: {new Date(adm.lastLoginAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Role selector */}
                    <select
                      value={adm.role}
                      onChange={(e) =>
                        handleChangeRole(adm.id, e.target.value as "ADMIN" | "STAFF")
                      }
                      className="text-xs font-semibold rounded-lg border border-gold/30 bg-[#FAF7F2] px-2 py-1 text-ink focus:outline-none"
                    >
                      <option value="ADMIN">ADMIN (Full Access)</option>
                      <option value="STAFF">STAFF (Orders Only)</option>
                    </select>

                    {/* Reset password button */}
                    <button
                      type="button"
                      onClick={() => {
                        setResetModalAdmin(adm);
                        setResetNewPassword("");
                      }}
                      title="Reset Password"
                      className="rounded-lg border border-gold/30 p-1.5 text-xs font-semibold text-bronze-dark hover:bg-gold/10 transition-colors"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                    </button>

                    {/* Deactivate/Activate toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(adm.id, adm.isActive)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                        adm.isActive
                          ? "border-red-200 text-red-600 hover:bg-red-50"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      {adm.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2: CHANGE OWN PASSWORD */}
          <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
            <div className="border-b border-gold/15 pb-2">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-bronze-dark flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#C9A24B]" />
                Change Your Password
              </h3>
              <p className="text-[11px] text-muted">
                Update the password for your currently logged-in administrator account.
              </p>
            </div>

            <form onSubmit={handleChangeOwnPassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">New Password (min 8 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3 flex justify-end">
                <Button type="submit" disabled={changingPassword} size="sm">
                  {changingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </div>

          {/* SECTION 3: STORE CONFIGURATIONS */}
          <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-bronze-dark border-b border-gold/15 pb-2">
              Company Identity & Legal Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted">Company Registered Name</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "company_name")?.value || ""}
                  onChange={(e) => updateSetting("company_name", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">GSTIN</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "company_gstin")?.value || ""}
                  onChange={(e) => updateSetting("company_gstin", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted">Registered Address</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "company_address")?.value || ""}
                  onChange={(e) => updateSetting("company_address", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
            </div>
          </div>

          {/* Shipping & Payment Calculations */}
          <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-bronze-dark border-b border-gold/15 pb-2">
              Shipping & Payment Thresholds
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted">Free Shipping (₹)</label>
                <input
                  type="number"
                  value={settings.find((s) => s.key === "free_shipping_threshold")?.value || "499"}
                  onChange={(e) => updateSetting("free_shipping_threshold", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">Standard Shipping (₹)</label>
                <input
                  type="number"
                  value={settings.find((s) => s.key === "shipping_charge")?.value || "49"}
                  onChange={(e) => updateSetting("shipping_charge", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">COD Extra Fee (₹)</label>
                <input
                  type="number"
                  value={settings.find((s) => s.key === "cod_fee")?.value || "40"}
                  onChange={(e) => updateSetting("cod_fee", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">Prepaid Discount (%)</label>
                <input
                  type="number"
                  value={settings.find((s) => s.key === "prepaid_discount_percent")?.value || "5"}
                  onChange={(e) => updateSetting("prepaid_discount_percent", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
            </div>
          </div>

          {/* Contact & Support */}
          <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-bronze-dark border-b border-gold/15 pb-2">
              Customer Support Channels
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted">Support Email</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "support_email")?.value || ""}
                  onChange={(e) => updateSetting("support_email", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">Support Phone</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "support_phone")?.value || ""}
                  onChange={(e) => updateSetting("support_phone", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted">WhatsApp Support</label>
                <input
                  type="text"
                  value={settings.find((s) => s.key === "support_whatsapp")?.value || ""}
                  onChange={(e) => updateSetting("support_whatsapp", e.target.value)}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD ADMIN / STAFF */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-gold/30 space-y-4">
            <div className="flex items-center justify-between border-b border-gold/20 pb-3">
              <h3 className="font-heading text-base font-bold text-ink">
                Create Admin or Staff Account
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-ink text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-muted">Full Name</label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted">Email Address</label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="admin@ozelis.com"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted">Initial Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted">Role</label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value as "ADMIN" | "STAFF")}
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                >
                  <option value="ADMIN">ADMIN (Full Store Access)</option>
                  <option value="STAFF">STAFF (Orders Management Only)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={creatingAdmin}>
                  {creatingAdmin ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET PASSWORD */}
      {resetModalAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-gold/30 space-y-4">
            <div className="flex items-center justify-between border-b border-gold/20 pb-3">
              <div>
                <h3 className="font-heading text-sm font-bold text-ink">Reset Admin Password</h3>
                <p className="text-[11px] text-muted">{resetModalAdmin.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setResetModalAdmin(null)}
                className="text-gray-400 hover:text-ink text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-muted">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-xs font-semibold text-ink focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setResetModalAdmin(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={resettingPassword}>
                  {resettingPassword ? "Resetting..." : "Set Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
