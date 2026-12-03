import type { ItemCategory } from "@/types/item";

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatCompactRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000_000) {
    return `Rp ${(safe / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (safe >= 1_000_000) {
    return `Rp ${(safe / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  if (safe >= 1_000) {
    return `Rp ${Math.round(safe / 1_000)} rb`;
  }
  return formatRupiah(safe);
}

export function calculateWorkHours(price: number, hourlyRate: number): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  const safeRate = hourlyRate > 0 ? hourlyRate : 50000;
  return price / safeRate;
}

export function formatWorkHours(price: number, hourlyRate: number): string {
  const hours = calculateWorkHours(price, hourlyRate);
  if (hours === 0) return "0 jam";
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `${mins} menit`;
  }
  if (hours >= 100) {
    return `${Math.round(hours).toLocaleString("id-ID")} jam`;
  }
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded.toLocaleString("id-ID")} jam`;
}

export function calculateCostPerUse(price: number, usageCount: number): number {
  return price / Math.max(usageCount, 1);
}

export function getSuggestedCooldownDays(price: number): number {
  if (price >= 5_000_000) return 30;
  if (price >= 1_500_000) return 14;
  if (price >= 350_000) return 7;
  return 3;
}

export function getDaysSince(isoDate: string | null | undefined): number {
  if (!isoDate) return 0;
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return 0;
  return Math.max(0, Math.floor((Date.now() - time) / (1000 * 60 * 60 * 24)));
}

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "-";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export interface CooldownStatus {
  isUnlocked: boolean;
  progressPercent: number;
  remainingMs: number;
  remainingLabel: string;
  remainingShortLabel: string;
}

export function getCooldownStatus(
  createdAt: string,
  unlockDate: string | null,
  cooldownDays: number,
  nowMs: number = Date.now()
): CooldownStatus {
  if (!unlockDate) {
    return {
      isUnlocked: true,
      progressPercent: 100,
      remainingMs: 0,
      remainingLabel: "Masa tunggu selesai",
      remainingShortLabel: "Siap diputuskan",
    };
  }

  const unlockMs = new Date(unlockDate).getTime();
  const createdMs = new Date(createdAt).getTime();
  const fallbackTotalMs = Math.max(cooldownDays, 1) * 24 * 60 * 60 * 1000;
  const totalMs =
    !Number.isNaN(createdMs) && unlockMs > createdMs
      ? unlockMs - createdMs
      : fallbackTotalMs;

  const remainingMs = Math.max(0, unlockMs - nowMs);
  const isUnlocked = remainingMs <= 0;

  if (isUnlocked) {
    return {
      isUnlocked: true,
      progressPercent: 100,
      remainingMs: 0,
      remainingLabel: "Masa tunggu selesai — siap diputuskan!",
      remainingShortLabel: "Terbuka",
    };
  }

  const elapsedMs = Math.max(0, totalMs - remainingMs);
  const progressPercent = Math.min(
    99,
    Math.max(4, Math.round((elapsedMs / totalMs) * 100))
  );

  const totalMinutes = Math.ceil(remainingMs / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  let remainingShortLabel = "";
  if (days > 0) {
    remainingShortLabel = `${days} hari ${hours} jam`;
  } else if (hours > 0) {
    remainingShortLabel = `${hours} jam ${minutes} menit`;
  } else {
    remainingShortLabel = `${Math.max(1, minutes)} menit`;
  }

  return {
    isUnlocked: false,
    progressPercent,
    remainingMs,
    remainingLabel: `Terkunci ${remainingShortLabel} lagi`,
    remainingShortLabel,
  };
}

export const CATEGORY_STYLE_MAP: Record<
  ItemCategory,
  { bg: string; text: string; dot: string; short: string }
> = {
  "Elektronik & Gadget": {
    bg: "bg-[#E0EFFF]",
    text: "text-blue-800",
    dot: "bg-blue-500",
    short: "Gadget",
  },
  "Buku & Media": {
    bg: "bg-[#FDEBD3]",
    text: "text-amber-900",
    dot: "bg-amber-500",
    short: "Buku",
  },
  "Hobi & Olahraga": {
    bg: "bg-[#DDF6EC]",
    text: "text-emerald-900",
    dot: "bg-emerald-500",
    short: "Hobi",
  },
  "Fashion & Sepatu": {
    bg: "bg-[#EFE6FD]",
    text: "text-purple-900",
    dot: "bg-purple-500",
    short: "Fashion",
  },
  "Perkakas & Rumah": {
    bg: "bg-[#FFE9DF]",
    text: "text-orange-900",
    dot: "bg-orange-500",
    short: "Rumah",
  },
  Otomotif: {
    bg: "bg-[#FDE2E7]",
    text: "text-rose-900",
    dot: "bg-rose-500",
    short: "Otomotif",
  },
  Lainnya: {
    bg: "bg-slate-200/80",
    text: "text-slate-700",
    dot: "bg-slate-500",
    short: "Lainnya",
  },
};
