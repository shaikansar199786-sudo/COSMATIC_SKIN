"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import {
  DateFilter,
  DateFilterPreset,
  DataTable,
  StatCard,
  ExportCsvButton,
  Column,
} from "@/features/admin/shared";
import { formatISTDateTime } from "@/lib/admin/dateRange";

const SKIN_TYPES = ["Oily", "Dry", "Combination", "Sensitive", "Normal"];

export function CustomersView() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const [preset, setPreset] = useState<DateFilterPreset>("today");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [skinTypeFilter, setSkinTypeFilter] = useState("ALL");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/customers?preset=${preset}&skinType=${skinTypeFilter}&orderStatus=${orderStatusFilter}`;
      if (preset === "custom" && customStart && customEnd) {
        url += `&startDate=${customStart}&endDate=${customEnd}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setCustomers(json.customers || []);
        setMetrics(json.metrics || {});
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [preset, customStart, customEnd, skinTypeFilter, orderStatusFilter]);

  const columns: Column<any>[] = [
    {
      key: "name",
      header: "Customer",
      sortable: true,
      render: (row) => (
        <div className="space-y-0.5">
          <Link
            href={`/admin/customers/${row.id}`}
            className="font-bold text-[#0F2A1D] hover:text-[#C9A24B] underline decoration-[#C9A24B]/30"
          >
            {row.name}
          </Link>
          <p className="text-[10px] text-gray-500">{row.email || "No email"}</p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Mobile Number",
      render: (row) => (
        <span className="font-mono text-xs text-gray-700">{row.phone}</span>
      ),
    },
    {
      key: "skinType",
      header: "Skin Type",
      render: (row) => (
        <span className="rounded-md bg-[#FAF7F2] border border-[#E8E2D9] px-2 py-0.5 text-[10px] font-medium text-[#0F2A1D]">
          {row.skinType}
        </span>
      ),
    },
    {
      key: "totalOrders",
      header: "Orders",
      sortable: true,
      render: (row) => (
        <span className="font-bold text-[#0F2A1D]">{row.totalOrders}</span>
      ),
    },
    {
      key: "totalSpent",
      header: "Total Spent",
      sortable: true,
      render: (row) => (
        <span className="font-bold text-[#0F2A1D]">{formatPrice(row.totalSpent)}</span>
      ),
    },
    {
      key: "lastLoginAt",
      header: "Last Login (IST)",
      sortable: true,
      render: (row) => (
        <span className="text-[11px] text-gray-500 whitespace-nowrap">
          {formatISTDateTime(row.lastLoginAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Account",
      render: (row) =>
        row.isBlocked ? (
          <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
            <ShieldAlert className="h-3 w-3" /> Blocked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            <ShieldCheck className="h-3 w-3" /> Active
          </span>
        ),
    },
    {
      key: "action",
      header: "",
      render: (row) => (
        <Link
          href={`/admin/customers/${row.id}`}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9A24B] hover:text-[#0F2A1D]"
        >
          Profile <ExternalLink className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  const getCsvData = () => {
    return customers.map((c) => ({
      CustomerId: c.id,
      FullName: c.name,
      Phone: c.phone,
      Email: c.email,
      SkinType: c.skinType,
      Gender: c.gender,
      TotalOrders: c.totalOrders,
      TotalSpent: c.totalSpent,
      AccountStatus: c.isBlocked ? "BLOCKED" : "ACTIVE",
      LastLoginIST: formatISTDateTime(c.lastLoginAt),
      RegisteredAtIST: formatISTDateTime(c.createdAt),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Customer Directory
          </h1>
          <p className="text-xs text-gray-500">
            Registered patrons, skin profiles, lifetime value & authentication history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportCsvButton
            filename={`ozelis-customers-${new Date().toISOString().split("T")[0]}`}
            data={getCsvData()}
          />
        </div>
      </div>

      {/* 4 Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Registered"
          value={metrics.totalRegistered ?? 0}
          icon={Users}
          highlight
        />
        <StatCard
          title="New Today (IST)"
          value={metrics.newToday ?? 0}
          icon={UserPlus}
          subtitle="Signed up today"
        />
        <StatCard
          title="Logged In Today"
          value={metrics.loggedInToday ?? 0}
          icon={Clock}
          subtitle="Active today"
        />
        <StatCard
          title="Active (Last 7 Days)"
          value={metrics.active7Days ?? 0}
          icon={ShieldCheck}
          subtitle="Recent customer retention"
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
        <DateFilter
          value={preset}
          customStart={customStart}
          customEnd={customEnd}
          onChange={(p, s, e) => {
            setPreset(p);
            if (s && e) {
              setCustomStart(s);
              setCustomEnd(e);
            }
          }}
        />

        <select
          value={skinTypeFilter}
          onChange={(e) => setSkinTypeFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Skin Types</option>
          {SKIN_TYPES.map((st) => (
            <option key={st} value={st}>
              {st} Skin
            </option>
          ))}
        </select>

        <select
          value={orderStatusFilter}
          onChange={(e) => setOrderStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Purchasing Behaviors</option>
          <option value="ORDERED">Has Placed Orders</option>
          <option value="NEVER_ORDERED">Never Ordered</option>
        </select>
      </div>

      {/* Main Customers Table */}
      <DataTable
        columns={columns}
        data={customers}
        isLoading={loading}
        searchPlaceholder="Search customer by name, mobile, email..."
        emptyMessage="No customers found matching filter criteria."
      />
    </div>
  );
}

