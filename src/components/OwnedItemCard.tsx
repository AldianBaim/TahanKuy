"use client";

import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  Package,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from "lucide-react";
import type { Item } from "@/types/item";
import {
  calculateCostPerUse,
  CATEGORY_STYLE_MAP,
  formatRupiah,
  getDaysSince,
} from "@/utils/format";
import { AnimatedNumber } from "@/components/AnimatedNumber";

interface OwnedItemCardProps {
  item: Item;
  staggerIndex?: number;
  onIncrementUsage: (item: Item) => void;
  onSelectDetail: (item: Item) => void;
}

export const OwnedItemCard = memo(function OwnedItemCard({
  item,
  staggerIndex = 0,
  onIncrementUsage,
  onSelectDetail,
}: OwnedItemCardProps) {
  const [popKey, setPopKey] = useState(0);
  const categoryStyle = CATEGORY_STYLE_MAP[item.category];
  const costPerUse = calculateCostPerUse(item.price, item.usage_count);
  const ownedDays = getDaysSince(item.purchased_at || item.created_at);
  const isDeclutterCandidate = ownedDays > 90 && item.usage_count <= 1;

  const handleUseClick = () => {
    setPopKey((prev) => prev + 1);
    onIncrementUsage(item);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(staggerIndex * 30, 180)}ms` }}
      className="clay-card clay-card-interactive clay-stagger-item flex flex-col justify-between p-4"
    >
      <div>
        {/* Image Frame */}
        <div className="relative mb-3.5">
          <div
            onClick={() => onSelectDetail(item)}
            className="clay-image-frame relative aspect-[4/3] w-full cursor-pointer bg-slate-100"
          >
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E0EFFF] to-[#EFE6FD] text-blue-700/70">
                <Package className="h-12 w-12" strokeWidth={2.5} />
                <span className="mt-1.5 text-xs font-bold">Tanpa Foto</span>
              </div>
            )}
          </div>

          {/* Category Badge */}
          <span
            className={`clay-badge absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] ${categoryStyle.bg} ${categoryStyle.text}`}
          >
            <span className={`h-2 w-2 rounded-full ${categoryStyle.dot}`} />
            {categoryStyle.short}
          </span>

          {/* Declutter Indicator if > 90 days & <= 1 use */}
          {isDeclutterCandidate && (
            <span
              title="Sudah > 90 hari dimiliki tapi jarang dipakai"
              className="clay-badge absolute top-2.5 right-2.5 bg-[#FDEBD3] px-2.5 py-1 text-[11px] text-amber-900"
            >
              Jarang Dipakai
            </span>
          )}
        </div>

        {/* Title & Storage Location */}
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onSelectDetail(item)}
            className="line-clamp-2 cursor-pointer text-base font-extrabold leading-snug text-slate-800 hover:text-blue-700"
          >
            {item.name}
          </h3>
          <button
            type="button"
            onClick={() => onSelectDetail(item)}
            title="Detail, edit, atau tandai terjual"
            className="clay-button h-8 w-8 shrink-0 rounded-xl p-0 text-slate-500 hover:text-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-500" strokeWidth={2.5} />
          <span className="truncate">
            {item.storage_location || "Lokasi belum dicatat"}
          </span>
        </div>

        {/* Price & Cost-per-Use Metric Box */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-2xl bg-[#F4F7FC] p-2.5 shadow-[inset_3px_3px_7px_rgba(174,174,192,0.22),inset_-3px_-3px_7px_rgba(255,255,255,0.9)]">
          <div>
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <Tag className="h-3 w-3" strokeWidth={2.5} />
              Harga Beli
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-slate-800 tabular-nums">
              {formatRupiah(item.price)}
            </div>
          </div>

          <div className="border-l border-slate-200/80 pl-2.5">
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-blue-500">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} />
              Cost / Use
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-blue-700 tabular-nums">
              <AnimatedNumber
                value={costPerUse}
                format={formatRupiah}
                durationMs={360}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions: Usage Count + Quick "+1 Dipakai" Bouncy Clay Button */}
      <div className="mt-4 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <motion.div
            key={`icon-${popKey}`}
            animate={
              popKey > 0
                ? { rotate: [0, -18, 18, 0], scale: [1, 1.18, 0.94, 1] }
                : undefined
            }
            transition={{ duration: 0.36, ease: "easeOut" }}
            className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#E0EFFF] text-blue-700 shadow-inner"
          >
            <Repeat className="h-3.5 w-3.5" strokeWidth={2.5} />
          </motion.div>
          <div>
            <motion.span
              key={`cnt-${popKey}`}
              animate={
                popKey > 0 ? { scale: [1, 1.32, 0.9, 1.06, 1] } : undefined
              }
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="inline-block tabular-nums text-sm font-black text-slate-800"
            >
              {item.usage_count}x
            </motion.span>{" "}
            <span className="font-semibold text-slate-500">dipakai</span>
          </div>
        </div>

        <div className="relative">
          <AnimatePresence>
            {popKey > 0 && (
              <motion.span
                key={popKey}
                initial={{ opacity: 1, y: 0, scale: 0.7 }}
                animate={{ opacity: 0, y: -28, scale: 1.15 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="pointer-events-none absolute -top-2 right-3 z-20 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black text-white shadow-md"
              >
                +1!
              </motion.span>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            onClick={handleUseClick}
            className="clay-button clay-button-blue-soft px-3.5 py-2 text-xs font-extrabold"
          >
            +1 Dipakai
          </motion.button>
        </div>
      </div>
    </article>
  );
});
