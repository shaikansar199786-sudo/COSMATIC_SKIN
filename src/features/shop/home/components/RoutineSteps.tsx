import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

export function RoutineSteps({ content }: { content?: any } = {}) {
  const steps = Array.isArray(content?.steps) ? content.steps : [];
  if (steps.length === 0) return null;

  const title = content?.title || "Routine";

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="A routine in four steps">
      {/* Clean White Protocol Container with Refined Gold/Bronze Accents */}
      <div className="relative overflow-hidden rounded-3xl border border-line/70 bg-white p-6 sm:p-8 md:p-12 text-ink shadow-soft">
        {/* Header with Reveal */}
        <Reveal direction="up" duration={600}>
          <div className="relative z-10 text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink">
              {title}
            </h2>
          </div>
        </Reveal>

        {/* 4-Step Grid with Staggered Entrance Animations */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {steps.map((item: any, idx: number) => (
            <Reveal key={item.step || idx} delay={idx * 130} duration={650} direction="up">
              <div className="h-full flex flex-col justify-between rounded-2xl bg-white p-5 sm:p-6 border border-line/80 shadow-soft transition-all duration-300 hover:border-gold hover:shadow-card hover:-translate-y-1.5 group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-heading text-3xl font-extrabold text-gold-dark tabular-nums transition-transform duration-300 group-hover:scale-110">
                      {item.step}
                    </span>
                    <span className="text-[10px] font-bold text-bronze-dark bg-gold/10 px-2.5 py-0.5 rounded-full border border-gold/30">
                      {item.time}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-ink mb-1 group-hover:text-gold-dark transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs font-semibold text-bronze-dark mb-2 line-clamp-1">
                    {item.product}
                  </p>

                  <p className="text-xs text-muted leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-line/60">
                  <Link
                    href={`/products/${item.slug}`}
                    className="group/link inline-flex items-center gap-1.5 text-xs font-bold text-ink hover:text-gold-dark transition-colors"
                  >
                    <span>View Step {item.step}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-gold-dark transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
