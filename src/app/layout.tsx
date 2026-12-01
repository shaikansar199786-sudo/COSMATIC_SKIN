import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Manrope, Cormorant_Garamond, Inter } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-manrope",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-cormorant",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false }
);

const LoginModal = dynamic(
  () => import("@/components/auth/LoginModal").then((m) => m.LoginModal),
  { ssr: false }
);

export const metadata: Metadata = {
  title: "OZELIS | Luxury Botanical Skincare",
  description:
    "Rice Ferment, PDRN & Ceramide luxury skincare engineered for the Indian climate. Dermatologist tested, glass skin finish, lightweight and non-comedogenic.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              {children}
              <CartDrawer />
              <LoginModal />
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
