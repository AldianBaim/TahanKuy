import {
  createInitialSeedItems,
  DEFAULT_USER_SETTINGS,
  DEMO_USER_ID,
} from "@/lib/seed-data";
import type {
  AuthUserSummary,
  CreateItemInput,
  Item,
  UpdateItemInput,
  UserSettings,
} from "@/types/item";

const STORAGE_ITEMS_KEY = "tahankuy_demo_items_v1";
const STORAGE_SETTINGS_KEY = "tahankuy_demo_settings_v1";

function readDemoItems(): Item[] {
  if (typeof window === "undefined") return createInitialSeedItems();
  try {
    const raw = window.localStorage.getItem(STORAGE_ITEMS_KEY);
    if (!raw) {
      const seed = createInitialSeedItems();
      window.localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Item[];
    if (!Array.isArray(parsed)) return createInitialSeedItems();

    // Otomatis bersihkan filter SVG feDropShadow lama dari cache demo agar scroll ringan
    let migrated = false;
    const cleaned = parsed.map((item) => {
      if (
        item.image_url &&
        item.image_url.startsWith("data:image/svg+xml") &&
        item.image_url.includes("feDropShadow")
      ) {
        migrated = true;
        const decoded = decodeURIComponent(
          item.image_url.replace("data:image/svg+xml;utf8,", "")
        )
          .replace(/<filter[\s\S]*?<\/filter>/g, "")
          .replace(/\sfilter="url\(#s\)"/g, "");
        return {
          ...item,
          image_url: `data:image/svg+xml;utf8,${encodeURIComponent(decoded)}`,
        };
      }
      return item;
    });
    if (migrated) {
      writeDemoItems(cleaned);
    }
    return cleaned;
  } catch {
    return createInitialSeedItems();
  }
}

function writeDemoItems(items: Item[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn("Gagal menyimpan demo items ke localStorage:", err);
  }
}

function readDemoSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_USER_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_SETTINGS_KEY,
        JSON.stringify(DEFAULT_USER_SETTINGS)
      );
      return DEFAULT_USER_SETTINGS;
    }
    const parsed = JSON.parse(raw) as UserSettings;
    return {
      user_id: parsed.user_id || DEMO_USER_ID,
      hourly_rate: Number(parsed.hourly_rate) || 50000,
      default_cooldown_days: Number(parsed.default_cooldown_days) || 7,
    };
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

function writeDemoSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn("Gagal menyimpan pengaturan demo ke localStorage:", err);
  }
}

export function resetDemoData(): { items: Item[]; settings: UserSettings } {
  const items = createInitialSeedItems();
  const settings = { ...DEFAULT_USER_SETTINGS };
  writeDemoItems(items);
  writeDemoSettings(settings);
  return { items, settings };
}

export interface SessionInfo {
  neonConfigured: boolean;
  user: AuthUserSummary;
}

export async function getSessionInfo(): Promise<SessionInfo> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as {
        neonConfigured: boolean;
        user: AuthUserSummary | null;
      };
      if (data.user) {
        return {
          neonConfigured: data.neonConfigured,
          user: data.user,
        };
      }
      return {
        neonConfigured: data.neonConfigured,
        user: {
          id: DEMO_USER_ID,
          email: "demo@tahankuy.app",
          name: data.neonConfigured ? "Mode Demo (Belum Masuk)" : "Kolektor Bijak (Demo)",
          isDemo: true,
        },
      };
    }
  } catch (err) {
    console.warn("Fallback ke Mode Demo lokal:", err);
  }

  return {
    neonConfigured: false,
    user: {
      id: DEMO_USER_ID,
      email: "demo@tahankuy.app",
      name: "Kolektor Bijak (Demo)",
      isDemo: true,
    },
  };
}

export async function loginWithNeon(
  email: string,
  password: string
): Promise<AuthUserSummary> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as { user?: AuthUserSummary; error?: string };
  if (!res.ok || !data.user) {
    throw new Error(data.error || "Gagal masuk.");
  }
  return data.user;
}

export async function registerWithNeon(
  name: string,
  email: string,
  password: string
): Promise<AuthUserSummary> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = (await res.json()) as { user?: AuthUserSummary; error?: string };
  if (!res.ok || !data.user) {
    throw new Error(data.error || "Gagal mendaftar.");
  }
  return data.user;
}

