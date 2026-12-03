"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Archive,
  Award,
  Clock,
  Ghost,
  PackageCheck,
  PiggyBank,
  RotateCcw,
  Sparkles,
  Tag,
  TrendingDown,
  Wallet,
} from "lucide-react";
import type { Item } from "@/types/item";
import {
  calculateCostPerUse,
  CATEGORY_STYLE_MAP,
  formatRupiah,
  formatShortDate,
  formatWorkHours,
  getDaysSince,
} from "@/utils/format";
import { AnimatedNumber } from "@/components/AnimatedNumber";

interface EvaluationTabProps {
  ownedItems: Item[];
  savedMoneyItems: Item[];
  soldItems: Item[];
  hourlyRate: number;
  onMarkAsSold: (item: Item) => void;
  onIncrementUsage: (item: Item) => void;
  onRestoreFromGraveyard: (item: Item) => void;
}

export function EvaluationTab({
  ownedItems,
  savedMoneyItems,
  soldItems,
  hourlyRate,
  onMarkAsSold,
  onIncrementUsage,
  onRestoreFromGraveyard,
}: EvaluationTabProps) {
  const totalSavedMoney = useMemo(
    () => savedMoneyItems.reduce((sum, item) => sum + item.price, 0),
    [savedMoneyItems]
  );

  const totalOwnedValue = useMemo(
    () => ownedItems.reduce((sum, item) => sum + item.price, 0),
    [ownedItems]
  );

  const totalUsagesLogged = useMemo(
    () => ownedItems.reduce((sum, item) => sum + item.usage_count, 0),
    [ownedItems]
  );

  // Top 3 Best Value: Cost-per-Use terendah (hanya yang sudah dipakai >= 1x atau fallback semua)
  const topBestValue = useMemo(() => {
    const withUsage = ownedItems.filter((item) => item.usage_count > 0);
    const pool = withUsage.length > 0 ? withUsage : ownedItems;
    return [...pool]
      .sort(
        (a, b) =>
          calculateCostPerUse(a.price, a.usage_count) -
          calculateCostPerUse(b.price, b.usage_count)
      )
      .slice(0, 3);
  }, [ownedItems]);

  // Kandidat Declutter: status 'owned', disimpan > 90 hari, usage_count 0 atau 1
  const declutterCandidates = useMemo(() => {
    return ownedItems
      .filter((item) => {
        const days = getDaysSince(item.purchased_at || item.created_at);
        return days > 90 && item.usage_count <= 1;
      })
      .sort(
        (a, b) =>
          getDaysSince(b.purchased_at || b.created_at) -
          getDaysSince(a.purchased_at || a.created_at)
      );
  }, [ownedItems]);

  const rankBadges = [
    "bg-amber-400 text-amber-950",
    "bg-slate-300 text-slate-800",
    "bg-orange-300 text-orange-950",
  ];

  return (
    <section className="space-y-6">
      {/* HERO METRIC CARD (Mint Clay Highlight) */}
      <div className="clay-card-mint relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.55)_0%,transparent_70%)]" />
        <div className="pointer-events-none absolute -bottom-14 left-1/3 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(110,231,183,0.35)_0%,transparent_70%)]" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="clay-badge bg-white/80 px-3.5 py-1.5 text-xs text-emerald-800">
              <PiggyBank className="h-4 w-4 text-emerald-600" strokeWidth={2.5} />
              Kemenangan Anti-Impulsif
            </div>

            <h2 className="max-w-2xl text-lg font-extrabold text-emerald-950 sm:text-xl">
              Total Uang Berhasil Diselamatkan dari Belanja Impulsif
            </h2>

            <div className="font-[var(--font-display)] text-4xl font-black tracking-tight text-emerald-900 tabular-nums sm:text-5xl">
              <AnimatedNumber
                value={totalSavedMoney}
                format={formatRupiah}
                durationMs={700}
                animateOnMount
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-bold text-emerald-900/85 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-white/75 px-3 py-1.5 shadow-inner">
                <Clock className="h-4 w-4 text-emerald-600" strokeWidth={2.5} />
                Menghemat{" "}
                <strong className="tabular-nums">
                  {formatWorkHours(totalSavedMoney, hourlyRate)}
                </strong>{" "}
                waktu kerjamu
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-white/75 px-3 py-1.5 shadow-inner">
                <Sparkles className="h-4 w-4 text-emerald-600" strokeWidth={2.5} />
                <strong className="tabular-nums">{savedMoneyItems.length}</strong>{" "}
                godaan berhasil ditahan
              </span>
            </div>
          </div>

          {/* Right Highlight Asset Mini-Cards */}
          <div className="grid grid-cols-2 gap-3 lg:w-80 lg:shrink-0">
            <div className="rounded-3xl bg-white/80 p-4 shadow-[6px_6px_14px_rgba(74,160,126,0.18),inset_3px_3px_6px_rgba(255,255,255,0.9)]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <Wallet className="h-3.5 w-3.5 text-blue-600" strokeWidth={2.5} />
                Total Aset Koleksi
              </div>
              <div className="mt-1.5 text-base font-black text-slate-800 tabular-nums sm:text-lg">
                <AnimatedNumber
                  value={totalOwnedValue}
                  format={formatRupiah}
                  durationMs={580}
                  animateOnMount
                />
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-slate-500 tabular-nums">
                {ownedItems.length} barang dimiliki
              </div>
            </div>

            <div className="rounded-3xl bg-white/80 p-4 shadow-[6px_6px_14px_rgba(74,160,126,0.18),inset_3px_3px_6px_rgba(255,255,255,0.9)]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <Archive className="h-3.5 w-3.5 text-purple-600" strokeWidth={2.5} />
                Total Pemakaian
              </div>
              <div className="mt-1.5 text-base font-black text-slate-800 tabular-nums sm:text-lg">
                {totalUsagesLogged.toLocaleString("id-ID")}x
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
                tercatat di katalog
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN STATS: TOP 3 BEST VALUE & KANDIDAT DECLUTTER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* TOP 3 BEST VALUE */}
        <div className="clay-card-blue p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/85 text-blue-600 shadow-[5px_5px_12px_rgba(105,149,204,0.25)]">
                <Award className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-800 sm:text-lg">
                  Top 3 Best Value
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Cost-per-Use paling rendah & paling optimal dipakai
                </p>
              </div>
            </div>
            <TrendingDown className="h-5 w-5 text-blue-500" strokeWidth={2.5} />
          </div>

          {topBestValue.length === 0 ? (
            <div className="rounded-2xl bg-white/70 p-6 text-center text-sm font-semibold text-slate-500">
              Belum ada barang koleksi untuk dihitung nilai Best Value-nya.
            </div>
          ) : (
            <div className="space-y-3">
              {topBestValue.map((item, idx) => {
                const cpu = calculateCostPerUse(item.price, item.usage_count);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/85 p-3.5 shadow-[5px_5px_12px_rgba(105,149,204,0.18),inset_2px_2px_5px_rgba(255,255,255,0.9)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-sm ${
                          rankBadges[idx] || "bg-slate-200 text-slate-700"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-slate-800">
                          {item.name}
                        </div>
                        <div className="text-xs font-semibold text-slate-500 tabular-nums">
                          Dipakai {item.usage_count}x · Beli{" "}
                          {formatRupiah(item.price)}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-[10px] font-bold uppercase text-blue-500">
                        Cost / Use
                      </div>
                      <div className="text-sm font-black text-blue-700 tabular-nums">
                        {formatRupiah(cpu)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* KANDIDAT DECLUTTER (> 90 hari & usage <= 1) */}
        <div className="clay-card-peach p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/85 text-amber-600 shadow-[5px_5px_12px_rgba(196,138,72,0.25)]">
                <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-black text-amber-950 sm:text-lg">
                  Kandidat Declutter
                </h3>
                <p className="text-xs font-semibold text-amber-900/75">
                  Disimpan &gt; 90 hari tapi baru dipakai 0–1 kali
                </p>
              </div>
            </div>
            <span className="clay-badge bg-white/80 px-2.5 py-1 text-xs font-black text-amber-900 tabular-nums">
              {declutterCandidates.length} barang
            </span>
          </div>

          {declutterCandidates.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl bg-white/75 p-6 text-center">
              <PackageCheck
                className="h-8 w-8 text-emerald-600"
                strokeWidth={2.5}
              />
              <p className="mt-2 text-sm font-extrabold text-slate-700">
                Keren! Semua barang koleksimu terpakai aktif.
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Tidak ada barang menganggur lebih dari 90 hari.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {declutterCandidates.map((item) => {
                const daysOwned = getDaysSince(
                  item.purchased_at || item.created_at
                );
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl bg-white/85 p-3.5 shadow-[5px_5px_12px_rgba(196,138,72,0.18),inset_2px_2px_5px_rgba(255,255,255,0.9)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-slate-800">
                        {item.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                        <span className="text-amber-700">
                          {daysOwned} hari disimpan
                        </span>
                        <span>•</span>
                        <span>Dipakai {item.usage_count}x</span>
                        <span>•</span>
                        <span>{formatRupiah(item.price)}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onIncrementUsage(item)}
                        className="clay-button clay-button-blue-soft px-3 py-1.5 text-xs"
                      >
                        Pakai (+1)
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkAsSold(item)}
                        className="clay-button clay-button-danger px-3 py-1.5 text-xs"
                      >
                        Jual / Hibah
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* KUBURAN WISHLIST (Daftar Barang Batal Beli / Saved Money) */}
      <div className="clay-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DDF6EC] text-emerald-700 shadow-inner">
              <Ghost className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-800 sm:text-lg">
                Kuburan Wishlist (Berhasil Ditahan)
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Daftar barang yang urung dibeli — bukti nyata kamu menang lawan
                impulsif!
              </p>
            </div>
          </div>

          <span className="clay-badge bg-[#DDF6EC] px-3 py-1.5 text-xs font-extrabold text-emerald-900 tabular-nums">
            {savedMoneyItems.length} barang · {formatRupiah(totalSavedMoney)}
          </span>
        </div>

        {savedMoneyItems.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm font-semibold text-slate-500">
            Belum ada barang di Kuburan Wishlist. Saat kamu menekan &ldquo;Batal
            Beli&rdquo; di Tab Masa Tunggu, barang akan tercatat di sini!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {savedMoneyItems.map((item, idx) => {
              const catStyle = CATEGORY_STYLE_MAP[item.category];
              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 180)}ms` }}
                  className="clay-stagger-item flex flex-col justify-between rounded-2xl bg-[#F4FBF7] p-4 shadow-[inset_3px_3px_7px_rgba(74,160,126,0.16),inset_-3px_-3px_7px_rgba(255,255,255,0.92)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`clay-badge px-2.5 py-0.5 text-[10px] ${catStyle.bg} ${catStyle.text}`}
                      >
                        {catStyle.short}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">
                        {formatShortDate(item.created_at)}
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-extrabold text-slate-800 line-through decoration-emerald-500/70 decoration-2">
                      {item.name}
                    </h4>

                    <div className="mt-1 flex items-center gap-1.5 text-base font-black text-emerald-700 tabular-nums">
                      <span>+{formatRupiah(item.price)}</span>
                      <span className="text-[11px] font-bold text-emerald-600/80">
                        terselamatkan
                      </span>
                    </div>

                    {item.reason_to_buy && (
                      <p className="mt-2 line-clamp-2 text-xs font-medium italic text-slate-600">
                        &ldquo;{item.reason_to_buy}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex justify-end border-t border-emerald-200/60 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onRestoreFromGraveyard(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" strokeWidth={2.5} />
                      Kembalikan ke Masa Tunggu
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ARSIP TERJUAL / DIHIBAHKAN (jika ada) */}
      {soldItems.length > 0 && (
        <div className="clay-card-lavender p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Tag className="h-5 w-5 text-purple-700" strokeWidth={2.5} />
              <h3 className="text-base font-black text-purple-950">
                Arsip Terjual / Dihibahkan ({soldItems.length})
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {soldItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-white/80 px-4 py-3 text-xs font-bold text-slate-700"
              >
                <div className="min-w-0">
                  <div className="truncate font-extrabold text-slate-800">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {item.category} · Dipakai {item.usage_count}x
                  </div>
                </div>
                <span className="shrink-0 tabular-nums text-purple-800">
                  {formatRupiah(item.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
