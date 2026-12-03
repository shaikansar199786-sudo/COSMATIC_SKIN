"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  XCircle,
  CheckCircle,
  RotateCcw,
  Save,
  Truck,
  ExternalLink,
  ShieldCheck,
  Clock,
  User,
  MapPin,
  CreditCard,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { ConfirmDialog } from "@/features/admin/shared";
import { formatISTDateTime } from "@/lib/admin/dateRange";

interface OrderDetailViewProps {
  orderId: string;
}

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Editable shipping & notes state
  const [awb, setAwb] = useState("");
  const [courier, setCourier] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [savingShipping, setSavingShipping] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  // Modals state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [codPaidModalOpen, setCodPaidModalOpen] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const handleRefundAction = async (
    refundId: string,
    action: "RETRY_REFUND" | "CONVERT_TO_WALLET"
  ) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refundId, action }),
      });
      const json = await res.json();
      if (res.ok) {
        alert(json.message || "Refund updated.");
        fetchOrderDetail();
      } else {
        alert(json.error || "Refund action failed.");
      }
    } catch {
      alert("Network error processing refund action.");
    } finally {
      setActionLoading(false);
    }
  };

  const fetchOrderDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`);
      if (res.ok) {
        const json = await res.json();
        setOrder(json.order);
        setAwb(json.order.awb || "");
        setCourier(json.order.courier || "");
        setTrackingUrl(json.order.trackingUrl || "");
        setAdminNotes(json.order.adminNotes || "");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId]);

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingShipping(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ awb, courier, trackingUrl }),
      });
      if (res.ok) {
        alert("Shipping details updated successfully.");
        fetchOrderDetail();
      } else {
        alert("Failed to update shipping details.");
      }
    } catch (e) {
      alert("Error saving shipping details.");
    } finally {
      setSavingShipping(false);
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNotes }),
      });
      if (res.ok) {
        alert("Admin notes saved.");
      } else {
        alert("Failed to save admin notes.");
      }
    } catch (e) {
      alert("Error saving notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleAction = async (action: "CANCEL" | "MARK_COD_PAID" | "REFUND", reason?: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "Action executed successfully.");
        setCancelModalOpen(false);
        setCodPaidModalOpen(false);
        setRefundModalOpen(false);
        fetchOrderDetail();
      } else {
        alert(data.error || "Action failed.");
      }
    } catch (e) {
      alert("Network error.");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-8 text-center text-sm text-gray-500">
        <p>Order not found or has been removed.</p>
        <Link href="/admin/orders" className="mt-4 inline-block text-xs font-semibold text-[#C9A24B]">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8E2D9] bg-white text-gray-600 hover:bg-[#FAF7F2]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-xl font-bold text-[#0F2A1D]">
                Order #{order.orderNumber}
              </h1>
              <span className="rounded-md bg-[#0F2A1D] px-2.5 py-0.5 text-xs font-semibold text-[#FAF7F2]">
                {order.status}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Placed on {formatISTDateTime(order.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintInvoice}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2] shadow-sm"
          >
            <Printer className="h-3.5 w-3.5 text-[#C9A24B]" />
            Print Invoice
          </button>

          {order.paymentMode === "COD" && order.payment?.status !== "COMPLETED" && (
            <button
              type="button"
              onClick={() => setCodPaidModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 shadow-sm"
            >
              <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
              Mark COD Paid
            </button>
          )}

          {order.payment?.status === "COMPLETED" && (
            <button
              type="button"
              onClick={() => setRefundModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              Refund Order
            </button>
          )}

          {!order.awb && ["PLACED", "CONFIRMED", "PACKED"].includes(order.status) && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={async () => {
                setActionLoading(true);
                try {
                  const res = await fetch("/api/admin/shiprocket", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "CREATE_SHIPMENT", orderId: order.id }),
                  });
                  const json = await res.json();
                  if (res.ok && json.success) {
                    alert(
                      json.shipment?.awb
                        ? `Shipped via ${json.shipment.courier} (AWB: ${json.shipment.awb})`
                        : `Shiprocket order created (ID: ${json.shipment?.shipmentId})`
                    );
                    await fetchOrderDetail();
                  } else {
                    alert(json.error || "Shiprocket shipment failed.");
                  }
                } finally {
                  setActionLoading(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-black shadow-sm min-h-[44px]"
            >
              <Truck className="h-3.5 w-3.5" />
              Ship with Shiprocket
            </button>
          )}

          {order.status !== "CANCELLED" && (
            <button
              type="button"
              onClick={() => setCancelModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 shadow-sm min-h-[44px]"
            >
              <XCircle className="h-3.5 w-3.5 text-rose-600" />
              Cancel (Restore Stock)
            </button>
          )}

          <button
            type="button"
            disabled={actionLoading}
            onClick={async () => {
              setActionLoading(true);
              try {
                const res = await fetch(`/api/admin/orders/${orderId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ isTest: !order.isTest }),
                });
                if (res.ok) {
                  await fetchOrderDetail();
                }
              } finally {
                setActionLoading(false);
              }
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold shadow-sm min-h-[44px]",
              order.isTest
                ? "border-purple-300 bg-purple-50 text-purple-800 hover:bg-purple-100"
                : "border-[#E8E2D9] bg-white text-[#0F2A1D] hover:bg-gray-50"
            )}
          >
            {order.isTest ? "Test Order (Excluded from Reports)" : "Mark as test order"}
          </button>
        </div>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Col: Items, Price Breakup, Order Timeline (2 cols) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Order Items Table */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#0F2A1D]">
              Purchased Items ({order.items?.length || 0})
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Product</th>
                    <th className="py-2.5 px-3 font-semibold">SKU / Size</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Price</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {order.items?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          {item.variant?.product?.images?.[0]?.url && (
                            <img
                              src={item.variant.product.images[0].url}
                              alt={item.variant.product.name}
                              className="h-10 w-10 rounded-md border border-[#E8E2D9] object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-[#0F2A1D]">
                              {item.variant?.product?.name || "Product"}
                            </p>
                            <span className="text-[10px] text-gray-500">
                              Unit MRP: {formatPrice(item.mrp)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-gray-600">
                        <p className="font-medium text-[#0F2A1D]">{item.variant?.sku}</p>
                        <p className="text-[10px] text-gray-500">{item.variant?.size}</p>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-[#0F2A1D]">
                        {formatPrice(item.price)}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-[#0F2A1D]">
                        x{item.quantity}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-[#0F2A1D]">
                        {formatPrice(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Price Breakup */}
            <div className="mt-6 border-t border-[#E8E2D9] pt-4">
              <div className="ml-auto max-w-xs space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount / Coupon</span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}
                {order.paymentMode === "PREPAID" && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Prepaid 10% Discount</span>
                    <span>Included in total</span>
                  </div>
                )}
                {order.paymentMode === "COD" && (
                  <div className="flex justify-between text-amber-700">
                    <span>Cash on Delivery Handling Fee</span>
                    <span>+₹40</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E8E2D9] pt-2 text-sm font-bold text-[#0F2A1D]">
                  <span>Total Amount</span>
                  <span className="text-base text-[#0F2A1D]">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-[#0F2A1D]">
              Order Journey & Audit Timeline
            </h2>

            <div className="space-y-4">
              {order.timeline?.length ? (
                order.timeline.map((entry: any, idx: number) => (
                  <div key={entry.id || idx} className="relative flex items-start gap-3">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#0F2A1D] text-xs font-bold text-[#C9A24B]">
                      <Clock className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0F2A1D]">
                          Status: {entry.status}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {formatISTDateTime(entry.at)}
                        </span>
                      </div>
                      <p className="mt-1 text-gray-700">{entry.note || "No note recorded."}</p>
                      <p className="mt-1 text-[10px] text-gray-400 font-semibold">
                        Logged by: {entry.by}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400">No timeline entries yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Customer, Shipping, Payment, Notes (1 col) */}
        <div className="space-y-6">
          {/* Customer Profile Card */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#C9A24B]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                  Customer Profile
                </h3>
              </div>
              {order.user?.id && (
                <Link
                  href={`/admin/customers/${order.user.id}`}
                  className="text-[11px] font-semibold text-[#C9A24B] hover:underline"
                >
                  View Profile →
                </Link>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-[#0F2A1D]">
                {order.user?.name || order.address?.fullName || "Guest Customer"}
              </p>
              <p className="text-gray-600">
                Phone: <span className="font-medium text-[#0F2A1D]">{order.user?.phone || order.address?.phone || "-"}</span>
              </p>
              <p className="text-gray-600">
                Email: <span className="font-medium text-[#0F2A1D]">{order.user?.email || "-"}</span>
              </p>
              {order.user?.skinType && (
                <p className="text-gray-600">
                  Skin Type: <span className="font-medium text-[#0F2A1D]">{order.user.skinType}</span>
                </p>
              )}
            </div>
          </div>

          {/* Delivery Address Card */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#C9A24B]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                Delivery Address
              </h3>
            </div>

            <div className="space-y-1.5 text-xs text-gray-700">
              <p className="font-semibold text-[#0F2A1D]">{order.address?.fullName}</p>
              <p>{order.address?.street}</p>
              <p>
                {order.address?.city}, {order.address?.state} -{" "}
                <span className="font-bold text-[#0F2A1D]">{order.address?.postalCode}</span>
              </p>
              <p className="text-[11px] text-gray-500">Contact: {order.address?.phone}</p>
            </div>
          </div>

          {/* Payment Info Card */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C9A24B]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                Payment Details
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-semibold text-[#0F2A1D]">{order.paymentMode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Gateway</span>
                <span className="font-semibold text-[#0F2A1D]">{order.payment?.gateway || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status</span>
                <span className="font-bold uppercase text-[#0F2A1D]">
                  {order.payment?.status || (order.paymentMode === "COD" ? "COD_PENDING" : "PENDING")}
                </span>
              </div>
              {order.payment?.razorpayPaymentId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Razorpay ID</span>
                  <span className="font-mono text-[10px] text-gray-700">
                    {order.payment.razorpayPaymentId}
                  </span>
                </div>
              )}
              {order.status === "CANCELLED" && (
                <div className="mt-2 pt-2 border-t border-gray-100 space-y-1 text-[11px] text-gray-600">
                  <p className="font-semibold text-rose-700">Cancelled</p>
                  {order.cancelledAt && (
                    <p>Date: {formatISTDateTime(order.cancelledAt)}</p>
                  )}
                  {order.cancelReason && <p>Reason: {order.cancelReason}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Refund Section */}
          {Array.isArray(order.refunds) && order.refunds.length > 0 && (
            <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                  Refund Details
                </h3>
                <span className="rounded-full bg-[#F7F5F3] px-2.5 py-0.5 text-[10px] font-bold text-[#0F2A1D]">
                  {order.refundStatus}
                </span>
              </div>

              {order.refunds.map((ref: any) => (
                <div
                  key={ref.id}
                  className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2]/60 p-3.5 space-y-2 text-xs"
                >
                  <div className="flex justify-between">
                    <span className="text-gray-500">Destination</span>
                    <span className="font-semibold text-[#0F2A1D]">
                      {ref.destination === "WALLET"
                        ? "Store Wallet"
                        : "Original Payment Method"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Amount</span>
                    <span className="font-bold text-[#0F2A1D] tabular-nums">
                      {formatPrice(ref.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <span
                      className={cn(
                        "font-bold",
                        ref.status === "PROCESSED"
                          ? "text-emerald-700"
                          : ref.status === "FAILED"
                          ? "text-rose-700"
                          : "text-amber-700"
                      )}
                    >
                      {ref.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Refund ID</span>
                    <span className="font-mono text-[10px] text-gray-700">
                      {ref.razorpayRefundId || ref.id}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Speed</span>
                    <span className="text-gray-700">
                      {ref.speedRequested || "normal"}
                      {ref.speedProcessed ? ` → ${ref.speedProcessed}` : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Created</span>
                    <span className="text-[11px] text-gray-600">
                      {formatISTDateTime(ref.createdAt)}
                    </span>
                  </div>
                  {ref.processedAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Processed</span>
                      <span className="text-[11px] text-gray-600">
                        {formatISTDateTime(ref.processedAt)}
                      </span>
                    </div>
                  )}

                  {ref.destination === "WALLET" && (
                    <p className="rounded bg-white p-2 text-[11px] text-[#0F2A1D] border border-[#E8E2D9]">
                      Refunded to wallet. The Razorpay payment still shows as captured, this is correct.
                    </p>
                  )}

                  {ref.failureReason && (
                    <p className="rounded bg-rose-50 p-2 text-[11px] text-rose-700 border border-rose-200">
                      {ref.failureReason}
                    </p>
                  )}

                  {ref.status === "FAILED" && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleRefundAction(ref.id, "RETRY_REFUND")}
                        className="min-h-[44px] flex-1 rounded-lg bg-[#0F2A1D] px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                      >
                        Retry refund
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          handleRefundAction(ref.id, "CONVERT_TO_WALLET")
                        }
                        className="min-h-[44px] flex-1 rounded-lg border border-[#C9A24B] bg-white px-3 py-2 text-[11px] font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2] disabled:opacity-50"
                      >
                        Convert to wallet credit
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmDialog
        isOpen={cancelModalOpen}
        title="Cancel Order & Restore Stock"
        description={`Are you sure you want to cancel Order #${order.orderNumber}? This will immediately restore the stock of all ordered items back into inventory.`}
        confirmLabel="Yes, Cancel Order"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={() => handleAction("CANCEL", "Cancelled by admin via Order Detail panel")}
        onClose={() => setCancelModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={codPaidModalOpen}
        title="Mark Cash on Delivery as Paid"
        description={`Confirm that the cash amount of ${formatPrice(order.total)} has been successfully received from the courier partner / customer?`}
        confirmLabel="Confirm Payment Received"
        variant="info"
        isLoading={actionLoading}
        onConfirm={() => handleAction("MARK_COD_PAID")}
        onClose={() => setCodPaidModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={refundModalOpen}
        title="Refund Order Payment"
        description={`Confirm that you wish to mark this payment of ${formatPrice(order.total)} as REFUNDED in the system records?`}
        confirmLabel="Confirm Refund"
        variant="warning"
        isLoading={actionLoading}
        onConfirm={() => handleAction("REFUND", "Admin initiated refund")}
        onClose={() => setRefundModalOpen(false)}
      />
    </div>
  );
}