export async function logoutFromNeon(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}

export async function fetchUserData(user: AuthUserSummary): Promise<{
  items: Item[];
  settings: UserSettings;
}> {
  if (user.isDemo) {
    return {
      items: readDemoItems(),
      settings: readDemoSettings(),
    };
  }

  const res = await fetch("/api/items", { cache: "no-store" });
  const data = (await res.json()) as {
    items?: Item[];
    settings?: UserSettings;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || "Gagal memuat data dari Neon.");
  }

  return {
    items: data.items || [],
    settings: data.settings || {
      user_id: user.id,
      hourly_rate: 50000,
      default_cooldown_days: 7,
    },
  };
}

export async function createItem(
  user: AuthUserSummary,
  input: CreateItemInput
): Promise<Item> {
  const nowIso = new Date().toISOString();
  const cooldownDays = input.cooldown_days ?? 7;
  const unlockDate =
    input.status === "wishlist"
      ? new Date(Date.now() + cooldownDays * 24 * 60 * 60 * 1000).toISOString()
      : null;
  const purchasedAt =
    input.status === "owned" ? input.purchased_at || nowIso : null;

  if (user.isDemo) {
    const newItem: Item = {
      id: `item-${crypto.randomUUID()}`,
      user_id: DEMO_USER_ID,
      name: input.name.trim(),
      category: input.category,
      price: Number(input.price),
      status: input.status,
      image_url: input.image_url ?? null,
      storage_location: input.storage_location?.trim() || null,
      reason_to_buy: input.reason_to_buy?.trim() || null,
      cooldown_days: cooldownDays,
      unlock_date: unlockDate,
      usage_count: 0,
      purchased_at: purchasedAt,
      created_at: nowIso,
    };
    const existing = readDemoItems();
    writeDemoItems([newItem, ...existing]);
    return newItem;
  }

  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as { item?: Item; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error || "Gagal menambahkan barang ke Neon.");
  }
  return data.item;
}

export async function updateItem(
  user: AuthUserSummary,
  itemId: string,
  patch: UpdateItemInput
): Promise<Item | null> {
  if (user.isDemo) {
    const existing = readDemoItems();
    let updatedItem: Item | null = null;
    const next = existing.map((item) => {
      if (item.id === itemId) {
        updatedItem = { ...item, ...patch };
        return updatedItem;
      }
      return item;
    });
    writeDemoItems(next);
    return updatedItem;
  }

  const res = await fetch(`/api/items/${encodeURIComponent(itemId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const data = (await res.json()) as { item?: Item; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error || "Gagal memperbarui barang.");
  }
  return data.item;
}

export async function deleteItem(
  user: AuthUserSummary,
  itemId: string
): Promise<void> {
  if (user.isDemo) {
    const existing = readDemoItems();
    writeDemoItems(existing.filter((item) => item.id !== itemId));
    return;
  }

  const res = await fetch(`/api/items/${encodeURIComponent(itemId)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Gagal menghapus barang.");
  }
}

export async function saveUserSettings(
  user: AuthUserSummary,
  nextSettings: Pick<UserSettings, "hourly_rate" | "default_cooldown_days">
): Promise<UserSettings> {
  const payload: UserSettings = {
    user_id: user.id,
    hourly_rate: Math.max(1000, Number(nextSettings.hourly_rate)),
    default_cooldown_days: Math.max(
      1,
      Math.min(365, Math.round(Number(nextSettings.default_cooldown_days)))
    ),
  };

  if (user.isDemo) {
    writeDemoSettings(payload);
    return payload;
  }

  const res = await fetch("/api/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nextSettings),
  });
  const data = (await res.json()) as {
    settings?: UserSettings;
    error?: string;
  };
  if (!res.ok || !data.settings) {
    throw new Error(data.error || "Gagal menyimpan pengaturan.");
  }
  return data.settings;
}

/**
 * Foto sudah dikompresi sisi klien (< 300KB WebP/JPEG via HTML5 Canvas)
 * dan disimpan langsung pada kolom image_url di Neon PostgreSQL tanpa butuh Storage terpisah.
 */
export async function prepareCompressedImageUrl(
  dataUrl: string
): Promise<string> {
  return dataUrl;
}
