"use client";

import React, { useState } from "react";
import { Mail, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/site";

interface VipPerkNewsletterProps {
  content?: {
    heading?: string;
    subheading?: string;
    buttonText?: string;
    perkText?: string;
  };
}

export function VipPerkNewsletter({ content }: VipPerkNewsletterProps = {}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const heading = content?.heading || "Get 10% Off Your First Order";
  const subheading =
    content?.subheading ||
    "Subscribe for private sales, new Korean skincare drops, and personalized routine tips.";
  const buttonText = content?.buttonText || "Claim 10% Off";

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Exclusive VIP Perk">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-moss-dark via-moss to-moss-dark p-8 sm:p-12 md:p-14 text-white shadow-soft border border-gold/30">
        {/* Soft background aura decoration */}
        <div className="absolute -top-16 -right-16 h-72 w-72 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-moss-light/30 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gold-light bg-gold/15 px-3.5 py-1 rounded-full border border-gold/30">
              <Sparkles className="h-3 w-3 text-gold" />
              Exclusive VIP Perk
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-mist/90 leading-relaxed font-normal">
              {subheading}
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-gold/40 p-5 text-center space-y-2">
                <div className="flex items-center justify-center gap-2 text-gold font-bold text-sm sm:text-base">
                  <CheckCircle2 className="h-5 w-5 text-gold shrink-0" />
                  <span>Welcome to the OZELIS Ritual!</span>
                </div>
                <p className="text-xs text-mist/90">
                  Use coupon code <strong className="text-white text-sm tracking-wider underline">{siteConfig.welcomeCouponCode}</strong> at checkout for 10% off.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mist/60" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-full border border-white/20 bg-white/10 pl-10 pr-4 py-3.5 text-xs sm:text-sm text-white placeholder-mist/60 backdrop-blur-xs outline-none transition-all focus:border-gold focus:bg-white/15 focus:ring-2 focus:ring-gold/30"
                  />
                </div>
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-gold px-7 py-3.5 text-xs sm:text-sm font-bold text-moss-dark shadow-md hover:bg-gold-light active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{buttonText}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

