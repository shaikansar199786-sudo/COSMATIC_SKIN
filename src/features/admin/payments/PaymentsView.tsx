"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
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

export function PaymentsView() {
  const [payments, setPayments] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [dailyTotals, setDailyTotals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [preset, setPreset] = useState<DateFilterPreset>("today");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchPayments = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/payments?preset=${preset}&method=${methodFilter}&status=${statusFilter}`;
      if (preset === "custom" && customStart && customEnd) {
        url += `&startDate=${customStart}&endDate=${customEnd}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setPayments(json.payments || []);
        setSummary(json.summary || {});
        setDailyTotals(json.dailyTotals || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [preset, customStart, customEnd, methodFilter, statusFilter]);

  const columns: Column<any>[] = [
    {
      key: "id",
      header: "Payment ID",
      render: (row) => (
        <div>
          <span className="font-mono text-[11px] text-[#0F2A1D] font-medium">
            {row.razorpayPaymentId || row.gatewayPaymentId || row.id.slice(0, 14) + "..."}
          </span>
          <p className="text-[10px] text-gray-400">Gateway: {row.gateway}</p>
        </div>
      ),
    },
    {
      key: "orderNumber",
      header: "Order #",
      sortable: true,
      render: (row) => (
        <Link
          href={`/admin/orders/${row.order?.id}`}
          className="font-bold text-[#0F2A1D] hover:text-[#C9A24B] underline decoration-[#C9A24B]/40"
        >
          #{row.order?.orderNumber || "-"}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F2A1D]">
            {row.order?.user?.name || row.order?.address?.fullName || "Guest"}
          </p>
          <p className="text-[10px] text-gray-500">
            {row.order?.user?.phone || row.order?.address?.phone || "-"}
          </p>
        </div>
      ),
    },
    {
      key: "method",
      header: "Method / Gateway",
      render: (row) => (
        <span
          className={cn(
            "rounded px-2 py-0.5 text-[10px] font-semibold",
            row.order?.paymentMode === "PREPAID"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-amber-50 text-amber-800"
          )}
        >
          {row.order?.paymentMode || "PREPAID"} ({row.gateway})
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      render: (row) => (
        <span className="font-bold text-[#0F2A1D]">{formatPrice(row.amount)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
            row.status === "COMPLETED"
              ? "bg-emerald-100 text-emerald-800"
              : row.status === "FAILED" || row.status === "REFUNDED"
              ? "bg-rose-100 text-rose-800"
              : "bg-amber-100 text-amber-800"
          )}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Timestamp (IST)",
      sortable: true,
      render: (row) => (
        <span className="text-[11px] text-gray-500 whitespace-nowrap">
          {formatISTDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      render: (row) => (
        <Link
          href={`/admin/orders/${row.order?.id}`}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9A24B] hover:text-[#0F2A1D]"
        >
          Order <ExternalLink className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  const getCsvData = () => {
    return payments.map((p) => ({
      PaymentId: p.razorpayPaymentId || p.gatewayPaymentId || p.id,
      OrderNumber: p.order?.orderNumber || "",
      CustomerName: p.order?.user?.name || p.order?.address?.fullName || "",
      CustomerMobile: p.order?.user?.phone || p.order?.address?.phone || "",
      Method: p.order?.paymentMode || "PREPAID",
      Gateway: p.gateway,
      Amount: p.amount,
      Status: p.status,
      TimestampIST: formatISTDateTime(p.createdAt),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Payment Reconciliation
          </h1>
          <p className="text-xs text-gray-500">
            Real-time cash flow, gateway settlement & payment audits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportCsvButton
            filename={`ozelis-payments-${new Date().toISOString().split("T")[0]}`}
            data={getCsvData()}
          />
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Collected"
          value={formatPrice(summary.totalCollected || 0)}
          icon={DollarSign}
          highlight
        />
        <StatCard
          title="Prepaid Volume"
          value={formatPrice(summary.prepaidCollected || 0)}
          icon={CheckCircle2}
          subtitle="Razorpay / Cards / UPI"
        />
        <StatCard
          title="COD Pending"
          value={formatPrice(summary.codPending || 0)}
          icon={Clock}
          subtitle="To be collected by courier"
        />
        <StatCard
          title="COD Collected"
          value={formatPrice(summary.codCollected || 0)}
          icon={CheckCircle2}
          subtitle="Delivered & verified"
        />
        <StatCard
          title="Failed Payments"
          value={formatPrice(summary.failedAmount || 0)}
          icon={AlertTriangle}
          subtitle="Unsuccessful attempts"
        />
        <StatCard
          title="Refunded"
          value={formatPrice(summary.refundedAmount || 0)}
          icon={RotateCcw}
          subtitle="Returned funds"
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
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Methods</option>
          <option value="PREPAID">Prepaid</option>
          <option value="COD">Cash on Delivery</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="COD_PENDING">COD Pending</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      {/* Daily Totals Summary Table */}
      {dailyTotals.length > 0 && (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-[#0F2A1D]">
            Daily Collections Summary (IST)
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Date (IST)</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Transactions</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Prepaid Volume</th>
                  <th className="py-2.5 px-3 font-semibold text-right">COD Volume</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Net Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dailyTotals.map((d: any, idx: number) => (
                  <tr key={idx} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-2.5 px-3 font-medium text-[#0F2A1D]">{d.date}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-[#0F2A1D]">{d.txCount}</td>
                    <td className="py-2.5 px-3 text-right text-gray-700">{formatPrice(d.prepaidAmount)}</td>
                    <td className="py-2.5 px-3 text-right text-gray-700">{formatPrice(d.codAmount)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                      {formatPrice(d.netCollected)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Transactions Table */}
      <DataTable
        columns={columns}
        data={payments}
        isLoading={loading}
        searchPlaceholder="Search payment ID, order #, customer, mobile..."
        emptyMessage="No payment transactions found matching criteria."
      />
    </div>
  );
}

