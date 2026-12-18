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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://ozelisbeauty.com"),
  title: "OZELIS | Luxury Botanical Skincare",
  description:
    "Rice Ferment, PDRN & Ceramide luxury skincare engineered for the Indian climate. Dermatologist tested, glass skin finish, lightweight and non-comedogenic.",
  icons: {
    icon: "/images/ozelis-logo.png",
    apple: "/images/ozelis-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${cormorant.variable}`}>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
