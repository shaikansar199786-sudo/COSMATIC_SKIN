import React from "react";
import { Reveal } from "@/components/ui/Reveal";

interface TrustMedallion {
  id: string;
  title: string;
  subtitle: string;
  renderEmblem: () => React.ReactNode;
}

const TRUST_MEDALLIONS: TrustMedallion[] = [
  {
    id: "peta-vegan",
    title: "PETA Certified",
    subtitle: "Animal Test-Free & Vegan",
    renderEmblem: () => (
      <svg viewBox="0 0 120 120" fill="none" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <path id="arc-peta-top" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="arc-peta-bot" d="M 16,62 A 44,44 0 0,0 104,62" />
        </defs>
        <circle cx="60" cy="60" r="33" stroke="#997125" strokeWidth="1.2" strokeDasharray="2.5 3" opacity="0.6" />
        <text fill="#997125" fontSize="8.5" fontWeight="700" letterSpacing="2.4" className="uppercase">
          <textPath href="#arc-peta-top" startOffset="50%" textAnchor="middle">
            PETA CERTIFIED
          </textPath>
        </text>
        <text fill="#162B1F" fontSize="7.5" fontWeight="700" letterSpacing="1.8" opacity="0.8" className="uppercase">
          <textPath href="#arc-peta-bot" startOffset="50%" textAnchor="middle">
            100% VEGAN
          </textPath>
        </text>
        <path
          d="M54 57c-3.5-8.5-1.5-16.5 2.5-18.5 2.6 3.6 2.5 10.5.6 16.8"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M60.5 56c1.6-8.8 6.8-14.5 10.2-14.5 1.5 4.1-1 10.6-5.5 15.2"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="60" cy="64.5" rx="10.5" ry="8.5" stroke="#162B1F" strokeWidth="1.8" />
        <circle cx="56.5" cy="63.5" r="1.2" fill="#162B1F" />
        <circle cx="63.5" cy="63.5" r="1.2" fill="#162B1F" />
        <path d="M58.5 67c1 1 2 1 3 0" stroke="#162B1F" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "alcohol-free",
    title: "Alcohol-Free",
    subtitle: "Zero Drying Ethanol",
    renderEmblem: () => (
      <svg viewBox="0 0 120 120" fill="none" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <path id="arc-alc-top" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="arc-alc-bot" d="M 16,62 A 44,44 0 0,0 104,62" />
        </defs>
        <circle cx="60" cy="60" r="33" stroke="#162B1F" strokeWidth="1.6" />
        <text fill="#997125" fontSize="8.5" fontWeight="700" letterSpacing="2.4" className="uppercase">
          <textPath href="#arc-alc-top" startOffset="50%" textAnchor="middle">
            ALCOHOL-FREE
          </textPath>
        </text>
        <text fill="#162B1F" fontSize="7.5" fontWeight="700" letterSpacing="1.8" opacity="0.8" className="uppercase">
          <textPath href="#arc-alc-bot" startOffset="50%" textAnchor="middle">
            NON-DRYING
          </textPath>
        </text>
        <path
          d="M56 42h8v5l4 4.5V74a2 2 0 0 1-2 2H54a2 2 0 0 1-2-2V51.5L56 47v-5Z"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M52 58h16M52 66h16" stroke="#162B1F" strokeWidth="1.3" opacity="0.55" />
        <path d="M39 81L81 39" stroke="#997125" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "phthalates-free",
    title: "Phthalates-Free",
    subtitle: "Clean Bio-Actives",
    renderEmblem: () => (
      <svg viewBox="0 0 120 120" fill="none" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <path id="arc-pht-top" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="arc-pht-bot" d="M 16,62 A 44,44 0 0,0 104,62" />
        </defs>
        <circle cx="60" cy="60" r="33" stroke="#162B1F" strokeWidth="1.6" />
        <text fill="#997125" fontSize="8.2" fontWeight="700" letterSpacing="2.1" className="uppercase">
          <textPath href="#arc-pht-top" startOffset="50%" textAnchor="middle">
            PHTHALATES-FREE
          </textPath>
        </text>
        <text fill="#162B1F" fontSize="7.5" fontWeight="700" letterSpacing="1.8" opacity="0.8" className="uppercase">
          <textPath href="#arc-pht-bot" startOffset="50%" textAnchor="middle">
            CLEAN FORMULA
          </textPath>
        </text>
        <path
          d="M55 43h10M57 43v9l-7.5 14.5a3 3 0 0 0 2.6 4.5h15.8a3 3 0 0 0 2.6-4.5L63 52v-9"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M64 64c2.6-3.6 6.6-4.6 9.2-3.6 0 3.6-2 7.1-6.1 8.6-2.5.8-4.3-.8-3.1-5Z"
          stroke="#997125"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="55" cy="66" r="1.4" fill="#162B1F" />
      </svg>
    ),
  },
  {
    id: "dermatologically-tested",
    title: "Dermatologically Tested",
    subtitle: "Safe for Sensitive Skin",
    renderEmblem: () => (
      <svg viewBox="0 0 120 120" fill="none" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <path id="arc-derm-top" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="arc-derm-bot" d="M 16,62 A 44,44 0 0,0 104,62" />
        </defs>
        <circle cx="60" cy="60" r="33" stroke="#162B1F" strokeWidth="1.6" />
        <text fill="#997125" fontSize="7.6" fontWeight="700" letterSpacing="1.8" className="uppercase">
          <textPath href="#arc-derm-top" startOffset="50%" textAnchor="middle">
            DERMATOLOGICALLY
          </textPath>
        </text>
        <text fill="#162B1F" fontSize="8" fontWeight="700" letterSpacing="2.4" opacity="0.85" className="uppercase">
          <textPath href="#arc-derm-bot" startOffset="50%" textAnchor="middle">
            TESTED
          </textPath>
        </text>
        <path
          d="M60 42s-11.5 12.6-11.5 20.6a11.5 11.5 0 0 0 23 0C71.5 54.6 60 42 60 42Z"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M60 56.5v11M54.5 62h11" stroke="#997125" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "paraben-free",
    title: "Paraben-Free",
    subtitle: "No Harsh Preservatives",
    renderEmblem: () => (
      <svg viewBox="0 0 120 120" fill="none" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <path id="arc-par-top" d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id="arc-par-bot" d="M 16,62 A 44,44 0 0,0 104,62" />
        </defs>
        <circle cx="60" cy="60" r="33" stroke="#162B1F" strokeWidth="1.6" />
        <text fill="#997125" fontSize="8.5" fontWeight="700" letterSpacing="2.4" className="uppercase">
          <textPath href="#arc-par-top" startOffset="50%" textAnchor="middle">
            PARABEN-FREE
          </textPath>
        </text>
        <text fill="#162B1F" fontSize="7.5" fontWeight="700" letterSpacing="1.8" opacity="0.8" className="uppercase">
          <textPath href="#arc-par-bot" startOffset="50%" textAnchor="middle">
            SKIN SAFE
          </textPath>
        </text>
        <path
          d="M54 43h12M56 43v24a4 4 0 0 0 8 0V43"
          stroke="#162B1F"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M56 56h8" stroke="#162B1F" strokeWidth="1.3" opacity="0.55" />
        <circle cx="59" cy="64" r="1.2" fill="#162B1F" />
        <circle cx="61.5" cy="67" r="1" fill="#162B1F" />
        <path d="M39 81L81 39" stroke="#997125" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function ReasonsToTrust() {
  return (
    <section
      className="w-full border-y border-line/70 bg-beige-50/50 py-6 sm:py-8"
      aria-label="Reasons To Trust OZELIS"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" duration={600}>
          <div className="text-center max-w-xl mx-auto mb-5 sm:mb-6 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold-dark">
              Clean Clinical Standards
            </span>
            <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-ink">
              Reasons To Trust
            </h2>
          </div>
        </Reveal>

        {/* Pure Unboxed Icon Medallions */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-5 gap-x-4 sm:gap-x-6 items-start">
          {TRUST_MEDALLIONS.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={idx * 80}
              duration={550}
              direction="up"
              className={idx === TRUST_MEDALLIONS.length - 1 ? "col-span-2 sm:col-span-1" : ""}
            >
              <div className="group flex flex-col items-center text-center">
                <div className="transition-transform duration-300 group-hover:scale-105">
                  {item.renderEmblem()}
                </div>
                <p className="mt-1.5 font-heading text-xs font-bold text-ink tracking-tight">
                  {item.title}
                </p>
                <p className="text-[10px] text-muted">
                  {item.subtitle}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
