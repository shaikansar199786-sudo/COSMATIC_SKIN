"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare, HelpCircle } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";

export default function ContactPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    emailOrPhone: "",
    topic: "general",
    message: "",
  });

  const [company, setCompany] = useState(siteConfig.company);

  useEffect(() => {
    fetch("/api/settings/public")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.siteSettings) {
          setCompany((prev) => ({
            ...prev,
            email: data.siteSettings.supportEmail || prev.email,
            phone: data.siteSettings.helplinePhone || prev.phone,
            supportHours: data.siteSettings.supportHours || prev.supportHours,
            address: data.siteSettings.address || prev.address,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to send your message.");
        return;
      }
      setFormSubmitted(true);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-10">
      {/* 1. Breadcrumb Hero with Background Image & Overlay */}
      <section className="relative overflow-hidden bg-[#132620] text-white border-b border-white/10">
        <Image
          src="/images/ozelis-collection-banner.webp"
          alt="Contact OZELIS Skincare"
          fill
          priority
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1C14]/90 via-[#132620]/75 to-[#0E1C14]/65" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] drop-shadow-sm">
            Contact Us
          </h1>
          <nav aria-label="Breadcrumb" className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light/90">
            <Link href="/" prefetch={true} className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold-light">Contact Us</span>
          </nav>
        </div>
      </section>

      {/* 2. Contact Cards + Form */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Contact Methods (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-card border border-line bg-surface p-6 shadow-soft space-y-6">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-ink">
                Direct Channels
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist/60 text-moss">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-ink">Email Support</p>
                    <a
                      href={`mailto:${company.email}`}
                      className="text-moss hover:underline font-medium block mt-0.5"
                    >
                      {company.email}
                    </a>
                    <p className="text-[11px] text-muted mt-0.5">Response within 24 business hours</p>
                  </div>
                </div>

                {/* WhatsApp & Call */}
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist/60 text-moss">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-ink">WhatsApp & Helpline</p>
                    <a
                      href={`tel:${company.phone.replace(/\s+/g, "")}`}
                      className="text-moss hover:underline font-medium block mt-0.5 tabular-nums"
                    >
                      {company.phone}
                    </a>
                    <p className="text-[11px] text-muted mt-0.5">{company.supportHours}</p>
                  </div>
                </div>

                {/* Studio Location */}
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist/60 text-moss">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-ink">Botanical Studio</p>
                    <p className="text-muted leading-relaxed mt-0.5">
                      {company.address}
                    </p>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist/60 text-moss">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-ink">Operating Hours</p>
                    <p className="text-muted mt-0.5">{company.supportHours}</p>
                    <p className="text-[11px] text-muted">Closed on Sundays & National Holidays</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Policy Notice */}
            <div className="rounded-card bg-mist/40 border border-line p-5 text-xs text-muted leading-relaxed space-y-2">
              <span className="font-bold text-ink block flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-moss" />
                Helpful Concierge Links
              </span>
              <p>Explore our customer assurances, policy guidelines, and order tracking:</p>
              <div className="flex flex-wrap gap-2 pt-1 font-semibold text-moss">
                <a href="/shipping-policy" className="underline hover:text-ink">Shipping Policy</a>
                <span>•</span>
                <a href="/refund-policy" className="underline hover:text-ink">Returns & Refunds</a>
                <span>•</span>
                <a href="/privacy" className="underline hover:text-ink">Privacy</a>
                <span>•</span>
                <a href="/terms" className="underline hover:text-ink">Terms</a>
                <span>•</span>
                <a href="/faq" className="underline hover:text-ink">FAQ</a>
              </div>
            </div>
          </div>

          {/* Interactive Contact Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-card border border-line bg-surface p-6 sm:p-8 shadow-soft">
              {formSubmitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist text-moss mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-ink">
                    Message Received!
                  </h3>
                  <p className="text-xs sm:text-sm text-muted max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-ink">{formData.name || "Customer"}</strong>. Our skincare support team will review your inquiry and get back to you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({ name: "", emailOrPhone: "", topic: "general", message: "" });
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-moss text-white px-6 py-2.5 text-xs font-bold hover:bg-moss-dark transition-all"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <div>
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-ink">
                      Send Us a Message
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Fill out the form below and we will get back to you swiftly.
                    </p>
                  </div>

                  {formError && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium">
                      {formError}
                    </div>
                  )}

                  {/* Name Input */}
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Your Full Name <span className="text-sale">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[44px] rounded-2xl border border-line bg-canvas px-4 py-2.5 text-xs sm:text-sm text-ink placeholder:text-muted focus:border-moss focus:bg-surface focus:outline-none transition-all"
                    />
                  </div>

                  {/* Email / Phone */}
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Email Address or Phone Number <span className="text-sale">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. priya@gmail.com or +91 9876543210"
                      value={formData.emailOrPhone}
                      onChange={(e) => setFormData({ ...formData, emailOrPhone: e.target.value })}
                      className="w-full min-h-[44px] rounded-2xl border border-line bg-canvas px-4 py-2.5 text-xs sm:text-sm text-ink placeholder:text-muted focus:border-moss focus:bg-surface focus:outline-none transition-all"
                    />
                  </div>

                  {/* Subject Topic */}
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Inquiry Topic
                    </label>
                    <select
                      value={formData.topic}
                      onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                      className="w-full min-h-[44px] rounded-2xl border border-line bg-canvas px-4 py-2.5 text-xs sm:text-sm text-ink focus:border-moss focus:bg-surface focus:outline-none transition-all"
                    >
                      <option value="general">General Skincare Question</option>
                      <option value="routine">Personal Routine Advice</option>
                      <option value="order">Order Tracking & Status</option>
                      <option value="returns">Returns & Exchange</option>
                      <option value="wholesale">Stockist & Wholesale</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1.5">
                      Message / Question <span className="text-sale">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell us about your skin concern or your order details..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full rounded-2xl border border-line bg-canvas p-4 text-xs sm:text-sm text-ink placeholder:text-muted focus:border-moss focus:bg-surface focus:outline-none transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button (min 44px touch target) */}
                  <button
                    type="submit"
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-moss text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-md hover:bg-moss-dark active:scale-95 transition-all"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send Inquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

