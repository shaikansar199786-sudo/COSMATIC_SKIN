import React from "react";
import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
}

export function SectionHeader({ title, subtitle, href = "/products" }: SectionHeaderProps) {
  return (
    <div className="flex items-baseline justify-between mb-4">
      <div>
        <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-ink">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>
      <Link
        href={href}
        className="text-xs font-semibold text-brand hover:text-brand-dark transition-colors tracking-wide uppercase"
      >
        View All →
      </Link>
    </div>
  );
}

