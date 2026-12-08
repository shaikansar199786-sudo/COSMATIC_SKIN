"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ChevronRight,
  Lock,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { usePublicSettings } from "@/context/PublicSettingsContext";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { calculateOrderPricing } from "@/lib/pricing";
import { CheckoutStepper } from "./components/CheckoutStepper";
import { AddressStep } from "./components/AddressStep";
import { PaymentStep } from "./components/PaymentStep";
import { OrderSummary } from "./components/OrderSummary";
import { MobileSummaryBar } from "./components/MobileSummaryBar";
import type {
  AddressFormState,
  OnlineProvider,
  PaymentMode,
  PincodeInfo,
} from "./components/types";

const DRAFT_STORAGE_KEY = "ozelis_checkout_draft";

const INITIAL_FORM: AddressFormState = {
  fullName: "",
  phone: "",
  houseNo: "",
  street: "",
  landmark: "",
  postalCode: "",
  city: "",
  state: "",
  addressType: "Home",
  saveAsDefault: false,
};

export function CheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentErrorParam = searchParams.get("error");

  const { user, isLoading: isAuthLoading, openLoginModal, refreshUser, ensureFullProfile } = useAuth();

  useEffect(() => {
    if (user && user.addresses === undefined) {
      ensureFullProfile();
    }
  }, [user, ensureFullProfile]);
  const {
    items,
    itemCount,
    subtotal,
    bundleDiscount,
    coupon,
    applyCoupon,
    removeCoupon,
    removeItem,
    clearCart,
  } = useCart();
  const { success, error: toastError } = useToast();

  // Form & Step State
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">("new");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("PREPAID");
  const [onlineProvider, setOnlineProvider] = useState<OnlineProvider>("UPI");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeInfo, setPincodeInfo] = useState<PincodeInfo | null>(null);
  const [formData, setFormData] = useState<AddressFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { pricingSettings } = usePublicSettings();
  const [dismissedErrorBanner, setDismissedErrorBanner] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [useWallet, setUseWallet] = useState(false);

  useEffect(() => {
    if (!user) {
      setWalletBalance(0);
      setUseWallet(false);
      return;
    }
    fetch("/api/account/wallet", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.walletBalance === "number") {
          setWalletBalance(data.walletBalance);
        }
      })
      .catch(() => {});
  }, [user]);

  // Accordion state for steps
  const [expandedSteps, setExpandedSteps] = useState({
    contact: false,
    address: true,
    shipping: true,
    payment: true,
  });

  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Restore draft from sessionStorage (preserves entered data after payment failure)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.formData) setFormData((prev) => ({ ...prev, ...parsed.formData }));
        if (parsed.selectedAddressId) setSelectedAddressId(parsed.selectedAddressId);
        if (parsed.paymentMode) setPaymentMode(parsed.paymentMode);
        if (parsed.onlineProvider) setOnlineProvider(parsed.onlineProvider);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist draft to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ formData, selectedAddressId, paymentMode, onlineProvider })
      );
    } catch {
      // Ignore storage errors
    }
  }, [formData, selectedAddressId, paymentMode, onlineProvider]);

  // Populate user info when auth is loaded
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        phone: prev.phone || (user.phone ? user.phone.replace("+91", "") : ""),
      }));

      if (!user.addresses || user.addresses.length === 0) {
        setSelectedAddressId("new");
      }
    }
  }, [user]);

  // Handle PIN code lookup (400ms debounced, 6 digits only)
  const pincodeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handlePincodeChange = useCallback((val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 6);
    setFormData((prev) => ({ ...prev, postalCode: clean }));

    if (pincodeTimerRef.current) {
      clearTimeout(pincodeTimerRef.current);
      pincodeTimerRef.current = null;
    }

    if (clean.length === 6) {
      pincodeTimerRef.current = setTimeout(async () => {
        setPincodeLoading(true);
        try {
          const res = await fetch(`/api/pincode?code=${clean}`);
          const data = await res.json();
          if (res.ok) {
            setFormData((prev) => ({
              ...prev,
              city: data.city || prev.city,
              state: data.state || prev.state,
            }));
            setPincodeInfo({
              city: data.city,
              state: data.state,
              days: data.estimatedDays,
              deliveryDate: data.deliveryDate,
            });
            setErrors((prev) => {
              const next = { ...prev };
              delete next.postalCode;
              delete next.city;
              delete next.state;
              return next;
            });
          } else {
            setErrors((prev) => ({ ...prev, postalCode: data.error || "Invalid PIN code" }));
            setPincodeInfo(null);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setPincodeLoading(false);
        }
      }, 400);
    } else {
      setPincodeInfo(null);
    }
  }, []);

  // Centralized Pricing Calculations (reads settings from DB; bundle + coupon + prepaid stack per policy)
  const pricing = calculateOrderPricing({
    subtotal,
    offerDiscount: bundleDiscount,
    couponDiscount: coupon ? coupon.discountAmount : 0,
    paymentMode,
    settings: pricingSettings,
  });
  const couponDiscount = pricing.couponDiscount;
  const prepaidDiscount = pricing.prepaidDiscount;
  const onlineSavingsAmount = pricing.onlineSavingsAmount;
  const shippingFee = pricing.deliveryFee;
  const codFee = pricing.codFee;
  const finalTotal = pricing.total;
  const walletApplied =
    paymentMode === "PREPAID" && useWallet && walletBalance > 0
      ? Math.min(finalTotal, Math.round(walletBalance * 100) / 100)
      : 0;
  const payableTotal = Math.max(
    0,
    Math.round((finalTotal - walletApplied) * 100) / 100
  );

  const hasOutOfStock = items.some((i) => i.stock !== undefined && i.stock <= 0);

  // Coupon wrapper with toast
  const handleApplyCoupon = async (code: string) => {
    const ok = await applyCoupon(code);
    if (ok) {
      success("Coupon applied successfully!");
    }
    return ok;
  };

  // Clear individual field error
  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // Validation with scroll & focus to first invalid field
  const validateForm = (forceValidateFields = false) => {
    const errs: Record<string, string> = {};

    if (forceValidateFields || selectedAddressId === "new" || !user?.addresses?.length) {
      if (!formData.fullName.trim()) errs.fullName = "Please enter your full name.";
      if (!/^\d{10}$/.test(formData.phone.trim().replace(/\D/g, ""))) {
        errs.phone = "Please enter a valid 10-digit mobile number.";
      }
      if (!formData.houseNo.trim()) errs.houseNo = "Flat / House no. is required.";
      if (!formData.street.trim()) errs.street = "Street / Area is required.";
      if (!/^\d{6}$/.test(formData.postalCode.trim())) {
        errs.postalCode = "Please enter a valid 6-digit PIN code.";
      }
      if (!formData.city.trim()) errs.city = "City is required.";
      if (!formData.state.trim()) errs.state = "State is required.";
    }

    setErrors(errs);
    const errorKeys = Object.keys(errs);

    if (errorKeys.length > 0) {
      setExpandedSteps((prev) => ({ ...prev, address: true }));
      const firstKey = errorKeys[0];
      setTimeout(() => {
        const el = fieldRefs.current[firstKey];
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus();
        }
      }, 60);
      return false;
    }

    return true;
  };

  // Optional save address inline
  const handleSaveAddress = async (editingId?: string | null) => {
    if (!validateForm(true)) return false;
    setIsSavingAddress(true);
    try {
      const streetStr = `${formData.houseNo.trim()}, ${formData.street.trim()}${
        formData.landmark ? `, Near ${formData.landmark.trim()}` : ""
      }`;
      const res = await fetch("/api/addresses", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          street: streetStr,
          city: formData.city.trim(),
          state: formData.state.trim(),
          postalCode: formData.postalCode.trim(),
          isDefault: formData.saveAsDefault,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError(data.error || "Could not save address.");
        return false;
      }
      await refreshUser();
      if (data.address?.id) {
        setSelectedAddressId(data.address.id);
      }
      success("Address saved");
      return true;
    } catch {
      toastError("Failed to save address.");
      return false;
    } finally {
      setIsSavingAddress(false);
    }
  };

  // Place Order submission (exact same API & payment flow)
  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    if (!user) {
      openLoginModal("/checkout");
      return;
    }

    if (items.length === 0) {
      toastError("Your bag is empty. Please add items to checkout.");
      return;
    }

    if (hasOutOfStock) {
      toastError("Please remove out-of-stock items before placing your order.");
      return;
    }

    if (!validateForm()) {
      toastError("Please complete the required delivery address fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      let finalAddress;

      if (selectedAddressId !== "new" && user.addresses) {
        const found = user.addresses.find((a) => a.id === selectedAddressId);
        if (found) {
          finalAddress = {
            id: found.id,
            fullName: found.fullName,
            phone: found.phone,
            street: found.street,
            city: found.city,
            state: found.state,
            postalCode: found.postalCode,
          };
        }
      }

      if (!finalAddress) {
        finalAddress = {
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          street: `${formData.houseNo.trim()}, ${formData.street.trim()}${
            formData.landmark ? `, Near ${formData.landmark.trim()}` : ""
          }`,
          city: formData.city.trim(),
          state: formData.state.trim(),
          postalCode: formData.postalCode.trim(),
        };
      }

      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            id: i.id,
            productId: i.productId,
            name: i.name,
            slug: i.slug,
            price: i.price,
            mrp: i.mrp,
            quantity: i.quantity,
            size: i.size,
          })),
          address: finalAddress,
          paymentMode,
          couponCode: coupon?.code,
          useWallet: paymentMode === "PREPAID" ? useWallet : false,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toastError(data.error || "Failed to initiate payment. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // 100% Wallet Flow (no Razorpay needed)
      if (data.paidByWallet) {
        try {
          sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {}
        clearCart();
        success(`Order placed using OZELIS Wallet! Order #${data.orderNumber}`);
        router.push(`/checkout/success?orderNumber=${data.orderNumber}`);
        return;
      }

      // COD Flow
      if (data.isCod) {
        try {
          sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {}
        clearCart();
        success(`Order placed successfully! Order #${data.orderNumber}`);
        router.push(`/checkout/success?orderNumber=${data.orderNumber}`);
        return;
      }

      // PREPAID MOCK Mode
      if (data.isMock && data.mockPaymentUrl) {
        clearCart();
        router.push(data.mockPaymentUrl);
        return;
      }

      // PREPAID REAL Razorpay Mode
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        const options = {
          key: data.keyId,
          amount: Math.round(data.amount * 100),
          currency: data.currency || "INR",
          name: "OZELIS",
          description: "Botanical Luxury Rituals",
          order_id: data.gatewayOrderId,
          handler: async function (response: any) {
            try {
              const vRes = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: data.orderId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              const vData = await vRes.json();
              if (vRes.ok) {
                try {
                  sessionStorage.removeItem(DRAFT_STORAGE_KEY);
                } catch {}
                clearCart();
                router.push(`/checkout/success?orderNumber=${vData.orderNumber}`);
              } else {
                toastError(vData.error || "Payment verification failed. Please try again.");
                setIsSubmitting(false);
              }
            } catch {
              toastError("Payment verification error. Please try again.");
              setIsSubmitting(false);
            }
          },
          prefill: {
            name: finalAddress.fullName,
            contact: finalAddress.phone,
            email: user?.email || "",
          },
          modal: {
            ondismiss: () => {
              setIsSubmitting(false);
            },
          },
          theme: { color: "#0F2A1D" },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        clearCart();
        router.push(
          `/mock-payment?orderId=${data.orderId}&orderNumber=${data.orderNumber}&gatewayOrderId=${data.gatewayOrderId}&amount=${data.amount}`
        );
      }
    } catch (err) {
      console.error("Place order failed:", err);
      toastError("A network error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  // 1. Auth Loading Gate
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 flex flex-col items-center justify-center text-center">
          <div className="h-10 w-10 border-2 border-[#C9A24B] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#667266]">
            Securing your checkout...
          </p>
        </div>
      </div>
    );
  }

  // 2. Not Logged In Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
          <div className="rounded-[12px] border border-[#E8E8E8] bg-white p-7 sm:p-9 shadow-card text-center space-y-5">
            <div className="mx-auto h-14 w-14 rounded-full bg-[#FFF8E7] border border-[#C9A24B]/40 flex items-center justify-center">
              <Lock className="h-6 w-6 text-[#C9A24B]" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#997125]">
                Verified Express Checkout
              </span>
              <h1 className="![font-family:var(--font-cormorant),Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0F2A1D]">
                Sign in to continue
              </h1>
              <p className="text-xs sm:text-sm text-[#667266] leading-relaxed">
                Verify your mobile number via OTP to access saved addresses, live tracking, and your ritual rewards.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => openLoginModal("/checkout")}
              className="w-full min-h-[48px] rounded-[12px] bg-[#C9A24B] hover:bg-[#B38734] text-[#0F2A1D] font-bold text-sm shadow-gold"
            >
              <Phone className="h-4 w-4 mr-2" aria-hidden="true" />
              Continue with Mobile OTP
            </Button>

            <div className="pt-3 border-t border-[#E8E8E8] flex items-center justify-center gap-2 text-xs text-[#667266]">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Takes under 15 seconds • Your bag is reserved</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Empty Bag Gate
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
          <div className="rounded-[12px] border border-[#E8E8E8] bg-white p-8 shadow-card text-center space-y-5">
            <div className="mx-auto h-16 w-16 rounded-full bg-[#FFF8E7] border border-[#C9A24B]/30 flex items-center justify-center text-[#0F2A1D]">
              <ShoppingBag className="h-7 w-7 text-[#C9A24B]" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h1 className="![font-family:var(--font-cormorant),Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0F2A1D]">
                Your bag is empty
              </h1>
              <p className="text-xs sm:text-sm text-[#667266]">
                Explore our Rice Ferment, PDRN & Ceramide rituals to begin your skincare routine.
              </p>
            </div>

            <Link href="/products" className="block pt-1">
              <Button className="w-full min-h-[48px] rounded-[12px] bg-[#0F2A1D] hover:bg-[#163d2a] text-white font-bold text-sm">
                Shop Now
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStepperPhase =
    selectedAddressId !== "new" || (formData.postalCode.length === 6 && formData.city)
      ? "payment"
      : "details";

  return (
    <div className="min-h-screen bg-white pb-28 lg:pb-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted mb-5">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-muted/70" />
          <Link href="/bag" className="hover:text-ink transition-colors">
            Shopping bag
          </Link>
          <ChevronRight className="h-3 w-3 text-muted/70" />
          <span className="text-ink font-medium">Checkout</span>
        </nav>

        {/* Page Title */}
        <div className="mb-5">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Checkout
          </h1>
          <p className="text-sm text-muted mt-1">
            Just a few details between you and your next favourites.
          </p>
        </div>

        <CheckoutStepper currentStep={currentStepperPhase} />

        {/* Payment Failure Recovery Banner */}
        {paymentErrorParam && !dismissedErrorBanner && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-red-900">
                <p className="font-bold">Payment could not be completed</p>
                <p className="text-red-800 mt-0.5">{paymentErrorParam}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setDismissedErrorBanner(true);
                  handlePlaceOrder();
                }}
                className="min-h-[40px] rounded-lg bg-[#162B1F] text-white hover:bg-[#234230] text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* Mobile Top Collapsible Order Summary */}
        <MobileSummaryBar
          finalTotal={payableTotal}
          itemCount={itemCount}
          paymentMode={paymentMode}
          isSubmitting={isSubmitting}
          hasOutOfStock={hasOutOfStock}
          onPlaceOrder={handlePlaceOrder}
        >
          <OrderSummary
            items={items}
            itemCount={itemCount}
            subtotal={subtotal}
            coupon={coupon}
            couponDiscount={couponDiscount}
            prepaidDiscount={prepaidDiscount}
            shippingFee={shippingFee}
            codFee={codFee}
            finalTotal={finalTotal}
            prepaidDiscountPercent={pricingSettings.prepaidDiscountPercent}
            paymentMode={paymentMode}
            isSubmitting={isSubmitting}
            hasOutOfStock={hasOutOfStock}
            onRemoveItem={removeItem}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={removeCoupon}
            onPlaceOrder={handlePlaceOrder}
            showCta={false}
            walletBalance={walletBalance}
            useWallet={useWallet}
            onToggleWallet={setUseWallet}
            walletApplied={walletApplied}
            payableTotal={payableTotal}
          />
        </MobileSummaryBar>

        {/* Desktop Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: 3 Step Cards */}
          <div className="lg:col-span-8 space-y-5">
            <AddressStep
              addresses={user.addresses || []}
              selectedAddressId={selectedAddressId}
              onSelectAddress={(id) => {
                setSelectedAddressId(id);
                setErrors({});
              }}
              formData={formData}
              onChangeForm={setFormData}
              onPincodeChange={handlePincodeChange}
              pincodeLoading={pincodeLoading}
              pincodeInfo={pincodeInfo}
              errors={errors}
              clearFieldError={clearFieldError}
              isExpanded={true}
              onToggle={() =>
                setExpandedSteps((prev) => ({ ...prev, address: !prev.address }))
              }
              onSaveAddress={handleSaveAddress}
              isSavingAddress={isSavingAddress}
              fieldRefs={fieldRefs}
            />

            <PaymentStep
              paymentMode={paymentMode}
              onlineProvider={onlineProvider}
              onSelectPayment={(mode, provider) => {
                setPaymentMode(mode);
                if (provider) setOnlineProvider(provider);
              }}
              onlineSavingsAmount={onlineSavingsAmount}
              prepaidDiscountPercent={pricingSettings.prepaidDiscountPercent}
              codFeeAmount={pricingSettings.codFee}
              isExpanded={true}
              onToggle={() =>
                setExpandedSteps((prev) => ({ ...prev, payment: !prev.payment }))
              }
            />
          </div>

          {/* Right Column: Sticky Order Summary (Desktop) */}
          <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <OrderSummary
              items={items}
              itemCount={itemCount}
              subtotal={subtotal}
              coupon={coupon}
              couponDiscount={couponDiscount}
              prepaidDiscount={prepaidDiscount}
              shippingFee={shippingFee}
              codFee={codFee}
              finalTotal={finalTotal}
              prepaidDiscountPercent={pricingSettings.prepaidDiscountPercent}
              paymentMode={paymentMode}
              isSubmitting={isSubmitting}
              hasOutOfStock={hasOutOfStock}
              onRemoveItem={removeItem}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={removeCoupon}
              onPlaceOrder={handlePlaceOrder}
              showCta={true}
              walletBalance={walletBalance}
              useWallet={useWallet}
              onToggleWallet={setUseWallet}
              walletApplied={walletApplied}
              payableTotal={payableTotal}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
