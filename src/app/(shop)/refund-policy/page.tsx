import { siteConfig } from "@/lib/site";
import { CmsPolicyOverride } from "@/components/shop/CmsPolicyOverride";
import Link from "next/link";
import { ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react";

export const revalidate = 300;

export const metadata = {
  title: "Refund & Return Policy | OZELIS Luxury Botanicals",
  description: "Transparent returns, replacement, and refund policy for OZELIS skincare.",
};

export default function RefundPolicyPage() {
  const company = siteConfig.company || {
    name: "OZELIS BOTANICALS PVT LTD",
    email: "care@ozelis.in",
    phone: "+91 9999999999",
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
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A24B]">Customer Assurance</span>
          <h1 className="font-serif text-3xl font-bold text-[#0F2A1D] mt-1">Refund & Return Policy</h1>
          <p className="text-xs text-[#0F2A1D]/60 mt-1">Hassle-free 7-day replacement or refund for damaged items</p>
        </div>

        <CmsPolicyOverride
          sectionKey="policies.returns"
          fallback={
            <div className="space-y-6 text-sm text-[#0F2A1D]/80 leading-relaxed">
          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">1. Skincare Hygiene Standards</h2>
            <p>
              Due to the sterile and botanical nature of personal care formulations, opened, sampled, or unsealed products cannot be returned for hygiene and safety reasons.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">2. Damaged, Defective, or Incorrect Deliveries</h2>
            <p>
              If your parcel arrives damaged in transit, with defective pumps, or with incorrect items, we provide a <strong>100% complimentary replacement or immediate refund</strong> within <strong>7 days</strong> of delivery.
            </p>
            <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#ECE6DA] mt-3 text-xs space-y-1">
              <p><strong>Step 1:</strong> Photograph the outer parcel box and the affected bottle.</p>
              <p><strong>Step 2:</strong> Email photos with your Order ID to <a href={`mailto:${company.email}`} className="text-[#C9A24B] underline font-bold">{company.email}</a> or WhatsApp +91 9999999999.</p>
              <p><strong>Step 3:</strong> Our concierge will verify and dispatch a fresh replacement or process your refund within 24 hours.</p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">3. Refund Processing Timelines</h2>
            <p>
              Approved refunds are credited back to the original payment method:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
              <li><strong>Prepaid UPI & Netbanking:</strong> 2 to 4 business days.</li>
              <li><strong>Credit / Debit Cards:</strong> 5 to 7 business days depending on your bank.</li>
              <li><strong>Cash on Delivery (COD):</strong> Transferred via direct NEFT / UPI to your designated bank account upon verification.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">4. Order Cancellations</h2>
            <p>
              You may cancel an order free of charge before it is dispatched (usually within 2 hours of placement). Once handed over to our courier partner with an active AWB, the order cannot be cancelled in flight.
            </p>
          </section>

          <section className="bg-[#FAF7F0] p-6 rounded-xl border border-[#ECE6DA] mt-8 text-xs text-[#0F2A1D]">
            <p>Concierge Assistance: <a href={`mailto:${company.email}`} className="text-[#C9A24B] underline font-bold">{company.email}</a> | {company.phone}</p>
          </section>
        </div>
          }
        />
      </div>
    </div>
  );
}

