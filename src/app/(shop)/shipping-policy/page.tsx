import { siteConfig } from "@/lib/site";
import { CmsPolicyOverride } from "@/components/shop/CmsPolicyOverride";
import Link from "next/link";
import { ArrowLeft, Truck, Clock, ShieldAlert } from "lucide-react";

export const revalidate = 300;

export const metadata = {
  title: "Shipping Policy | OZELIS Luxury Botanicals",
  description: "Delivery timelines, shipping charges, and tracking guidelines for OZELIS.",
};

export default function ShippingPolicyPage() {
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
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A24B]">Courier Logistics</span>
          <h1 className="font-serif text-3xl font-bold text-[#0F2A1D] mt-1">Shipping & Delivery Policy</h1>
          <p className="text-xs text-[#0F2A1D]/60 mt-1">Carefully packaged and air-dispatched across India</p>
        </div>

        <CmsPolicyOverride
          sectionKey="policies.shipping"
          fallback={
            <div className="space-y-6 text-sm text-[#0F2A1D]/80 leading-relaxed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
            <div className="bg-[#FAF7F0] p-5 rounded-xl border border-[#ECE6DA]">
              <Truck className="h-5 w-5 text-[#C9A24B] mb-2" />
              <h3 className="font-bold text-[#0F2A1D] text-sm">Free Shipping Threshold</h3>
              <p className="text-xs text-[#0F2A1D]/70 mt-1">
                Complimentary express shipping on all orders above <strong>₹499</strong>. Standard flat fee of ₹49 applies for orders below ₹499.
              </p>
            </div>
            <div className="bg-[#FAF7F0] p-5 rounded-xl border border-[#ECE6DA]">
              <Clock className="h-5 w-5 text-[#C9A24B] mb-2" />
              <h3 className="font-bold text-[#0F2A1D] text-sm">Delivery Timelines</h3>
              <p className="text-xs text-[#0F2A1D]/70 mt-1">
                Metro cities: <strong>2 to 4 business days</strong>. Rest of India: <strong>3 to 5 business days</strong> from dispatch date.
              </p>
            </div>
          </div>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">1. Dispatch & Packaging</h2>
            <p>
              Orders confirmed before 2:00 PM IST on business days are dispatched within 24 hours from our climate-controlled warehouse. Each bottle is cushioned in custom recyclable molded pulp boxes to preserve botanical stability.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">2. Cash on Delivery (COD)</h2>
            <p>
              Cash on Delivery is available across most serviceable Indian pincodes. A nominal convenience fee of <strong>₹40</strong> is applied at checkout to cover courier cash-handling. You can save this fee and enjoy an additional 10% discount by choosing prepaid online payment.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D] mb-2">3. Real-Time Tracking</h2>
            <p>
              Once your parcel is handed over to our courier partners (BlueDart, Delhivery, Express), an AWB tracking code and live link will be dispatched to your registered WhatsApp and SMS. You can also track your parcel anytime at our <Link href="/track-order" className="text-[#C9A24B] underline font-bold">Track Order</Link> page.
            </p>
          </section>

          <section className="bg-[#FAF7F0] p-6 rounded-xl border border-[#ECE6DA] mt-8 text-xs text-[#0F2A1D]">
            <p>Have questions about your delivery status? Contact our concierge at <a href={`mailto:${company.email}`} className="text-[#C9A24B] underline font-bold">{company.email}</a>.</p>
          </section>
        </div>
          }
        />
      </div>
    </div>
  );
}

