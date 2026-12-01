"use client";

import React, { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchKey?: keyof T | ((item: T) => string);
  pageSize?: number;
  selectedIds?: string[];
  onSelectIds?: (ids: string[]) => void;
  getRowId?: (row: T) => string;
  actions?: React.ReactNode;
  emptyMessage?: string;
  isLoading?: boolean;
}

export function DataTable<T>({
  columns,
  data,
  searchPlaceholder = "Search records...",
  searchKey,
  pageSize = 20,
  selectedIds,
  onSelectIds,
  getRowId,
  actions,
  emptyMessage = "No records found.",
  isLoading = false,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();

    return data.filter((row: any) => {
      if (typeof searchKey === "function") {
        return searchKey(row).toLowerCase().includes(term);
      }
      if (searchKey && row[searchKey] !== undefined) {
        return String(row[searchKey]).toLowerCase().includes(term);
      }
      // General search across all row values
      return Object.values(row).some((val) =>
        String(val).toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm, searchKey]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;

    return [...filteredData].sort((a: any, b: any) => {
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      const result = valA < valB ? -1 : 1;
      return sortOrder === "asc" ? result : -result;
    });
  }, [filteredData, sortKey, sortOrder]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortOrder === "asc") {
        setSortOrder("desc");
      } else {
        setSortKey(null);
        setSortOrder("asc");
      }
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onSelectIds || !getRowId) return;
    if (e.target.checked) {
      const pageIds = paginatedData.map(getRowId);
      const combined = Array.from(new Set([...(selectedIds || []), ...pageIds]));
      onSelectIds(combined);
    } else {
      const pageIds = new Set(paginatedData.map(getRowId));
      onSelectIds((selectedIds || []).filter((id) => !pageIds.has(id)));
    }
  };

  const handleSelectRow = (id: string) => {
    if (!onSelectIds) return;
    const exists = selectedIds?.includes(id);
    if (exists) {
      onSelectIds((selectedIds || []).filter((item) => item !== id));
    } else {
      onSelectIds([...(selectedIds || []), id]);
    }
  };

  const isAllPageSelected =
    Boolean(
      getRowId &&
        paginatedData.length > 0 &&
        paginatedData.every((row) => selectedIds?.includes(getRowId(row)))
    );

  return (
    <div className="w-full space-y-3">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={searchPlaceholder}
            className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs text-[#0F2A1D] placeholder-slate-400 focus:border-[#0F2A1D] focus:bg-white focus:outline-none transition-colors"
          />
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {/* Table Surface */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200/80 bg-slate-50/90 text-slate-600">
            <tr>
              {onSelectIds && getRowId && (
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={isAllPageSelected}
                    onChange={handleSelectAll}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-[#0F2A1D] focus:ring-[#C9A24B]"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "px-4 py-3 font-semibold tracking-wider uppercase text-[11px] text-[#0F2A1D]/80",
                    col.className
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-[#C9A24B]"
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key ? (
                        sortOrder === "asc" ? (
                          <ArrowUp className="h-3 w-3 text-[#C9A24B]" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-[#C9A24B]" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-40" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E2D9]/60 text-gray-700">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectIds ? 1 : 0)}
                  className="py-12 text-center text-xs text-gray-500"
                >
                  <div className="inline-flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
                    <span>Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectIds ? 1 : 0)}
                  className="py-12 text-center text-xs text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row: any, idx) => {
                const rowId = getRowId ? getRowId(row) : String(idx);
                const isSelected = selectedIds?.includes(rowId);

                return (
                  <tr
                    key={rowId}
                    className={cn(
                      "transition-colors hover:bg-[#FAF7F2]/60",
                      isSelected && "bg-[#C9A24B]/5"
                    )}
                  >
                    {onSelectIds && getRowId && (
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(rowId)}
                          className="h-3.5 w-3.5 rounded border-gray-300 text-[#0F2A1D] focus:ring-[#C9A24B]"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className={cn("px-4 py-3", col.className)}>
                        {col.render ? col.render(row) : (row as any)[col.key] ?? "-"}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-2 px-1 text-xs text-gray-500 sm:flex-row">
        <div>
          Showing{" "}
          <span className="font-semibold text-[#0F2A1D]">
            {sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
          </span>{" "}
          to{" "}
          <span className="font-semibold text-[#0F2A1D]">
            {Math.min(currentPage * pageSize, sortedData.length)}
          </span>{" "}
          of <span className="font-semibold text-[#0F2A1D]">{sortedData.length}</span>{" "}
          entries
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-7 items-center justify-center rounded-md border border-[#E8E2D9] bg-white px-2 text-xs font-medium text-gray-600 disabled:opacity-40 hover:bg-[#FAF7F2]"
          >
            <ChevronLeft className="mr-0.5 h-3.5 w-3.5" /> Prev
          </button>

          <span className="px-2 text-xs font-medium text-[#0F2A1D]">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-7 items-center justify-center rounded-md border border-[#E8E2D9] bg-white px-2 text-xs font-medium text-gray-600 disabled:opacity-40 hover:bg-[#FAF7F2]"
          >
            Next <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

