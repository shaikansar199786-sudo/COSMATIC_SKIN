"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Truck, Package, CheckCircle2, RotateCcw, XCircle, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface OrderTrackingPageProps {
  params: { id: string };
}

export default function OrderTrackingPage({ params }: OrderTrackingPageProps) {
  const { success } = useToast();
  const [isCancelled, setIsCancelled] = useState(false);
  const [isReturned, setIsReturned] = useState(false);

  const trackingSteps = [
    { title: "Order Confirmed", date: "20 Nov, 02:30 PM", completed: true },
    { title: "Packed at Central Warehouse", date: "20 Nov, 05:45 PM", completed: true },
    { title: "Handed over to Bluedart", date: "21 Nov, 09:15 AM", completed: true },
    { title: "Out for Delivery", date: "Expected Today", active: true },
    { title: "Delivered", date: "Pending" },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 lg:px-8 pb-20 md:pb-12 space-y-6">
      {/* Top back navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Orders</span>
        </Link>
        <Badge variant={isCancelled ? "sale" : isReturned ? "outline" : "brand"}>
          {isCancelled ? "CANCELLED" : isReturned ? "RETURN INITIATED" : "IN TRANSIT"}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Order #{params.id}
          </h1>
          <p className="text-xs text-muted mt-0.5">Shiprocket AWB: SR-9948291 • Courier: Bluedart</p>
        </div>
      </div>

      {/* Live Tracking Timeline */}
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
        <h2 className="font-heading text-base font-bold text-ink mb-6 flex items-center gap-2">
          <Truck className="h-5 w-5 text-brand" />
          <span>Live Tracking Timeline</span>
        </h2>

        <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-line">
          {trackingSteps.map((step, idx) => (
            <div key={idx} className="relative flex items-start gap-4">
              <div
                className={`absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full text-white text-[10px] ${
                  step.completed
                    ? "bg-success"
                    : step.active
                    ? "bg-brand ring-4 ring-brand/20 animate-pulse"
                    : "bg-line text-muted"
                }`}
              >
                {step.completed ? "✓" : "•"}
              </div>
              <div className="flex-1">
                <p className={`text-xs font-bold ${step.active ? "text-brand" : "text-ink"}`}>
                  {step.title}
                </p>
                <p className="text-[11px] text-muted mt-0.5">{step.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delivery Address Details */}
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-muted">
          <MapPin className="h-4 w-4 text-brand" />
          <span>Delivery Destination</span>
        </div>
        <p className="text-xs font-semibold text-ink">Rahul Sharma • +91 98765 43210</p>
        <p className="text-xs text-muted mt-0.5">
          Flat 402, Green Valley Heights, Linking Road, Mumbai, Maharashtra - 400050
        </p>
      </div>

      {/* Order Actions: Cancel / Return */}
      <div className="flex flex-wrap gap-3">
        {!isCancelled && !isReturned && (
          <Button
            variant="outline"
            className="text-sale border-sale/30 hover:bg-sale/10"
            onClick={() => {
              setIsCancelled(true);
              success("Order cancellation confirmed");
            }}
          >
            <XCircle className="h-4 w-4 mr-2" />
            Cancel Order
          </Button>
        )}
        {!isReturned && !isCancelled && (
          <Button
            variant="outline"
            onClick={() => {
              setIsReturned(true);
              success("Return request booked with Shiprocket");
            }}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Request Return / Exchange
          </Button>
        )}
      </div>
    </div>
  );
}
