import { siteConfig } from "@/lib/site";
import { getPublishedPage } from "@/lib/cms/queries";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";

export const revalidate = 300;

export const metadata = {
  title: "Frequently Asked Questions | OZELIS Luxury Botanicals",
  description: "Answers to common questions about OZELIS formulations, routine, and orders.",
};

export default async function FAQPage() {
  const cmsPolicies = await getPublishedPage("policies");
  const faqSec = cmsPolicies?.sections.find((s) => s.key === "policies.faq")?.data as
    | { heading?: string; subheading?: string; items?: Array<{ question?: string; answer?: string }> }
    | undefined;

  const defaultFaqs = [
    {
      q: "What makes OZELIS formulations distinct from conventional skincare?",
      a: "OZELIS combines centuries-old Korean & Japanese botanical fermentation with clinical biotechnology (PDRN, multi-molecular ceramides, and ectoin). Fermentation breaks botanical actives into smaller micron molecules, penetrating deeper into the skin barrier without sticky residues.",
    },
    {
      q: "Are OZELIS products suitable for sensitive or acne-prone skin?",
      a: "Yes. All our formulations are non-comedogenic, fragrance-neutral, paraben-free, and dermatologically tested on sensitive Indian skin types.",
    },
    {
      q: "How do I use the 4-Step Glass Skin Ritual?",
      a: "1. Cleanse with the Rice Water & Amino Acid Barrier Wash. 2. Treat with the PDRN & Multi-Peptide Face Serum. 3. Lock moisture with the Rice Ferment Ceramide Cloud Moisturizer. 4. Shield your barrier each morning with our Invisible Sunscreen SPF 50+.",
    },
    {
      q: "What is your delivery timeline?",
      a: "Orders in metro cities arrive within 2 to 4 business days. Other regions arrive within 3 to 5 business days. Express shipping is free on orders above ₹499.",
    },
    {
      q: "Can I pay with Cash on Delivery (COD)?",
      a: "Yes, COD is available across India with an extra ₹40 handling fee. You can save this fee and get an additional 10% off by paying online via UPI, Cards, or Netbanking.",
    },
    {
      q: "How can I track my order?",
      a: "Upon dispatch, an AWB tracking code is sent via WhatsApp and SMS. You can also view live tracking anytime inside My Account or on our public Track Order page.",
    },
  ];

  const faqs =
    Array.isArray(faqSec?.items) && faqSec.items.length > 0
      ? faqSec.items.map((item) => ({
          q: item.question || "Question",
          a: item.answer || "",
        }))
      : defaultFaqs;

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
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A24B]">Concierge Assistance</span>
          <h1 className="font-serif text-3xl font-bold text-[#0F2A1D] mt-1">Frequently Asked Questions</h1>
          <p className="text-xs text-[#0F2A1D]/60 mt-1">Everything you need to know about our rituals, orders, and formulations</p>
        </div>

        <div className="space-y-4">
          {faqs.map((item, idx) => (
            <div key={idx} className="bg-[#FAF7F0] p-5 rounded-xl border border-[#ECE6DA]">
              <h2 className="font-bold text-[#0F2A1D] text-sm flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#C9A24B] shrink-0" />
                <span>{item.q}</span>
              </h2>
              <p className="text-xs text-[#0F2A1D]/75 mt-2.5 leading-relaxed pl-6">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-[#ECE6DA] text-center text-xs text-[#0F2A1D]/60">
          <p>Still have questions? Email our concierges at <a href="mailto:care@ozelis.in" className="text-[#C9A24B] font-bold underline">care@ozelis.in</a></p>
        </div>
      </div>
    </div>
  );
}

