import React from "react";
import { Reveal } from "@/components/ui/Reveal";

const HIGHLIGHTS = [
  {
    id: "fast-delivery",
    label: "Fast Delivery",
    detail: "Same-day dispatch before 2 PM IST across India",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7" aria-hidden="true">
        <path
          d="M14 14h18v16H14V14Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M32 19h6.5l4.5 5v6H32V19Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="32" r="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="37" cy="32" r="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.7" />
        <path d="M5 18h6M3 23h8M6 28h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "authentic-products",
    label: "100% Authentic Products",
    detail: "Freshly formulated & sealed at our studio",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7" aria-hidden="true">
        <path
          d="M24 23.5c-4.5-3.2-7.5-6.2-7.5-9.5a4.5 4.5 0 0 1 7.5-3.3A4.5 4.5 0 0 1 31.5 14c0 3.3-3 6.3-7.5 9.5Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9 31l7-3.5a4 4 0 0 1 3.6 0l5.4 2.7a2.5 2.5 0 0 0 2.2 0l7.3-3.4a2.2 2.2 0 0 1 2.8 3.2l-6.6 6.2a4 4 0 0 1-2.7 1.1H16.5L11 39"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "customer-care",
    label: "Best Customer Care",
    detail: "Dedicated skincare & order concierge support",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7" aria-hidden="true">
        <path
          d="M12 24h5v14h-5V24ZM17 24l4.5-9.5a2.5 2.5 0 0 1 4.5 1.5V22h7.5a2.5 2.5 0 0 1 2.4 3.1l-2.1 9.5A3 3 0 0 1 30.9 37H17"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M24 7v3M18.5 9l1.8 2.4M29.5 9l-1.8 2.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "secure-payment",
    label: "Secure Payment",
    detail: "Encrypted UPI, Cards, Netbanking & COD",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7" aria-hidden="true">
        <rect x="9" y="15" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="1.7" />
        <path d="M14 15l9-5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29 22h10v6H29a3 3 0 0 1 0-6Z" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="30" cy="25" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
];

export function ServiceHighlights() {
  return (
    <section
      className="w-full border-t border-line/70 bg-gradient-to-b from-beige-50/70 to-white py-10 sm:py-12"
      aria-label="OZELIS Service Highlights"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" duration={500}>
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.24em] text-gold-dark mb-7 sm:mb-8">
            The OZELIS Promise
          </p>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-4 sm:gap-x-6 lg:gap-0 lg:divide-x lg:divide-line/70">
          {HIGHLIGHTS.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 70} duration={500} direction="up">
              <div className="group flex flex-col items-center text-center lg:px-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-surface border border-gold/30 text-gold-dark transition-all duration-300 group-hover:bg-moss group-hover:text-gold-light group-hover:border-moss group-hover:scale-105">
                  {item.icon}
                </div>
                <h3 className="mt-3.5 font-heading text-xs sm:text-sm font-bold text-ink tracking-tight">
                  {item.label}
                </h3>
                <p className="mt-1 text-[11px] text-muted leading-snug max-w-[190px]">
                  {item.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

