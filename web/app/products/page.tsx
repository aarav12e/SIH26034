"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/api";
import { TableRowSkeleton, CardSkeleton } from "@/components/SkeletonLoader";
import { useState, useMemo } from "react";
import {
  Search,
  Package,
  Barcode,
  Building2,
  Tag,
  X,
  Copy,
  Check,
  Filter,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { useToast } from "@/components/Toast";

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [copiedBarcode, setCopiedBarcode] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: rawProducts, isLoading } = useQuery({
    queryKey: ["products", searchTerm],
    queryFn: () => fetchProducts(searchTerm || undefined),
  });

  const categories = useMemo(() => {
    if (!rawProducts) return ["all"];
    const cats = new Set<string>();
    rawProducts.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return ["all", ...Array.from(cats)];
  }, [rawProducts]);

  const filteredProducts = useMemo(() => {
    if (!rawProducts) return [];
    if (selectedCategory === "all") return rawProducts;
    return rawProducts.filter((p) => p.category === selectedCategory);
  }, [rawProducts, selectedCategory]);

  const handleCopyBarcode = (barcode: string) => {
    navigator.clipboard.writeText(barcode);
    setCopiedBarcode(barcode);
    toast({
      type: "success",
      title: "Barcode Copied",
      message: `Copied ${barcode} to clipboard`,
    });
    setTimeout(() => setCopiedBarcode(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-100 border border-forest-300 text-forest-850 text-xs font-bold mb-2">
            <Package size={14} /> Packaged Commodities Registry
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Search Inspected Products</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Query previously scanned commodities by name, barcode number, or declared manufacturer.
          </p>
        </div>

        {/* Live Search Bar */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            className="input pl-10 pr-9 w-full text-xs sm:text-sm"
            placeholder="Search commodity, barcode, brand…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition-colors"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills & Total Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {categories.map((cat) => {
            const count =
              cat === "all"
                ? rawProducts?.length ?? 0
                : rawProducts?.filter((p) => p.category === cat).length ?? 0;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={clsx(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer active:scale-95",
                  isSelected
                    ? "bg-forest-800 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <span className="capitalize">{cat === "all" ? "All Categories" : cat}</span>
                <span
                  className={clsx(
                    "text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold",
                    isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-slate-900">{filteredProducts.length}</strong> commodities
        </span>
      </div>

      {/* MOBILE CARDS VIEW (< md) */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
            <CardSkeleton lines={3} />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="card p-8 text-center bg-white space-y-2">
            <Package size={32} className="mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No products matched</p>
            <p className="text-xs text-slate-400">Try adjusting your search or category filter.</p>
            {(searchTerm || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                }}
                className="mt-2 text-xs font-bold text-forest-750 underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              className="card p-4 space-y-3 bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-forest-50 text-forest-750 flex items-center justify-center shrink-0">
                    <Package size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{p.name}</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 mt-0.5">
                      <Tag size={10} className="text-slate-400" />
                      {p.category || "Pre-Packaged Goods"}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/inspections?search=${encodeURIComponent(p.barcode || p.name)}`}
                  className="p-1.5 rounded-lg bg-forest-50 text-forest-750 hover:bg-forest-100 transition-colors shrink-0"
                  title="View Audit Ledger"
                >
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Manufacturer</span>
                  <p className="text-xs text-slate-700 truncate font-medium">
                    {p.manufacturer_declared || "Standard Manufacturer"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Barcode</span>
                  {p.barcode ? (
                    <button
                      type="button"
                      onClick={() => handleCopyBarcode(p.barcode!)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      {copiedBarcode === p.barcode ? (
                        <Check size={11} className="text-emerald-600" />
                      ) : (
                        <Copy size={11} className="text-slate-400" />
                      )}
                      <span className="truncate max-w-[100px]">{p.barcode}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">None</span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/inspections?search=${encodeURIComponent(p.barcode || p.name)}`}
                  className="text-xs font-bold text-forest-750 hover:text-forest-900 inline-flex items-center gap-1"
                >
                  Inspect Audit Records →
                </Link>
                {p.barcode && (
                  <button
                    type="button"
                    onClick={() => handleCopyBarcode(p.barcode!)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Copy Barcode
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE VIEW (>= md) */}
      <div className="hidden md:block card overflow-hidden shadow-xs border border-slate-200/90">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100 bg-slate-50/70">
                <th className="px-6 py-3.5 font-semibold">Commodity Name</th>
                <th className="px-6 py-3.5 font-semibold">Barcode / EAN</th>
                <th className="px-6 py-3.5 font-semibold">Declared Manufacturer / Packer</th>
                <th className="px-6 py-3.5 font-semibold">Category</th>
                <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : (
                <>
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-forest-50 text-forest-750 flex items-center justify-center shrink-0">
                          <Package size={16} />
                        </div>
                        <span>{p.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                        {p.barcode ? (
                          <button
                            type="button"
                            onClick={() => handleCopyBarcode(p.barcode!)}
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md text-slate-700 font-medium transition-colors cursor-pointer"
                            title="Click to copy barcode"
                          >
                            {copiedBarcode === p.barcode ? (
                              <Check size={13} className="text-emerald-600" />
                            ) : (
                              <Barcode size={13} className="text-slate-400" />
                            )}
                            <span>{p.barcode}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 italic">No barcode</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Building2 size={14} className="text-slate-400 shrink-0" />
                          <span className="truncate max-w-xs">{p.manufacturer_declared || "Standard Manufacturer"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          <Tag size={11} className="text-slate-400" />
                          {p.category || "Pre-Packaged Goods"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/inspections?search=${encodeURIComponent(p.barcode || p.name)}`}
                          className="text-xs font-bold text-forest-750 hover:text-forest-900 hover:underline inline-flex items-center gap-1"
                        >
                          Audit History →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No commodities found matching &quot;{searchTerm}&quot;
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
