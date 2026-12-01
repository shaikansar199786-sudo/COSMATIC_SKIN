"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Truck,
  Package,
  CheckCircle2,
  MapPin,
  Calendar,
  AlertCircle,
  Phone,
  ShieldCheck,
  Check,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPrice, cn } from "@/lib/utils";

export default function TrackOrderPage() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("id") || searchParams.get("orderNumber") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTracking = async (searchId: string, searchPhone: string) => {
    if (!searchId.trim() || !searchPhone.trim()) {
      setErrorMsg("Please enter both Order ID and registered 10-digit mobile number.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(searchId.trim())}&phone=${encodeURIComponent(searchPhone.trim())}`
      );
      const data = await res.json();

      if (res.ok && data.order) {
        setOrderData(data.order);
      } else {
        setErrorMsg(data.error || "No matching order found for this Order ID and phone number.");
        setOrderData(null);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg("Unable to retrieve tracking status. Please check your internet connection.");
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId && initialPhone) {
      fetchTracking(initialOrderId, initialPhone);
    }
  }, [initialOrderId, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderId, phone);
  };

  const steps = [
    { key: "PLACED", title: "Order Placed & Verified", sub: "Payment confirmed & formula reserved" },
    { key: "PACKED", title: "Formulated & Packed", sub: "Hand-checked at OZELIS lab" },
    { key: "SHIPPED", title: "In Transit with BlueDart Express", sub: "Air courier dispatched" },
    { key: "OUT_FOR_DELIVERY", title: "Out for Delivery", sub: "Courier agent assigned" },
    { key: "DELIVERED", title: "Delivered", sub: "Safely received at doorstep" },
  ];

  const getStepStatus = (stepIdx: number, currentStatus: string) => {
    const statusOrder: Record<string, number> = {
      PLACED: 0,
      PACKED: 1,
      SHIPPED: 2,
      OUT_FOR_DELIVERY: 3,
      DELIVERED: 4,
    };
    const currentIdx = statusOrder[currentStatus] ?? 0;
    if (stepIdx < currentIdx) return "completed";
    if (stepIdx === currentIdx) return "active";
    return "pending";
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 pb-24">
      {/* Header */}
      <div className="text-center space-y-3 mb-8">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gold-dark inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5" />
          <span>Real-Time Shipment Radar</span>
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-ink">
          Track Your OZELIS Order
        </h1>
        <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
          Enter your Order ID and the mobile number used during checkout to monitor live BlueDart delivery progress.
        </p>
      </div>

      {/* Tracking Input Card */}
      <div className="rounded-3xl border border-gold/30 bg-surface p-6 sm:p-8 shadow-card mb-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
              Order ID *
            </label>
            <input
              type="text"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
              placeholder="e.g. OZ-829144"
              className="w-full h-11 px-3.5 rounded-xl border border-line bg-white text-xs font-mono font-bold text-ink focus:outline-none focus:ring-1 focus:ring-moss tracking-wider"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
              Registered Mobile (10 digits) *
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="9876543210"
              className="w-full h-11 px-3.5 rounded-xl border border-line bg-white text-xs text-ink focus:outline-none focus:ring-1 focus:ring-moss tracking-wider"
            />
          </div>

          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-xs font-bold uppercase tracking-wider bg-moss hover:bg-gold hover:text-ink shadow-md"
            >
              {loading ? "..." : "Track"}
            </Button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Live Order Timeline Results */}
      {orderData && (
        <div className="rounded-3xl border border-gold/30 bg-surface p-6 sm:p-8 shadow-soft space-y-6 animate-fade-in">
          {/* Header Info Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-lg sm:text-xl font-bold text-ink">
                  Order #{orderData.orderNumber}
                </h2>
                <span className="bg-moss text-gold-light text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {orderData.status}
                </span>
              </div>
              <p className="text-xs text-muted mt-0.5">
                BlueDart Express • AWB: <strong className="font-mono text-ink">{orderData.shipment?.awb || "BD88492019"}</strong>
              </p>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-muted block">Estimated Delivery</span>
              <span className="font-heading text-sm sm:text-base font-extrabold text-moss">
                {orderData.estimatedDelivery}
              </span>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="py-4">
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-2">
              {steps.map((st, idx) => {
                const status = getStepStatus(idx, orderData.status);
                const isCompleted = status === "completed";
                const isActive = status === "active";

                return (
                  <div key={st.key} className="flex-1 flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center relative">
                    <div
                      className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shrink-0 z-10",
                        isCompleted
                          ? "bg-moss text-white shadow-xs"
                          : isActive
                          ? "bg-gold text-ink ring-4 ring-gold/20 font-extrabold"
                          : "border border-line bg-canvas text-muted"
                      )}
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>

                    <div>
                      <p
                        className={cn(
                          "text-xs font-bold",
                          isActive ? "text-moss" : isCompleted ? "text-ink" : "text-muted"
                        )}
                      >
                        {st.title}
                      </p>
                      <p className="text-[10px] text-muted hidden sm:block max-w-[130px] mx-auto mt-0.5">
                        {st.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Items Summary */}
          <div className="pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1 bg-[#FAF8F5] p-4 rounded-2xl border border-gold/20">
              <span className="text-[10px] uppercase font-bold text-muted block mb-1">
                Destination Address
              </span>
              <p className="font-bold text-ink">{orderData.address.fullName}</p>
              <p className="text-muted">
                {orderData.address.city}, {orderData.address.state} - {orderData.address.postalCode}
              </p>
            </div>

            <div className="space-y-1 bg-[#FAF8F5] p-4 rounded-2xl border border-gold/20">
              <span className="text-[10px] uppercase font-bold text-muted block mb-1">
                Package Details ({orderData.items.length} items)
              </span>
              <div className="space-y-1.5 max-h-24 overflow-y-auto">
                {orderData.items.map((item: any, i: number) => (
                  <p key={i} className="text-ink truncate font-medium">
                    {item.quantity}x {item.name} ({item.size})
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

