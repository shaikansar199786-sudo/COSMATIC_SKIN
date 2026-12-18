import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Phone,
  Instagram,
  Youtube,
  Facebook,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { getPublishedSiteSettings } from "@/lib/cms/queries";

const SHOP_LINKS = [
  { label: "The 4-Step Barrier Protocol", href: "/products" },
  { label: "Rice Water Amino Acid Face Wash", href: "/products/rice-water-amino-acid-face-wash" },
  { label: "PDRN Multi-Peptide Glass Skin Serum", href: "/products/pdrn-multi-peptide-glass-skin-serum" },
  { label: "Rice Ferment Ceramide Cloud Cream", href: "/products/rice-ferment-ceramide-cloud-moisturizer" },
  { label: "Rice Ferment Invisible Sunscreen", href: "/products/rice-ferment-ectoin-sunscreen-spf50" },
  { label: "View All Products", href: "/products" },
];

const ABOUT_LINKS = [
  { label: "About OZELIS", href: "/about" },
  { label: "Special Offers & Perks", href: "/offers" },
  { label: "Skincare Journal (Blog)", href: "/blog" },
  { label: "Real Tips & Honest Reviews", href: "/#reviews" },
  { label: "The Barrier Protocol", href: "/#protocol" },
  { label: "Frequently Asked Questions", href: "/faq" },
];

const POLICY_LINKS = [
  { label: "Track Your Order", href: "/track-order" },
  { label: "Shipping & Delivery Policy", href: "/shipping-policy" },
  { label: "Returns & Refund Policy", href: "/refund-policy" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

const PAYMENT_METHODS = [
  "UPI",
  "Google Pay",
  "PhonePe",
  "Paytm",
  "Visa",
  "Mastercard",
  "RuPay",
  "Cash on Delivery",
];

export async function Footer() {
  const settings = await getPublishedSiteSettings();
  const phone = settings.helplinePhone || siteConfig.company.phone;
  const email = settings.supportEmail || siteConfig.company.email;
  const hours = settings.supportHours || siteConfig.company.supportHours;
  const rawLogo = settings.logo || siteConfig.logo;
  const logo = rawLogo === "/images/logo-ozelis.png" ? siteConfig.logo : rawLogo;
  const brandName = settings.brandName || siteConfig.name;

  return (
    <footer className="w-full bg-[#0E1C14] text-white border-t border-gold/30">
      {/* Main Navigation Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info & Contact */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block group" aria-label="OZELIS Home">
              <div className="relative h-14 sm:h-16 w-40 sm:w-48 shrink-0 rounded-2xl overflow-hidden bg-white p-2 border border-gold/40 shadow-soft transition-transform group-hover:scale-102">
                <Image
                  src={logo}
                  alt={brandName}
                  fill
                  sizes="(max-width: 640px) 144px, 176px"
                  className="object-contain"
                />
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-mist/85 max-w-sm leading-relaxed">
              {siteConfig.tagline}
            </p>

            <p className="text-xs text-mist/70">
              Formulated without parabens, phthalates, synthetic dye, or harsh sulfates. Clean, Cruelty-Free & 100% PETA Certified Vegan.
            </p>

            {/* Helpline & Email Box */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-2.5 text-xs text-mist/90">
                <Phone className="h-4 w-4 text-gold shrink-0" />
                <span>Helpline: <strong>{phone}</strong> ({hours})</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-mist/90">
                <Mail className="h-4 w-4 text-gold shrink-0" />
                <span>Email: <strong>{email}</strong></span>
              </div>
            </div>
          </div>

          {/* Shop Links */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold font-heading border-b border-gold/25 pb-2">
              Shop Ritual
            </h4>
            <ul className="space-y-2.5 text-xs text-mist/80">
              {SHOP_LINKS.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-gold transition-colors block py-0.5">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About & Science Links */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold font-heading border-b border-gold/25 pb-2">
              About & Science
            </h4>
            <ul className="space-y-2.5 text-xs text-mist/80">
              {ABOUT_LINKS.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-gold transition-colors block py-0.5">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold font-heading border-b border-gold/25 pb-2">
              Help & Policies
            </h4>
            <ul className="space-y-2.5 text-xs text-mist/80">
              {POLICY_LINKS.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-gold transition-colors block py-0.5">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Payment Badges Bar */}
        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-mist/70">
              100% Safe Payment:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PAYMENT_METHODS.map((method, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-mist/90 border border-white/10"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-mist/70">
              Connect:
            </span>
            <div className="flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-mist hover:bg-gold hover:text-moss-dark transition-all"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-mist hover:bg-gold hover:text-moss-dark transition-all"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-mist hover:bg-gold hover:text-moss-dark transition-all"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright & Disclaimer */}
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-mist/60 gap-2 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {siteConfig.name} Skincare. All rights reserved.</p>
          <p className="text-[11px] text-gold-light font-medium">
            Formulated with Botanical Reverence & Korean Dermatological Science for Indian Skin.
          </p>
        </div>
      </div>
    </footer>
  );
}
