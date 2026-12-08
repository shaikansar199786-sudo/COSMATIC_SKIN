"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CopyCodeButtonProps {
  code: string;
  className?: string;
}

export function CopyCodeButton({ code, className = "" }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = code;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold-surface px-3.5 py-1.5 text-xs font-bold text-moss transition-all hover:bg-gold hover:text-moss-dark active:scale-95 ${className}`}
      aria-label={`Copy coupon code ${code}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-moss" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-gold-dark" />
          <span>Copy Code</span>
        </>
      )}
    </button>
  );
}

