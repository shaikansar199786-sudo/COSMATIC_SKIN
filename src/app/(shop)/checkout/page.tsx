import React, { Suspense } from "react";
import { CheckoutView } from "@/features/shop/checkout";
import CheckoutLoading from "./loading";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutView />
    </Suspense>
  );
}
