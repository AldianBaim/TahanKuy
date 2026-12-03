"use client";

import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Hourglass,
  Lock,
  MessageSquareQuote,
  Package,
  PiggyBank,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Item } from "@/types/item";
import {
  CATEGORY_STYLE_MAP,
  formatRupiah,
  formatWorkHours,
  getCooldownStatus,
} from "@/utils/format";

interface WishlistItemCardProps {
  item: Item;
  staggerIndex?: number;
  hourlyRate: number;
  nowMs: number;
  ownedInSameCategoryCount: number;
  onBuyItem: (item: Item) => void;
  onCancelSaveMoney: (item: Item) => void;
  onEditItem: (item: Item) => void;
  onDeleteItem: (item: Item) => void;
}

export const WishlistItemCard = memo(function WishlistItemCard({
  item,
  staggerIndex = 0,
  hourlyRate,
  nowMs,
  ownedInSameCategoryCount,
  onBuyItem,
  onCancelSaveMoney,
  onEditItem,
  onDeleteItem,
}: WishlistItemCardProps) {
  const [lockShakeKey, setLockShakeKey] = useState(0);
  const [showLockHint, setShowLockHint] = useState(false);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const handleLockedClick = () => {
    setLockShakeKey((prev) => prev + 1);
    setShowLockHint(true);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setShowLockHint(false);
    }, 2200);
  };

  const cooldown = getCooldownStatus(
    item.created_at,
    item.unlock_date,
    item.cooldown_days,
    nowMs
  );
  const categoryStyle = CATEGORY_STYLE_MAP[item.category];
  const workHoursText = formatWorkHours(item.price, hourlyRate);

  return (
    <article
      style={{ animationDelay: `${Math.min(staggerIndex * 35, 180)}ms` }}
      className={`clay-stagger-item flex flex-col justify-between p-5 ${
        cooldown.isUnlocked ? "clay-card-mint" : "clay-card"
      }`}
    >
      <div>
        {/* Top Status Ribbon */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span
            className={`clay-badge px-3 py-1 text-[11px] ${
              cooldown.isUnlocked
                ? "clay-float-gentle bg-emerald-600 text-white"
                : "bg-[#FDEBD3] text-amber-900"
            }`}
          >
            {cooldown.isUnlocked ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                Siap Diputuskan!
              </>
            ) : (
              <>
                <Hourglass
                  className="clay-hourglass-alive h-3.5 w-3.5"
                  strokeWidth={2.5}
                />
                Masa Tunggu {item.cooldown_days} Hari
              </>
            )}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`clay-badge px-2.5 py-1 text-[11px] ${categoryStyle.bg} ${categoryStyle.text}`}
            >
              {categoryStyle.short}
            </span>
            <button
              type="button"
              onClick={() => onEditItem(item)}
              title="Edit detail atau ganti foto"
              className="clay-button h-7 w-7 rounded-xl p-0 text-slate-500 hover:text-blue-700"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => onDeleteItem(item)}
              title="Hapus dari wishlist"
              className="clay-button h-7 w-7 rounded-xl p-0 text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Thumbnail + Info Header */}
        <div className="flex gap-3.5">
          <div className="clay-image-frame h-20 w-20 shrink-0 bg-slate-100 sm:h-24 sm:w-24">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#FDEBD3] text-amber-700">
                <Package className="h-8 w-8" strokeWidth={2.5} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-800">
              {item.name}
            </h3>
            <div className="mt-1 text-lg font-black text-slate-900 tabular-nums">
              {formatRupiah(item.price)}
            </div>

            {/* Work Hours Equivalent */}
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-2.5 py-1 text-xs font-extrabold text-amber-900 shadow-inner">
              <Clock className="h-3.5 w-3.5 text-amber-600" strokeWidth={2.5} />
              <span className="tabular-nums">Setara {workHoursText} kerja</span>
            </div>
          </div>
        </div>

        {/* Overlap Reminder if user already owns items in same category */}
        {ownedInSameCategoryCount > 0 && (
          <div className="mt-3 rounded-2xl bg-[#FDEBD3]/80 px-3 py-2 text-xs font-bold text-amber-950 shadow-inner">
            <Sparkles
              className="mr-1.5 inline h-3.5 w-3.5 text-amber-600"
              strokeWidth={2.5}
            />
            Info: Kamu sudah punya{" "}
            <span className="tabular-nums font-black">
              {ownedInSameCategoryCount}
            </span>{" "}
            barang di kategori {item.category}.
          </div>
        )}

        {/* Reason to Buy Quote */}
        {item.reason_to_buy && (
          <div className="mt-3 rounded-2xl bg-white/75 p-3 text-xs leading-relaxed text-slate-600 shadow-[inset_3px_3px_7px_rgba(174,174,192,0.2),inset_-3px_-3px_7px_rgba(255,255,255,0.85)]">
            <div className="mb-1 flex items-center gap-1 text-[11px] font-extrabold text-slate-500">
              <MessageSquareQuote className="h-3.5 w-3.5" strokeWidth={2.5} />
              Alasan ingin membeli:
            </div>
            <p className="font-medium italic text-slate-700">
              &ldquo;{item.reason_to_buy}&rdquo;
            </p>
          </div>
        )}

        {/* Thick 3D Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
            <span
              className={
                cooldown.isUnlocked ? "text-emerald-800" : "text-amber-900"
              }
            >
              {cooldown.isUnlocked
                ? "Cooling-off 100% terlewati"
                : cooldown.remainingLabel}
            </span>
            <span className="tabular-nums text-slate-600">
              {cooldown.progressPercent}%
            </span>
          </div>

          <div className="clay-progress-track">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: cooldown.progressPercent / 100 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              style={{ transformOrigin: "0% 50%" }}
              className={
                cooldown.isUnlocked
                  ? "clay-progress-fill-mint"
                  : "clay-progress-fill-peach"
              }
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-col gap-2.5">
        {cooldown.isUnlocked ? (
          <>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onBuyItem(item)}
              className="clay-button clay-button-primary w-full px-4 py-3 text-xs sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={2.5} />
              Jadi Beli → Pindah ke Koleksi
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onCancelSaveMoney(item)}
              className="clay-button clay-button-mint w-full px-4 py-3 text-xs sm:text-sm"
            >
              <PiggyBank className="h-4 w-4" strokeWidth={2.5} />
              Batal Beli → Selamatkan Uang
            </motion.button>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <motion.button
                key={`lock-${lockShakeKey}`}
                type="button"
                aria-disabled="true"
                onClick={handleLockedClick}
                animate={
                  lockShakeKey > 0
                    ? { x: [0, -7, 7, -5, 5, -2, 0] }
                    : undefined
                }
                transition={{ duration: 0.42, ease: "easeInOut" }}
                className="clay-button clay-button-locked w-full px-4 py-3 text-xs sm:text-sm"
              >
                <motion.span
                  animate={
                    lockShakeKey > 0
                      ? { rotate: [0, -18, 18, -12, 12, 0] }
                      : undefined
                  }
                  transition={{ duration: 0.42 }}
                  className="inline-flex shrink-0"
                >
                  <Lock className="h-4 w-4" strokeWidth={2.5} />
                </motion.span>
                <span className="truncate">{cooldown.remainingLabel}</span>
              </motion.button>

              <AnimatePresence>
                {showLockHint && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="text-center text-[11px] font-bold text-amber-800"
                  >
                    Sabar dulu ya, masa tunggu belum selesai!
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onCancelSaveMoney(item)}
              className="clay-button clay-button-mint w-full px-4 py-3 text-xs sm:text-sm"
            >
              <PiggyBank className="h-4 w-4" strokeWidth={2.5} />
              Batal Beli (Selamatkan Uang)
            </motion.button>
          </>
        )}
      </div>
    </article>
  );
});
