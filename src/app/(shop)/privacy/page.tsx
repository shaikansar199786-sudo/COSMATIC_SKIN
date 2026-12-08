import { siteConfig } from "@/lib/site";
import { CmsPolicyOverride } from "@/components/shop/CmsPolicyOverride";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const revalidate = 300;

export const metadata = {
  title: "Privacy Policy | OZELIS Luxury Botanicals",
  description: "Learn how OZELIS collects, protects, and handles your personal information.",
};

export default function PrivacyPolicyPage() {
  const company = siteConfig.company || {
    name: "OZELIS BOTANICALS PVT LTD",
    address: "Bengaluru, India",
    email: "care@ozelis.in",
    phone: "+91 9999999999",
    gstin: "29AABCO1234F1Z5",
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#ECE6DA] p-8 sm:p-12 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#0F2A1D]/60 hover:text-[#C9A24B] mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Boutique</span>
        </Link>

        <div className="border-b border-[#ECE6DA] pb-6 mb-8">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A24B]">Legal & Trust</span>
          <h1 className="font-serif text-3xl font-bold text-[#0F2A1D] mt-1">Privacy Policy</h1>
          <p className="text-xs text-[#0F2A1D]/60 mt-1">Last Updated: November 2026</p>
        </div>

        <CmsPolicyOverride
          sectionKey="policies.privacy"
          fallback={
            <div className="space-y-6 text-sm text-[#0F2A1D]/80 leading-relaxed">
          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">1. Introduction</h2>
            <p>
              Welcome to <strong>{company.name}</strong> (&quot;OZELIS&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). We respect your privacy and are committed to safeguarding the personal information you share with us while browsing our botanical skincare boutique and placing orders.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">2. Information We Collect</h2>
            <p>To fulfill your botanical rituals and provide a seamless checkout experience, we collect:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Contact Information:</strong> Full name, mobile number (+91), and email address verified via secure one-time passwords (OTP).</li>
              <li><strong>Delivery Information:</strong> House/flat number, street address, landmark, pincode, city, and state.</li>
              <li><strong>Skincare Preferences:</strong> Gender, date of birth, and skin type (if voluntarily provided) to personalize recommendations.</li>
              <li><strong>Device & Usage Data:</strong> IP address, browser type, and anonymous cart activity.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">3. Payment Security</h2>
            <p>
              We do <strong>not</strong> store or process your credit/debit card numbers, UPI PINs, or banking passwords on our servers. All online transactions are encrypted via 256-bit SSL and processed directly through certified RBI-authorized payment aggregators (Razorpay).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">4. Communications & Marketing Consent</h2>
            <p>
              Transactional messages regarding order confirmation, OTP codes, tracking links, and delivery dispatch are sent via SMS, WhatsApp, and Email. Promotional updates are sent exclusively to customers who opt in. You may unsubscribe anytime.
            </p>
          </section>

          <section className="bg-[#FAF7F0] p-6 rounded-xl border border-[#ECE6DA] mt-8">
            <h3 className="font-serif text-base font-bold text-[#0F2A1D] mb-2">Grievance & Contact Information</h3>
            <p className="text-xs text-[#0F2A1D]/80">
              For privacy inquiries, data deletion requests, or questions, please reach our Grievance Officer:
            </p>
            <div className="mt-3 text-xs space-y-1 text-[#0F2A1D]">
              <p><strong>Entity:</strong> {company.name}</p>
              <p><strong>Registered Address:</strong> {company.address}</p>
              <p><strong>Email:</strong> <a href={`mailto:${company.email}`} className="text-[#C9A24B] underline">{company.email}</a></p>
              <p><strong>Phone:</strong> {company.phone}</p>
              <p><strong>GSTIN:</strong> {company.gstin}</p>
            </div>
          </section>
        </div>
          }
        />
      </div>
    </div>
  );
}

