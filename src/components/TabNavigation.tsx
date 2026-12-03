"use client";

import { motion } from "framer-motion";
import { Archive, Hourglass, PiggyBank, Plus } from "lucide-react";
import type { ActiveTab } from "@/types/item";

interface TabNavigationProps {
  variant: "desktop" | "mobile";
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onOpenAddModal?: () => void;
  ownedCount: number;
  wishlistCount: number;
  readyToDecideCount: number;
  savedCount: number;
}

const TABS: {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof Archive;
  activeBg: string;
  activeShadow: string;
  activeText: string;
  badgeBg: string;
}[] = [
  {
    id: "collection",
    label: "Koleksi Saya",
    shortLabel: "Koleksi",
    icon: Archive,
    activeBg: "bg-gradient-to-br from-[#e7f2ff] to-[#cfe4ff]",
    activeShadow:
      "shadow-[4px_4px_10px_rgba(105,149,204,0.28),inset_3px_3px_6px_rgba(255,255,255,0.9),inset_-3px_-3px_6px_rgba(105,149,204,0.22)]",
    activeText: "text-blue-900",
    badgeBg: "bg-blue-600 text-white",
  },
  {
    id: "wishlist",
    label: "Masa Tunggu",
    shortLabel: "Tunggu",
    icon: Hourglass,
    activeBg: "bg-gradient-to-br from-[#fff2e0] to-[#fce1be]",
    activeShadow:
      "shadow-[4px_4px_10px_rgba(196,138,72,0.28),inset_3px_3px_6px_rgba(255,255,255,0.9),inset_-3px_-3px_6px_rgba(196,138,72,0.2)]",
    activeText: "text-amber-950",
    badgeBg: "bg-amber-500 text-white",
  },
  {
    id: "evaluation",
    label: "Evaluasi & Hemat",
    shortLabel: "Evaluasi",
    icon: PiggyBank,
    activeBg: "bg-gradient-to-br from-[#e4faf1] to-[#c7f2df]",
    activeShadow:
      "shadow-[4px_4px_10px_rgba(74,160,126,0.28),inset_3px_3px_6px_rgba(255,255,255,0.9),inset_-3px_-3px_6px_rgba(74,160,126,0.2)]",
    activeText: "text-emerald-950",
    badgeBg: "bg-emerald-600 text-white",
  },
];

export function TabNavigation({
  variant,
  activeTab,
  onChangeTab,
  onOpenAddModal,
  ownedCount,
  wishlistCount,
  readyToDecideCount,
  savedCount,
}: TabNavigationProps) {
  const counts: Record<ActiveTab, number> = {
    collection: ownedCount,
    wishlist: wishlistCount,
    evaluation: savedCount,
  };

  const handleSelectTab = (tabId: ActiveTab) => {
    onChangeTab(tabId);
    if (
      variant === "mobile" &&
      typeof window !== "undefined" &&
      window.scrollY > 120
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // DESKTOP / TABLET: Top Clay Tab Bar (di bawah Header)
  if (variant === "desktop") {
    return (
      <nav
        aria-label="Navigasi utama TahanKuy"
        className="mx-auto mt-3 hidden max-w-7xl px-6 md:block lg:px-8"
      >
        <div className="clay-inset-tray grid grid-cols-3 gap-3 p-2.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            const count = counts[tab.id];

            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold transition-colors cursor-pointer ${
                  isActive
                    ? tab.activeText
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-clay-desktop-tab"
                    transition={{
                      type: "spring",
                      stiffness: 520,
                      damping: 36,
                      mass: 0.6,
                    }}
                    className={`absolute inset-0 rounded-2xl border border-white/80 ${tab.activeBg} ${tab.activeShadow}`}
                  />
                )}

                <span className="relative z-10 flex items-center gap-2">
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2.5} />
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      isActive
                        ? tab.badgeBg
                        : "bg-white/80 text-slate-600 shadow-inner"
                    }`}
                  >
                    {count}
                  </span>

                  {tab.id === "wishlist" && readyToDecideCount > 0 && (
                    <span
                      title={`${readyToDecideCount} barang siap diputuskan!`}
                      className="relative flex h-2.5 w-2.5"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                  )}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    );
  }

  // MOBILE ONLY: Floating Native-Style Clay Bottom Bar
  return (
    <nav
      aria-label="Navigasi bawah mobile TahanKuy"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 transform-gpu px-3 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-1.5 rounded-[2rem] border-[1.5px] border-white/90 bg-white/95 p-2 shadow-[0_14px_30px_rgba(148,163,184,0.38),0_-2px_12px_rgba(255,255,255,0.65),inset_4px_4px_9px_rgba(255,255,255,0.92),inset_-4px_-4px_9px_rgba(174,174,192,0.22)]">
        <div className="grid flex-1 grid-cols-3 gap-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            const count = counts[tab.id];

            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[1.35rem] px-2 py-2 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  isActive
                    ? tab.activeText
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-clay-mobile-tab"
                    transition={{
                      type: "spring",
                      stiffness: 520,
                      damping: 36,
                      mass: 0.6,
                    }}
                    className={`absolute inset-0 rounded-[1.35rem] border border-white/85 ${tab.activeBg} ${tab.activeShadow}`}
                  />
                )}

                <span className="relative z-10 flex items-center justify-center">
                  <Icon
                    className="h-5 w-5 shrink-0"
                    strokeWidth={isActive ? 2.6 : 2.3}
                  />

                  <span
                    className={`absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[9px] font-black tabular-nums ${
                      isActive
                        ? tab.badgeBg
                        : "bg-slate-200/90 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>

                  {tab.id === "wishlist" && readyToDecideCount > 0 && (
                    <span
                      title={`${readyToDecideCount} barang siap diputuskan!`}
                      className="absolute -top-1 -left-1.5 flex h-2.5 w-2.5"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                  )}
                </span>

                <span className="relative z-10 leading-tight">
                  {tab.shortLabel}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Tombol Cepat "+ Tambah" ala Native App di bottom bar mobile */}
        {onOpenAddModal && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenAddModal}
            aria-label="Tambah barang baru"
            title="Tambah barang baru"
            className="clay-button clay-button-primary flex h-12 w-12 shrink-0 rounded-[1.35rem] p-0"
          >
            <Plus className="h-6 w-6" strokeWidth={2.75} />
          </motion.button>
        )}
      </div>
    </nav>
  );
}
