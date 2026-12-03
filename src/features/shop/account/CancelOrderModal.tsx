"use client";

import React, { useEffect, useState } from "react";
import { X, Wallet, CreditCard, AlertCircle, ChevronLeft, CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const CANCEL_REASONS = [
  "Ordered by mistake",
  "Found a better price elsewhere",
  "Delivery time is too long",
  "Changed my mind",
  "Need to change shipping address",
  "Other",
];

export interface CancelOrderTarget {
  id: string;
  orderNumber: string;
  paymentMode: string;
  total: number;
  payments?: Array<{
    method?: string | null;
    gateway?: string | null;
    status?: string | null;
    amount?: number | null;
  }>;
}

interface CancelOrderModalProps {
  order: CancelOrderTarget | null;
  onClose: () => void;
  onCancelled: (result: { message?: string; refund?: unknown }) => void;
}

export function CancelOrderModal({
  order,
  onClose,
  onCancelled,
}: CancelOrderModalProps) {
  const { success, error: toastError } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reasonChoice, setReasonChoice] = useState(CANCEL_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [destination, setDestination] = useState<"WALLET" | "ORIGINAL" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (order) {
      setStep(1);
      setReasonChoice(CANCEL_REASONS[0]);
      setCustomReason("");
      setDestination(null);
      setSubmitting(false);
    }
  }, [order?.id, order]);

  if (!order) return null;

  const isCod = order.paymentMode === "COD";

  const onlinePaidAmount =
    (order.payments || [])
      .filter(
        (p) =>
          p.method !== "WALLET" &&
          p.gateway !== "WALLET" &&
          p.gateway !== "COD" &&
          p.status === "COMPLETED"
      )
      .reduce((sum, p) => sum + Number(p.amount || 0), 0) || order.total;

  const walletPaidAmount = (order.payments || [])
    .filter((p) => (p.method === "WALLET" || p.gateway === "WALLET") && p.status === "COMPLETED")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalRefundAmount =
    walletPaidAmount > 0 ? onlinePaidAmount + walletPaidAmount : order.total;

  const finalReason =
    reasonChoice === "Other"
      ? customReason.trim() || "Customer requested cancellation"
      : reasonChoice;

  const handleSubmit = async () => {
    if (submitting) return;
    if (!isCod && !destination) {
      toastError("Please choose where you want your refund.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: finalReason,
          ...(isCod ? {} : { destination }),
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        success(data.message || `Order #${order.orderNumber} cancelled.`);
        onCancelled({ message: data.message, refund: data.refund });
      } else {
        toastError(data.error || "Failed to cancel order.");
      }
    } catch {
      toastError("Error cancelling order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-xl space-y-4 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {isCod ? "Confirm Cancellation" : `Step ${step} of 3`}
            </p>
            <h3
              id="cancel-modal-title"
              className="text-base font-semibold text-[#111111] mt-0.5"
            >
              Cancel Order #{order.orderNumber}
            </h3>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close cancel modal"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F7F5F3] hover:text-[#111111] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* COD Flow: Single step with reason */}
        {isCod ? (
          <div className="space-y-4">
            <p className="text-sm text-[#4B5563]">
              Are you sure you want to cancel this Cash on Delivery order? No
              payment was collected yet.
            </p>

            <div className="space-y-2">
              <label
                htmlFor="cod-cancel-reason"
                className="block text-xs font-medium text-[#111111]"
              >
                Reason for cancellation
              </label>
              <select
                id="cod-cancel-reason"
                value={reasonChoice}
                onChange={(e) => setReasonChoice(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                {CANCEL_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              {reasonChoice === "Other" && (
                <textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Tell us why you are cancelling..."
                  rows={2}
                  className="w-full rounded-lg border border-[#D1D5DB] bg-white p-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-[#111111] hover:bg-[#F7F5F3] transition-colors"
              >
                Keep Order
              </button>
              <Button
                type="button"
                isLoading={submitting}
                onClick={handleSubmit}
                className="min-h-[44px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium"
              >
                Yes, Cancel Order
              </Button>
            </div>
          </div>
        ) : (
          /* Prepaid 3-Step Flow */
          <>
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-[#4B5563]">
                  Please tell us why you want to cancel. Next, you can choose
                  how you want your{" "}
                  <span className="font-semibold text-[#111111]">
                    {formatPrice(totalRefundAmount)}
                  </span>{" "}
                  refund.
                </p>

                <div className="space-y-2">
                  {CANCEL_REASONS.map((r) => (
                    <label
                      key={r}
                      className={`flex items-center gap-3 min-h-[44px] rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors ${
                        reasonChoice === r
                          ? "border-[#111111] bg-[#F7F5F3]"
                          : "border-[#E5E7EB] bg-white hover:bg-[#F7F5F3]/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancel-reason"
                        value={r}
                        checked={reasonChoice === r}
                        onChange={() => setReasonChoice(r)}
                        className="h-4 w-4 accent-[#111111]"
                      />
                      <span className="text-sm text-[#111111]">{r}</span>
                    </label>
                  ))}

                  {reasonChoice === "Other" && (
                    <textarea
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="Tell us why you are cancelling..."
                      rows={2}
                      className="w-full rounded-xl border border-[#D1D5DB] bg-white p-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-4 rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-[#111111] hover:bg-[#F7F5F3] transition-colors"
                  >
                    Keep Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[44px] px-5 rounded-lg bg-[#111111] hover:bg-black text-sm font-medium text-white transition-colors"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-[#4B5563]">
                  Where should we send your refund of{" "}
                  <span className="font-semibold text-[#111111]">
                    {formatPrice(totalRefundAmount)}
                  </span>
                  ?
                </p>

                <div className="space-y-3">
                  {/* Option 1: Store Wallet */}
                  <button
                    type="button"
                    onClick={() => setDestination("WALLET")}
                    className={`w-full text-left min-h-[44px] rounded-xl border p-4 transition-colors ${
                      destination === "WALLET"
                        ? "border-[#111111] bg-[#F7F5F3]"
                        : "border-[#E5E7EB] bg-white hover:bg-[#F7F5F3]/60"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E5E7EB]">
                        <Wallet className="h-4 w-4 text-[#111111]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111111]">
                            Store wallet
                          </span>
                          <span className="text-sm font-semibold text-[#111111] tabular-nums">
                            {formatPrice(totalRefundAmount)}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5563] mt-1">
                          Instant, use on your next order
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Option 2: Original Payment Method */}
                  <button
                    type="button"
                    onClick={() => setDestination("ORIGINAL")}
                    className={`w-full text-left min-h-[44px] rounded-xl border p-4 transition-colors ${
                      destination === "ORIGINAL"
                        ? "border-[#111111] bg-[#F7F5F3]"
                        : "border-[#E5E7EB] bg-white hover:bg-[#F7F5F3]/60"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E5E7EB]">
                        <CreditCard className="h-4 w-4 text-[#111111]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111111]">
                            Original payment method
                          </span>
                          <span className="text-sm font-semibold text-[#111111] tabular-nums">
                            {formatPrice(onlinePaidAmount)}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5563] mt-1">
                          Back to the UPI, card or bank you paid with, in 5 to 7
                          business days
                        </p>
                        {walletPaidAmount > 0 && (
                          <p className="text-[11px] text-[#6B7280] mt-1">
                            Wallet portion ({formatPrice(walletPaidAmount)}) is
                            returned to your store wallet.
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[44px] px-4 rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-[#111111] hover:bg-[#F7F5F3] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!destination}
                    onClick={() => setStep(3)}
                    className="min-h-[44px] px-5 rounded-lg bg-[#111111] hover:bg-black disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium text-white transition-colors"
                  >
                    Review & Confirm
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F5F3] p-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280]">Refund destination</span>
                    <span className="font-semibold text-[#111111]">
                      {destination === "WALLET"
                        ? "Store wallet (Instant)"
                        : "Original payment method"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280]">Refund amount</span>
                    <span className="font-semibold text-[#111111] tabular-nums">
                      {formatPrice(
                        destination === "WALLET"
                          ? totalRefundAmount
                          : onlinePaidAmount
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280]">Reason</span>
                    <span className="font-medium text-[#111111] text-right truncate max-w-[200px]">
                      {finalReason}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                  <div className="space-y-1">
                    <p className="font-medium">
                      This refund choice cannot be changed once confirmed.
                    </p>
                    {destination === "WALLET" ? (
                      <p className="text-amber-800">
                        Store wallet credit can be used on future OZELIS orders
                        and cannot be withdrawn to a bank account or card later.
                      </p>
                    ) : (
                      <p className="text-amber-800">
                        Refunds to your original UPI, card, or bank account
                        typically take 5 to 7 business days to appear.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(2)}
                    className="min-h-[44px] px-4 rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-[#111111] hover:bg-[#F7F5F3] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <Button
                    type="button"
                    isLoading={submitting}
                    onClick={handleSubmit}
                    className="min-h-[44px] px-5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Cancellation
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
