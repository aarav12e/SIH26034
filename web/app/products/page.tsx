"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/api";
import { TableRowSkeleton } from "@/components/SkeletonLoader";
import { useState } from "react";
import { Search, Package, Barcode, Building2, Tag } from "lucide-react";
import Link from "next/link";

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: products, isLoading } = useQuery({
    queryKey: ["products", searchTerm],
    queryFn: () => fetchProducts(searchTerm || undefined),
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Search Inspected Products</h1>
          <p className="text-sm text-slate-500">
            Query previously scanned commodities by name, barcode number, or declared manufacturer.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search commodity, barcode, brand…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Products Table Card */}
      <div className="card overflow-hidden shadow-sm">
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
                  {products?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                          <Package size={16} />
                        </div>
                        <span>{p.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                        {p.barcode ? (
                          <span className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md text-slate-700 font-medium">
                            <Barcode size={14} className="text-slate-400" />
                            {p.barcode}
                          </span>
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
                          className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                        >
                          Audit History →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {(!products || products.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No products found matching your search query.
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
