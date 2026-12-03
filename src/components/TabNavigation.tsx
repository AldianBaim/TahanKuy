"use client";

import { motion } from "framer-motion";
import { Archive, Hourglass, PiggyBank } from "lucide-react";
import type { ActiveTab } from "@/types/item";

interface TabNavigationProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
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
      "shadow-[6px_6px_14px_rgba(105,149,204,0.28),inset_4px_4px_8px_rgba(255,255,255,0.9),inset_-4px_-4px_8px_rgba(105,149,204,0.24)]",
    activeText: "text-blue-900",
    badgeBg: "bg-blue-600 text-white",
  },
  {
    id: "wishlist",
    label: "Masa Tunggu",
    shortLabel: "Wishlist",
    icon: Hourglass,
    activeBg: "bg-gradient-to-br from-[#fff2e0] to-[#fce1be]",
    activeShadow:
      "shadow-[6px_6px_14px_rgba(196,138,72,0.28),inset_4px_4px_8px_rgba(255,255,255,0.9),inset_-4px_-4px_8px_rgba(196,138,72,0.22)]",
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
      "shadow-[6px_6px_14px_rgba(74,160,126,0.28),inset_4px_4px_8px_rgba(255,255,255,0.9),inset_-4px_-4px_8px_rgba(74,160,126,0.22)]",
    activeText: "text-emerald-950",
    badgeBg: "bg-emerald-600 text-white",
  },
];

export function TabNavigation({
  activeTab,
  onChangeTab,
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

  return (
    <nav aria-label="Navigasi utama TahanKuy" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-3">
      <div className="clay-inset-tray grid grid-cols-3 gap-2 p-2 sm:gap-3 sm:p-2.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const count = counts[tab.id];

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-extrabold transition-colors sm:px-5 sm:py-3.5 sm:text-sm cursor-pointer ${
                isActive ? tab.activeText : "text-slate-600 hover:text-slate-800"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-clay-tab"
                  transition={{
                    type: "spring",
                    stiffness: 520,
                    damping: 36,
                    mass: 0.6,
                  }}
                  className={`absolute inset-0 rounded-2xl border border-white/80 ${tab.activeBg} ${tab.activeShadow}`}
                />
              )}

              <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                <Icon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.5} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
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
