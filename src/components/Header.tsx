"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Plus,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import type { AuthUserSummary, UserSettings } from "@/types/item";
import { formatCompactRupiah, formatRupiah } from "@/utils/format";
import { AnimatedNumber } from "@/components/AnimatedNumber";

interface HeaderProps {
  user: AuthUserSummary;
  settings: UserSettings;
  savedMoneyTotal: number;
  ownedCount: number;
  wishlistCount: number;
  onOpenAddModal: () => void;
  onOpenSettingsModal: () => void;
}

export function Header({
  user,
  settings,
  savedMoneyTotal,
  ownedCount,
  wishlistCount,
  onOpenAddModal,
  onOpenSettingsModal,
}: HeaderProps) {
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <header className="sticky top-0 z-30 transform-gpu pt-3 pb-2 sm:pt-5 sm:pb-3">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="clay-card px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            {/* Brand & Identity */}
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: [-2, 4, -2, 0] }}
                transition={{ duration: 0.45 }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6098ff] to-[#447df0] text-white shadow-[6px_6px_14px_rgba(68,125,240,0.34),inset_3px_3px_7px_rgba(255,255,255,0.45),inset_-3px_-3px_7px_rgba(32,74,168,0.35)]"
              >
                <ShieldCheck className="h-6 w-6" strokeWidth={2.5} />
              </motion.div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-[var(--font-display)] text-xl font-black tracking-tight text-slate-800 sm:text-2xl">
                    TahanKuy
                  </h1>
                  <span
                    className={`clay-badge px-2.5 py-0.5 text-[11px] ${
                      user.isDemo
                        ? "bg-[#FDEBD3] text-amber-900"
                        : "bg-[#DDF6EC] text-emerald-900"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" strokeWidth={2.5} />
                    {user.isDemo ? "Mode Demo" : "Neon Live"}
                  </span>
                </div>
                <p className="hidden text-xs font-medium text-slate-500 sm:block">
                  Katalog Koleksi Pribadi & Anti-Impulse Wishlist
                </p>
              </div>
            </div>

            {/* Quick Summary Pills on Desktop */}
            <div className="hidden items-center gap-2.5 xl:flex">
              <motion.div
                key={`saved-${savedMoneyTotal}`}
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="clay-badge bg-[#DDF6EC] px-3.5 py-1.5 text-xs text-emerald-900"
              >
                <Wallet className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.5} />
                <span>Terselamatkan:</span>
                <AnimatedNumber
                  value={savedMoneyTotal}
                  format={formatCompactRupiah}
                  durationMs={520}
                  className="tabular-nums font-extrabold"
                />
              </motion.div>
              <div className="clay-badge bg-[#E0EFFF] px-3 py-1.5 text-xs text-blue-900">
                <span className="tabular-nums font-extrabold">{ownedCount}</span>
                <span>Koleksi</span>
                <span className="text-blue-400">•</span>
                <span className="tabular-nums font-extrabold">{wishlistCount}</span>
                <span>Ditahan</span>
              </div>
            </div>

            {/* Actions: Hourly Rate, Profile Badge, Primary Add Button */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Hourly Rate Setting Button */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onOpenSettingsModal}
                title="Atur nilai pendapatan per jam (hourly rate)"
                className="clay-button clay-button-peach-soft px-3 py-2 text-xs sm:px-3.5 sm:py-2.5 sm:text-sm"
              >
                <Clock className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={2.5} />
                <span className="hidden md:inline text-amber-800/80 font-semibold">
                  Jam Kerja:
                </span>
                <span className="tabular-nums font-extrabold text-amber-950">
                  {formatCompactRupiah(settings.hourly_rate)}/jam
                </span>
              </motion.button>

              {/* Round Clay Profile Badge */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={onOpenSettingsModal}
                title={`${user.name} (${user.email}) — Pengaturan & Akun`}
                className="clay-button flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE6FD] p-0 text-xs font-black text-purple-900 sm:h-11 sm:w-11"
              >
                {initials ? (
                  <span>{initials}</span>
                ) : (
                  <UserRound className="h-5 w-5" strokeWidth={2.5} />
                )}
              </motion.button>

              {/* Primary Puffy CTA: + Tambah Barang (Desktop/Tablet, di mobile tersedia di Bottom Bar) */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onOpenAddModal}
                className="clay-button clay-button-primary hidden px-4 py-2.5 text-sm md:inline-flex lg:px-5"
              >
                <Plus className="h-5 w-5" strokeWidth={2.75} />
                <span>Tambah Barang</span>
              </motion.button>
            </div>
          </div>

          {/* Mobile Quick Strip */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5 text-xs xl:hidden">
            <div className="flex items-center gap-1.5 text-emerald-800">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.5} />
              <span className="font-semibold">Terselamatkan:</span>
              <AnimatedNumber
                value={savedMoneyTotal}
                format={formatRupiah}
                durationMs={520}
                className="tabular-nums font-extrabold"
              />
            </div>
            <div className="text-[11px] font-bold text-slate-500 tabular-nums">
              {ownedCount} Koleksi · {wishlistCount} Masa Tunggu
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
