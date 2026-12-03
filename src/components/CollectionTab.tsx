"use client";

import { useMemo, useState } from "react";
import { Archive, Plus, Search, X } from "lucide-react";
import { ITEM_CATEGORIES, type Item, type ItemCategory } from "@/types/item";
import { OwnedItemCard } from "@/components/OwnedItemCard";
import { formatRupiah } from "@/utils/format";

interface CollectionTabProps {
  items: Item[];
  onIncrementUsage: (item: Item) => void;
  onSelectDetail: (item: Item) => void;
  onOpenAddOwned: () => void;
}

export function CollectionTab({
  items,
  onIncrementUsage,
  onSelectDetail,
  onOpenAddOwned,
}: CollectionTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ItemCategory | "Semua"
  >("Semua");

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: items.length };
    for (const cat of ITEM_CATEGORIES) {
      map[cat] = 0;
    }
    for (const item of items) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.storage_location || "").toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [items, searchQuery, selectedCategory]);

  const totalFilteredValue = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.price, 0),
    [filteredItems]
  );

  return (
    <section className="space-y-5">
      {/* Search & Category Filter Clay Panel */}
      <div className="clay-card p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Inset Clay Search Bar */}
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari barang atau lokasi (mis. Laci Meja, Sepatu)..."
              className="clay-input py-3 pr-10 pl-11 text-sm font-semibold"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            )}
          </div>

          {/* Mini Summary Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
            <div className="clay-badge bg-[#E0EFFF] px-3.5 py-2 text-xs text-blue-900">
              <span>Menampilkan</span>
              <strong className="tabular-nums">{filteredItems.length}</strong>
              <span>barang</span>
              <span className="text-blue-400">•</span>
              <strong className="tabular-nums">
                {formatRupiah(totalFilteredValue)}
              </strong>
            </div>
          </div>
        </div>

        {/* Puffy Clay Category Pills */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1.5 pt-0.5">
          {(["Semua", ...ITEM_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`clay-pill shrink-0 px-3.5 py-2 text-xs ${
                  isActive ? "clay-pill-active" : ""
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {categoryCounts[cat] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="clay-card-blue flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/85 text-blue-600 shadow-[6px_6px_14px_rgba(105,149,204,0.28)]">
            <Archive className="h-8 w-8" strokeWidth={2.5} />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-slate-800">
            {items.length === 0
              ? "Belum ada koleksi yang dicatat"
              : "Tidak ada barang yang cocok"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm font-medium text-slate-600">
            {items.length === 0
              ? "Catat barang yang sudah kamu miliki agar tidak kalap membeli barang serupa dua kali."
              : "Coba ubah kata kunci pencarian atau pilih kategori lainnya."}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={onOpenAddOwned}
              className="clay-button clay-button-primary mt-5 px-5 py-3 text-sm"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Catat Barang Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, idx) => (
            <OwnedItemCard
              key={item.id}
              item={item}
              staggerIndex={idx}
              onIncrementUsage={onIncrementUsage}
              onSelectDetail={onSelectDetail}
            />
          ))}
        </div>
      )}
    </section>
  );
}
