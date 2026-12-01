"use client";

import React, { useState } from "react";
import {
  Users,
  Copy,
  Check,
  QrCode,
  Download,
  Plus,
  TrendingUp,
  DollarSign,
  MousePointer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";

export default function AdminAffiliatesPage() {
  const { success } = useToast();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [qrModalCode, setQrModalCode] = useState<string | null>(null);

  const [affiliates, setAffiliates] = useState([
    {
      id: "aff-1",
      name: "Style Curator",
      code: "FASHION20",
      email: "affiliate@curator.com",
      commissionType: "PERCENT",
      commissionValue: 12.5,
      clicks: 1420,
      signups: 84,
      orders: 38,
      revenue: 68400,
      commission: 8550,
      status: "APPROVED",
      isActive: true,
    },
    {
      id: "aff-2",
      name: "Modern Gentleman Club",
      code: "MGC10",
      email: "mgc@gentleman.com",
      commissionType: "FLAT",
      commissionValue: 250,
      clicks: 890,
      signups: 42,
      orders: 19,
      revenue: 42800,
      commission: 4750,
      status: "PENDING",
      isActive: true,
    },
  ]);

  const [newAffiliate, setNewAffiliate] = useState({
    name: "",
    code: "",
    email: "",
    commissionType: "PERCENT",
    commissionValue: 10,
  });

  const handleCopy = (code: string) => {
    const url = `${window.location.origin}/r/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(code);
    success(`Copied affiliate referral link: ${url}`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = {
      id: `aff-${Date.now()}`,
      name: newAffiliate.name,
      code: newAffiliate.code.toUpperCase(),
      email: newAffiliate.email,
      commissionType: newAffiliate.commissionType,
      commissionValue: Number(newAffiliate.commissionValue),
      clicks: 0,
      signups: 0,
      orders: 0,
      revenue: 0,
      commission: 0,
      status: "PENDING",
      isActive: true,
    };
    setAffiliates([created, ...affiliates]);
    setIsCreateOpen(false);
    success(`Affiliate ${created.name} created with code ${created.code}!`);
  };

  const handleExportCSV = () => {
    const headers = "Name,Code,Email,Clicks,Signups,Orders,Revenue,Commission,Status\n";
    const rows = affiliates
      .map(
        (a) =>
          `"${a.name}","${a.code}","${a.email}",${a.clicks},${a.signups},${a.orders},${a.revenue},${a.commission},"${a.status}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `affiliates_report_${Date.now()}.csv`;
    a.click();
    success("Affiliate performance CSV exported!");
  };

  const handleApprove = (id: string) => {
    setAffiliates((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "APPROVED" } : a))
    );
    success("Affiliate payouts approved!");
  };

  const handleMarkPaid = (id: string) => {
    setAffiliates((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "PAID" } : a))
    );
    success("Commission payout marked as PAID!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Affiliate & Referral Network
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage partners, track 30-day cookie conversions and payout commissions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Affiliate
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <MousePointer className="h-4 w-4 text-brand" />
            <span>Referral Clicks</span>
          </div>
          <p className="font-heading text-2xl font-bold text-ink mt-2">2,310</p>
          <p className="text-[11px] text-emerald-800 mt-0.5">+18% this month</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <Users className="h-4 w-4 text-brand" />
            <span>Customer Signups</span>
          </div>
          <p className="font-heading text-2xl font-bold text-ink mt-2">126</p>
          <p className="text-[11px] text-muted mt-0.5">5.4% conversion rate</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <TrendingUp className="h-4 w-4 text-brand" />
            <span>Affiliate Revenue</span>
          </div>
          <p className="font-heading text-2xl font-bold text-ink mt-2 tabular-nums">
            ₹1,11,200
          </p>
          <p className="text-[11px] text-emerald-800 mt-0.5">57 completed orders</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <DollarSign className="h-4 w-4 text-brand" />
            <span>Total Commission</span>
          </div>
          <p className="font-heading text-2xl font-bold text-ink mt-2 tabular-nums">
            ₹13,300
          </p>
          <p className="text-[11px] text-muted mt-0.5">₹4,750 pending payout</p>
        </div>
      </div>

      {/* Affiliates Table */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-soft">
        <table className="w-full text-left text-xs">
          <thead className="bg-canvas border-b border-line text-muted uppercase tracking-wider font-semibold">
            <tr>
              <th className="p-4">Affiliate & Code</th>
              <th className="p-4">Commission</th>
              <th className="p-4">Clicks / Signups</th>
              <th className="p-4">Orders & Revenue</th>
              <th className="p-4">Commission Due</th>
              <th className="p-4">Payout Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink">
            {affiliates.map((aff) => (
              <tr key={aff.id} className="hover:bg-canvas/40 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-sm text-ink">{aff.name}</div>
                  <div className="text-[11px] text-muted">{aff.email}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="rounded bg-brand/10 px-2 py-0.5 font-mono text-[11px] font-bold text-brand">
                      {aff.code}
                    </span>
                    <button
                      onClick={() => handleCopy(aff.code)}
                      className="text-muted hover:text-brand"
                      title="Copy referral link"
                    >
                      {copiedCode === aff.code ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => setQrModalCode(aff.code)}
                      className="text-muted hover:text-brand"
                      title="Show QR Code"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>

                <td className="p-4 font-semibold tabular-nums">
                  {aff.commissionType === "PERCENT"
                    ? `${aff.commissionValue}%`
                    : `Flat ₹${aff.commissionValue}`}
                </td>

                <td className="p-4 tabular-nums">
                  <div>{aff.clicks} clicks</div>
                  <div className="text-muted">{aff.signups} signups</div>
                </td>

                <td className="p-4 tabular-nums">
                  <div className="font-bold">₹{aff.revenue.toLocaleString()}</div>
                  <div className="text-muted">{aff.orders} orders</div>
                </td>

                <td className="p-4 font-bold text-brand tabular-nums">
                  ₹{aff.commission.toLocaleString()}
                </td>

                <td className="p-4">
                  <Badge
                    variant={
                      aff.status === "PAID"
                        ? "success"
                        : aff.status === "APPROVED"
                        ? "brand"
                        : "outline"
                    }
                  >
                    {aff.status}
                  </Badge>
                </td>

                <td className="p-4 text-right space-x-1.5">
                  {aff.status === "PENDING" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleApprove(aff.id)}
                    >
                      Approve
                    </Button>
                  )}
                  {aff.status === "APPROVED" && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleMarkPaid(aff.id)}
                    >
                      Mark Paid
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Affiliate Modal */}
      <Sheet
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Add New Affiliate Partner"
      >
        <form onSubmit={handleCreate} className="space-y-4 py-2">
          <div>
            <label className="text-xs font-semibold text-muted block mb-1">Partner Name</label>
            <Input
              placeholder="e.g. Fashion Influencer"
              value={newAffiliate.name}
              onChange={(e) => setNewAffiliate({ ...newAffiliate, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted block mb-1">Unique Referral Code</label>
            <Input
              placeholder="e.g. INFLUENCER20"
              value={newAffiliate.code}
              onChange={(e) =>
                setNewAffiliate({
                  ...newAffiliate,
                  code: e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
                })
              }
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted block mb-1">Partner Email</label>
            <Input
              type="email"
              placeholder="partner@influencer.com"
              value={newAffiliate.email}
              onChange={(e) => setNewAffiliate({ ...newAffiliate, email: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Commission Type</label>
              <select
                value={newAffiliate.commissionType}
                onChange={(e) => setNewAffiliate({ ...newAffiliate, commissionType: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              >
                <option value="PERCENT">Percentage (%)</option>
                <option value="FLAT">Flat Fee (₹)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Commission Value</label>
              <Input
                type="number"
                value={newAffiliate.commissionValue}
                onChange={(e) => setNewAffiliate({ ...newAffiliate, commissionValue: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" size="lg" className="w-full">
              Create Affiliate
            </Button>
          </div>
        </form>
      </Sheet>

      {/* QR Code Modal */}
      {qrModalCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-xs rounded-3xl bg-surface p-6 text-center shadow-card animate-fade-up">
            <h3 className="font-heading text-lg font-bold text-ink">
              Referral QR Code
            </h3>
            <p className="text-xs text-muted mt-1">Code: {qrModalCode}</p>

            <div className="my-6 flex justify-center">
              <div className="h-44 w-44 rounded-2xl border-2 border-dashed border-brand/50 bg-canvas p-4 flex flex-col items-center justify-center">
                <QrCode className="h-28 w-28 text-brand" />
                <span className="text-[10px] text-muted mt-1">Scan to visit store</span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setQrModalCode(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

