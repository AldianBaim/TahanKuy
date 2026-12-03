"use client";

import { useEffect, useMemo, useState } from "react";
import { Hourglass, Plus, ShieldAlert, Sparkles } from "lucide-react";
import type { Item } from "@/types/item";
import { WishlistItemCard } from "@/components/WishlistItemCard";
import {
  formatRupiah,
  formatWorkHours,
  getCooldownStatus,
} from "@/utils/format";

interface WishlistTabProps {
  wishlistItems: Item[];
  ownedItems: Item[];
  hourlyRate: number;
  onBuyItem: (item: Item) => void;
  onCancelSaveMoney: (item: Item) => void;
  onEditItem: (item: Item) => void;
  onDeleteItem: (item: Item) => void;
  onOpenAddWishlist: () => void;
}

export function WishlistTab({
  wishlistItems,
  ownedItems,
  hourlyRate,
  onBuyItem,
  onCancelSaveMoney,
  onEditItem,
  onDeleteItem,
  onOpenAddWishlist,
}: WishlistTabProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Perbarui countdown tiap 30 detik agar sisa waktu selalu akurat
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const ownedCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of ownedItems) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [ownedItems]);

  // Urutkan item yang sudah melewati masa tunggu di paling atas
  const sortedWishlist = useMemo(() => {
    return [...wishlistItems].sort((a, b) => {
      const aUnlocked = getCooldownStatus(
        a.created_at,
        a.unlock_date,
        a.cooldown_days,
        nowMs
      ).isUnlocked;
      const bUnlocked = getCooldownStatus(
        b.created_at,
        b.unlock_date,
        b.cooldown_days,
        nowMs
      ).isUnlocked;

      if (aUnlocked !== bUnlocked) return aUnlocked ? -1 : 1;
      const aTime = a.unlock_date ? new Date(a.unlock_date).getTime() : 0;
      const bTime = b.unlock_date ? new Date(b.unlock_date).getTime() : 0;
      return aTime - bTime;
    });
  }, [wishlistItems, nowMs]);

  const totalPendingPrice = useMemo(
    () => wishlistItems.reduce((sum, item) => sum + item.price, 0),
    [wishlistItems]
  );

  const readyCount = useMemo(
    () =>
      wishlistItems.filter(
        (item) =>
          getCooldownStatus(
            item.created_at,
            item.unlock_date,
            item.cooldown_days,
            nowMs
          ).isUnlocked
      ).length,
    [wishlistItems, nowMs]
  );

  return (
    <section className="space-y-5">
      {/* Cooling-off Overview Banner */}
      <div className="clay-card-peach p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-amber-600 shadow-[5px_5px_12px_rgba(196,138,72,0.25)]">
              <ShieldAlert className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg font-black text-amber-950 sm:text-xl">
                Ruang Masa Tunggu (Cooling-Off Zone)
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-amber-900/80 sm:text-sm">
                Tahan dulu keinginan belanja impulsif. Biarkan waktu menguji
                apakah kamu benar-benar membutuhkannya.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
            <div className="rounded-2xl bg-white/75 px-4 py-2.5 shadow-inner">
              <div className="text-[11px] font-bold text-amber-800/80">
                Total Potensi Pengeluaran
              </div>
              <div className="text-base font-black text-amber-950 tabular-nums">
                {formatRupiah(totalPendingPrice)}
              </div>
              <div className="text-[11px] font-bold text-amber-700 tabular-nums">
                ≈ {formatWorkHours(totalPendingPrice, hourlyRate)} jam kerja
              </div>
            </div>

            {readyCount > 0 && (
              <div className="clay-badge bg-emerald-600 px-3.5 py-2 text-xs text-white">
                <Sparkles className="h-4 w-4" strokeWidth={2.5} />
                <span className="tabular-nums font-extrabold">
                  {readyCount} Siap Diputuskan
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wishlist Cards Grid */}
      {sortedWishlist.length === 0 ? (
        <div className="clay-card flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FDEBD3] text-amber-700 shadow-[6px_6px_14px_rgba(196,138,72,0.22)]">
            <Hourglass className="h-8 w-8" strokeWidth={2.5} />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-slate-800">
            Ruang Masa Tunggu Masih Kosong
          </h3>
          <p className="mt-1.5 max-w-md text-sm font-medium text-slate-600">
            Lagi naksir barang di e-commerce atau toko? Masukkan ke sini dulu
            sebelum checkout supaya pikiran lebih jernih!
          </p>
          <button
            type="button"
            onClick={onOpenAddWishlist}
            className="clay-button clay-button-peach mt-5 px-5 py-3 text-sm"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Titip Barang di Masa Tunggu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sortedWishlist.map((item, idx) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              staggerIndex={idx}
              hourlyRate={hourlyRate}
              nowMs={nowMs}
              ownedInSameCategoryCount={
                ownedCountByCategory[item.category] || 0
              }
              onBuyItem={onBuyItem}
              onCancelSaveMoney={onCancelSaveMoney}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </div>
      )}
    </section>
  );
}
