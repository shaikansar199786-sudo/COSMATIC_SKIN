import { Suspense } from "react";
import { LoginView } from "@/features/shop/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <LoginView />
    </Suspense>
  );
}
