"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExportCsvButtonProps {
  filename?: string;
  data?: Record<string, any>[];
  headers?: { key: string; label: string }[];
  fetchData?: () => Promise<Record<string, any>[]>;
  className?: string;
  label?: string;
}

export function ExportCsvButton({
  filename = "export.csv",
  data,
  headers,
  fetchData,
  className,
  label = "Export CSV",
}: ExportCsvButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const escapeCsv = (val: any): string => {
    if (val === null || val === undefined) return "";
    let str = String(val);
    if (str.includes('"') || str.includes(",") || str.includes("\n")) {
      str = `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      let rows: Record<string, any>[] = [];

      if (fetchData) {
        rows = await fetchData();
      } else if (data) {
        rows = data;
      }

      if (!rows || rows.length === 0) {
        alert("No data available to export.");
        return;
      }

      // Determine headers
      const cols =
        headers ||
        Object.keys(rows[0]).map((k) => ({
          key: k,
          label: k.charAt(0).toUpperCase() + k.slice(1),
        }));

      const csvLines: string[] = [];
      // Header line
      csvLines.push(cols.map((c) => escapeCsv(c.label)).join(","));

      // Data lines
      for (const row of rows) {
        const line = cols.map((c) => escapeCsv(row[c.key])).join(",");
        csvLines.push(line);
      }

      const blob = new Blob([csvLines.join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("CSV Export failed:", err);
      alert("Failed to export CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2A1D] shadow-sm hover:border-[#C9A24B] hover:bg-[#FAF7F2] disabled:opacity-50 transition-colors",
        className
      )}
    >
      <Download className={cn("h-3.5 w-3.5 text-[#C9A24B]", isExporting && "animate-bounce")} />
      <span>{isExporting ? "Exporting..." : label}</span>
    </button>
  );
}

