import { siteConfig } from "@/lib/site";
import { CmsPolicyOverride } from "@/components/shop/CmsPolicyOverride";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const revalidate = 300;

export const metadata = {
  title: "Terms and Conditions | OZELIS Luxury Botanicals",
  description: "Terms and conditions governing the purchase and use of OZELIS products.",
};

export default function TermsPage() {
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
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A24B]">Legal Agreement</span>
          <h1 className="font-serif text-3xl font-bold text-[#0F2A1D] mt-1">Terms and Conditions</h1>
          <p className="text-xs text-[#0F2A1D]/60 mt-1">Effective Date: November 2026</p>
        </div>

        <CmsPolicyOverride
          sectionKey="policies.terms"
          fallback={
            <div className="space-y-6 text-sm text-[#0F2A1D]/80 leading-relaxed">
          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">1. Agreement to Terms</h2>
            <p>
              By accessing our website (ozelis.in) or purchasing formulations from <strong>{company.name}</strong>, you agree to be bound by these Terms and Conditions. If you do not agree, please refrain from using our services.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">2. Products & Formulation Notice</h2>
            <p>
              OZELIS formulations are created for topical cosmetic use. All formulations are dermatologically tested; however, individual skin sensitivities vary. We always recommend performing a 24-hour patch test behind the ear or on the inner wrist before regular usage. Discontinue immediately if irritation occurs.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">3. Pricing & Server Validation</h2>
            <p>
              All prices are listed in Indian Rupees (₹ INR) inclusive of applicable GST. We reserve the right to revise prices or discontinue products without prior notice. In the event of a technological glitch or pricing discrepancy, the server-verified price at checkout will prevail.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">4. Orders & OTP Verification</h2>
            <p>
              To maintain authenticity and prevent fraudulent transactions, orders require verification via a 6-digit one-time password (OTP) sent to your Indian mobile number. An order is confirmed only upon successful payment verification or COD acceptance.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">5. Governing Law & Jurisdiction</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka.
            </p>
          </section>

          <section className="bg-[#FAF7F0] p-6 rounded-xl border border-[#ECE6DA] mt-8 text-xs text-[#0F2A1D]">
            <p><strong>Corporate Office:</strong> {company.address}</p>
            <p className="mt-1"><strong>Concierge Support:</strong> {company.email} | {company.phone}</p>
          </section>
        </div>
          }
        />
      </div>
    </div>
  );
}

