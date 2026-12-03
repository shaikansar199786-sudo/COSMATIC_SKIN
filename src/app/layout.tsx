import type { Metadata } from "next";
import localFont from "next/font/local";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const manrope = localFont({
  src: "../fonts/manrope-latin.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-manrope",
});

const cormorant = localFont({
  src: "../fonts/cormorant-garamond-latin.woff2",
  weight: "500 700",
  display: "swap",
  variable: "--font-cormorant",
});

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-inter",
});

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
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
