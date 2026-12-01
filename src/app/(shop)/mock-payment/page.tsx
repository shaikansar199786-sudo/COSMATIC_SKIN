"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, ShieldCheck, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

function MockPaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();

  const orderId = searchParams.get("orderId") || "";
  const orderNumber = searchParams.get("orderNumber") || "OZ-000000";
  const gatewayOrderId = searchParams.get("gatewayOrderId") || `order_mock_${Date.now()}`;
  const amount = searchParams.get("amount") || "0";

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handlePaySuccess = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          razorpay_order_id: gatewayOrderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: "mock_valid_signature",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to verify mock payment");
      }

      // Successful payment -> Clear cart & Redirect to Order Confirmation
      clearCart();
      router.push(`/checkout/success?orderNumber=${orderNumber}`);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };

  const handlePayFailed = () => {
    router.push("/checkout?error=Payment%20was%20cancelled%20or%20declined%20by%20user");
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#C9A24B]/30 shadow-2xl p-6 sm:p-8 relative overflow-hidden">
        {/* Luxury Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0F2A1D] via-[#C9A24B] to-[#0F2A1D]" />

        {/* Brand Header */}
        <div className="text-center mb-6">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#C9A24B] bg-[#C9A24B]/10 px-3 py-1 rounded-full border border-[#C9A24B]/20">
            Sandbox Environment
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2A1D] mt-3 tracking-wide">
            OZELIS
          </h1>
          <p className="text-xs uppercase tracking-widest text-[#0F2A1D]/70 mt-1">
            Payment Gateway Simulator
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-[#FAF7F0] rounded-xl p-4 border border-[#ECE6DA] mb-6 space-y-2.5 text-xs text-[#0F2A1D]">
          <div className="flex justify-between items-center py-1 border-b border-[#ECE6DA]/60">
            <span className="text-[#0F2A1D]/60 uppercase tracking-wider font-medium">Order Number</span>
            <span className="font-bold tracking-wider font-mono">{orderNumber}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-[#ECE6DA]/60">
            <span className="text-[#0F2A1D]/60 uppercase tracking-wider font-medium">Gateway Order ID</span>
            <span className="font-mono text-[11px] text-[#0F2A1D]/80 truncate max-w-[180px]">{gatewayOrderId}</span>
          </div>
          <div className="flex justify-between items-center pt-1.5">
            <span className="text-[#0F2A1D]/70 uppercase tracking-wider font-semibold text-sm">Amount Due</span>
            <span className="font-serif text-lg font-bold text-[#0F2A1D]">Rs. {Number(amount).toLocaleString("en-IN")}</span>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Simulation Actions */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handlePaySuccess}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[#0F2A1D] hover:bg-[#163d2a] text-[#C9A24B] font-bold text-xs uppercase tracking-widest rounded-xl border border-[#C9A24B]/40 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#C9A24B]" />
                Processing Payment...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#C9A24B]" />
                Pay Success (Simulate Approval)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePayFailed}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white hover:bg-red-50 text-red-600 font-semibold text-xs uppercase tracking-wider rounded-xl border border-red-200 transition-colors disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            Pay Failed (Simulate Decline)
          </button>
        </div>

        {/* Trust Badges */}
        <div className="mt-6 pt-4 border-t border-[#ECE6DA] flex items-center justify-center gap-2 text-[11px] text-[#0F2A1D]/60">
          <ShieldCheck className="h-4 w-4 text-[#C9A24B]" />
          <span>256-Bit SSL Encrypted Mock Gateway</span>
        </div>
      </div>
    </div>
  );
}

export default function MockPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#C9A24B]" />
        </div>
      }
    >
      <MockPaymentContent />
    </Suspense>
  );
}

