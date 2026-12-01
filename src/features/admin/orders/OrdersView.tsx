"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  ExternalLink,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import {
  DateFilter,
  DateFilterPreset,
  DataTable,
  ExportCsvButton,
  Column,
} from "@/features/admin/shared";
import { formatISTDateTime } from "@/lib/admin/dateRange";

const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RTO",
  "RETURNED",
];

export function OrdersView() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [preset, setPreset] = useState<DateFilterPreset>("today");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentModeFilter, setPaymentModeFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [pincodeFilter, setPincodeFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("PACKED");
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/orders?preset=${preset}&status=${statusFilter}&paymentMode=${paymentModeFilter}&paymentStatus=${paymentStatusFilter}`;
      if (preset === "custom" && customStart && customEnd) {
        url += `&startDate=${customStart}&endDate=${customEnd}`;
      }
      if (pincodeFilter.trim()) {
        url += `&pincode=${encodeURIComponent(pincodeFilter.trim())}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [preset, customStart, customEnd, statusFilter, paymentModeFilter, paymentStatusFilter, pincodeFilter]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      } else {
        alert("Failed to update order status.");
      }
    } catch (e) {
      alert("Error updating order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleTest = async (orderId: string, nextIsTest: boolean) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isTest: nextIsTest }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, isTest: nextIsTest } : o))
        );
      }
    } catch (e) {
      alert("Error updating test order flag.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to change status to ${bulkStatus} for ${selectedIds.length} orders?`)) return;

    setIsBulkUpdating(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderIds: selectedIds, status: bulkStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (selectedIds.includes(o.id) ? { ...o, status: bulkStatus } : o))
        );
        setSelectedIds([]);
        alert(`Successfully updated ${selectedIds.length} orders to ${bulkStatus}`);
      } else {
        alert("Failed to perform bulk update.");
      }
    } catch (e) {
      alert("Network error updating bulk orders.");
    } finally {
      setIsBulkUpdating(false);
    }
  };

  // Quick Courier Simulator helper
  const handleCourierSimulate = async (awb: string, status: string) => {
    try {
      const res = await fetch("/api/webhooks/shipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ awb, status }),
      });
      if (res.ok) {
        alert(`Courier update simulated: ${status}`);
        fetchOrders();
      }
    } catch (e) {
      alert("Simulation failed.");
    }
  };

  // Columns definition
  const columns: Column<any>[] = [
    {
      key: "orderNumber",
      header: "Order #",
      sortable: true,
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/admin/orders/${row.id}`}
              className="font-bold text-[#0F2A1D] hover:text-[#C9A24B] underline decoration-[#C9A24B]/30"
            >
              #{row.orderNumber}
            </Link>
            {row.isTest && (
              <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-purple-800">
                Test
              </span>
            )}
          </div>
          <p className="text-[10px] text-gray-500">
            {row.items?.length || 0} item{row.items?.length > 1 ? "s" : ""}
          </p>
          <button
            type="button"
            disabled={updatingId === row.id}
            onClick={() => handleToggleTest(row.id, !row.isTest)}
            className="text-[10px] font-medium text-gray-500 hover:text-[#0F2A1D] underline"
          >
            {row.isTest ? "Unmark test order" : "Mark as test order"}
          </button>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-[#0F2A1D]">{row.user?.name || row.address?.fullName || "Guest"}</p>
          <p className="text-[10px] text-gray-500">{row.user?.phone || row.address?.phone || "-"}</p>
        </div>
      ),
    },
    {
      key: "address",
      header: "Pincode & City",
      render: (row) => (
        <div className="text-[11px] text-gray-600">
          <p className="font-medium text-[#0F2A1D]">{row.address?.postalCode || "-"}</p>
          <p className="text-[10px] text-gray-500">{row.address?.city}, {row.address?.state}</p>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total / Mode",
      sortable: true,
      render: (row) => (
        <div className="space-y-0.5">
          <p className="font-bold text-[#0F2A1D]">{formatPrice(row.total)}</p>
          <span
            className={cn(
              "inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold",
              row.paymentMode === "PREPAID"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            )}
          >
            {row.paymentMode}
          </span>
        </div>
      ),
    },
    {
      key: "paymentStatus",
      header: "Payment",
      render: (row) => {
        const pStatus = row.payment?.status || (row.paymentMode === "COD" ? "COD_PENDING" : "PENDING");
        return (
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
              pStatus === "COMPLETED"
                ? "bg-emerald-100 text-emerald-800"
                : pStatus === "FAILED" || pStatus === "REFUNDED"
                ? "bg-rose-100 text-rose-800"
                : "bg-amber-100 text-amber-800"
            )}
          >
            {pStatus}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Order Status",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <select
            value={row.status}
            disabled={updatingId === row.id}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            className="rounded border border-[#E8E2D9] bg-white px-2 py-1 text-xs font-semibold text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
          >
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          {updatingId === row.id && (
            <div className="h-3 w-3 animate-spin rounded-full border border-[#C9A24B] border-t-transparent" />
          )}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Created (IST)",
      sortable: true,
      render: (row) => (
        <span className="text-[11px] text-gray-500 whitespace-nowrap">
          {formatISTDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <Link
          href={`/admin/orders/${row.id}`}
          className="inline-flex items-center gap-1 rounded-md border border-[#E8E2D9] px-2.5 py-1 text-xs font-medium text-[#0F2A1D] hover:bg-[#FAF7F2] hover:border-[#C9A24B]"
        >
          View <ExternalLink className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  // CSV formatting helper
  const getCsvData = () => {
    return orders.map((o) => ({
      OrderNumber: o.orderNumber,
      CustomerName: o.user?.name || o.address?.fullName || "",
      CustomerPhone: o.user?.phone || o.address?.phone || "",
      CustomerEmail: o.user?.email || "",
      PostalCode: o.address?.postalCode || "",
      City: o.address?.city || "",
      State: o.address?.state || "",
      TotalAmount: o.total,
      PaymentMode: o.paymentMode,
      PaymentStatus: o.payment?.status || (o.paymentMode === "COD" ? "COD_PENDING" : "PENDING"),
      OrderStatus: o.status,
      AWB: o.awb || "",
      Courier: o.courier || "",
      CreatedAtIST: formatISTDateTime(o.createdAt),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Order Management
          </h1>
          <p className="text-xs text-gray-500">
            Real-time fulfillment pipeline, live tracking & manual status dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportCsvButton
            filename={`ozelis-orders-${new Date().toISOString().split("T")[0]}`}
            data={getCsvData()}
          />
        </div>
      </div>

      {/* Filter Ribbon */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Filter */}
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

          {/* Status Select */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </select>

          {/* Payment Mode */}
          <select
            value={paymentModeFilter}
            onChange={(e) => setPaymentModeFilter(e.target.value)}
            className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
          >
            <option value="ALL">All Payment Modes</option>
            <option value="PREPAID">Prepaid</option>
            <option value="COD">Cash on Delivery (COD)</option>
          </select>

          {/* Payment Status */}
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="COD_PENDING">COD Pending</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          {/* Pincode Filter */}
          <input
            type="text"
            value={pincodeFilter}
            onChange={(e) => setPincodeFilter(e.target.value)}
            placeholder="Filter Pincode..."
            className="w-32 rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:outline-none"
          />

          {(statusFilter !== "ALL" ||
            paymentModeFilter !== "ALL" ||
            paymentStatusFilter !== "ALL" ||
            pincodeFilter) && (
            <button
              onClick={() => {
                setStatusFilter("ALL");
                setPaymentModeFilter("ALL");
                setPaymentStatusFilter("ALL");
                setPincodeFilter("");
              }}
              className="text-xs text-rose-600 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Bulk Action Controls */}
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-[#FAF7F2] p-2.5 border border-[#C9A24B]/30 animate-in fade-in">
            <span className="text-xs font-semibold text-[#0F2A1D]">
              {selectedIds.length} order{selectedIds.length > 1 ? "s" : ""} selected:
            </span>

            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="rounded-md border border-[#E8E2D9] bg-white px-2.5 py-1 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  Mark as {st.replace(/_/g, " ")}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={isBulkUpdating}
              onClick={handleBulkStatusUpdate}
              className="rounded-md bg-[#0F2A1D] px-3 py-1 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 disabled:opacity-50"
            >
              {isBulkUpdating ? "Updating..." : "Apply Status"}
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-gray-500 hover:text-gray-800"
            >
              Clear Selection
            </button>
          </div>
        )}
      </div>

      {/* Orders DataTable */}
      <DataTable
        columns={columns}
        data={orders}
        isLoading={loading}
        selectedIds={selectedIds}
        onSelectIds={setSelectedIds}
        getRowId={(row) => row.id}
        searchPlaceholder="Search order #, customer, phone, email, AWB..."
        emptyMessage="No orders found matching the filter criteria."
      />
    </div>
  );
}

