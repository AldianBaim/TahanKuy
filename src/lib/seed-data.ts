import type { Item, UserSettings } from "@/types/item";

export const DEMO_USER_ID = "demo-user-tahankuy";

export const DEFAULT_USER_SETTINGS: UserSettings = {
  user_id: DEMO_USER_ID,
  hourly_rate: 75000,
  default_cooldown_days: 7,
};

function makeClayIllustration(
  bg1: string,
  bg2: string,
  accent: string,
  emoji: string,
  label: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="320" fill="url(#g)"/>
    <circle cx="96" cy="70" r="56" fill="#FFFFFF" fill-opacity="0.35"/>
    <circle cx="408" cy="260" r="76" fill="${accent}" fill-opacity="0.22"/>
    <rect x="172" y="76" width="150" height="150" rx="44" fill="#64748B" fill-opacity="0.14"/>
    <rect x="165" y="66" width="150" height="150" rx="44" fill="#FFFFFF" fill-opacity="0.92"/>
    <text x="240" y="160" text-anchor="middle" font-size="68" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
    <rect x="130" y="236" width="220" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.78"/>
    <text x="240" y="259" text-anchor="middle" font-size="14" font-weight="700" fill="#334155" font-family="system-ui, -apple-system, sans-serif">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createInitialSeedItems(): Item[] {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const hourMs = 60 * 60 * 1000;

  return [
    // === KOLEKSI SAYA (owned) ===
    {
      id: "item-owned-1",
      user_id: DEMO_USER_ID,
      name: "Keychron K2 Pro Mechanical Keyboard",
      category: "Elektronik & Gadget",
      price: 1650000,
      status: "owned",
      image_url: makeClayIllustration(
        "#E0EFFF",
        "#CFE3FF",
        "#60A5FA",
        "⌨️",
        "Setup Meja Kerja"
      ),
      storage_location: "Meja Kerja Utama",
      reason_to_buy: "Upgrade keyboard ergonomis untuk coding harian.",
      cooldown_days: 7,
      unlock_date: null,
      usage_count: 148,
      purchased_at: new Date(now - 210 * dayMs).toISOString(),
      created_at: new Date(now - 217 * dayMs).toISOString(),
    },
    {
      id: "item-owned-2",
      user_id: DEMO_USER_ID,
      name: "Sony WH-1000XM4 Wireless ANC",
      category: "Elektronik & Gadget",
      price: 3490000,
      status: "owned",
      image_url: makeClayIllustration(
        "#EFE6FD",
        "#DFD0FC",
        "#A78BFA",
        "🎧",
        "Audio & Fokus"
      ),
      storage_location: "Laci Meja Kerja Kiri",
      reason_to_buy: "Peredam bising saat WFC di kafe dan penerbangan.",
      cooldown_days: 14,
      unlock_date: null,
      usage_count: 96,
      purchased_at: new Date(now - 180 * dayMs).toISOString(),
      created_at: new Date(now - 194 * dayMs).toISOString(),
    },
    {
      id: "item-owned-3",
      user_id: DEMO_USER_ID,
      name: "Sepatu Lari Asics Novablast 4",
      category: "Fashion & Sepatu",
      price: 2199000,
      status: "owned",
      image_url: makeClayIllustration(
        "#DDF6EC",
        "#C5EEDF",
        "#34D399",
        "👟",
        "Lari Rutin"
      ),
      storage_location: "Rak Sepatu Pintu Depan",
      reason_to_buy: "Sepatu lari lama solnya sudah tipis.",
      cooldown_days: 7,
      unlock_date: null,
      usage_count: 64,
      purchased_at: new Date(now - 120 * dayMs).toISOString(),
      created_at: new Date(now - 127 * dayMs).toISOString(),
    },
    {
      id: "item-owned-4",
      user_id: DEMO_USER_ID,
      name: "Buku Atomic Habits (Hardcover)",
      category: "Buku & Media",
      price: 168000,
      status: "owned",
      image_url: makeClayIllustration(
        "#FDEBD3",
        "#FBD9B0",
        "#F59E0B",
        "📚",
        "Bacaan Pengembangan"
      ),
      storage_location: "Rak Buku Ruang Tamu",
      reason_to_buy: "Referensi membangun kebiasaan baik & finansial sehat.",
      cooldown_days: 3,
      unlock_date: null,
      usage_count: 28,
      purchased_at: new Date(now - 160 * dayMs).toISOString(),
      created_at: new Date(now - 163 * dayMs).toISOString(),
    },
    {
      id: "item-owned-5",
      user_id: DEMO_USER_ID,
      name: "AeroPress Coffee Maker + Grinder Manual",
      category: "Perkakas & Rumah",
      price: 890000,
      status: "owned",
      image_url: makeClayIllustration(
        "#FDEBD3",
        "#F8DFC1",
        "#FB923C",
        "☕",
        "Kopi Rumahan"
      ),
      storage_location: "Kabinet Dapur Atas",
      reason_to_buy: "Hemat beli kopi kafe tiap pagi.",
      cooldown_days: 7,
      unlock_date: null,
      usage_count: 112,
      purchased_at: new Date(now - 145 * dayMs).toISOString(),
      created_at: new Date(now - 152 * dayMs).toISOString(),
    },
    {
      id: "item-owned-6",
      user_id: DEMO_USER_ID,
      name: "Raket Padel Carbon Entry-Level",
      category: "Hobi & Olahraga",
      price: 1450000,
      status: "owned",
      image_url: makeClayIllustration(
        "#E0EFFF",
        "#D8E6FF",
        "#38BDF8",
        "🎾",
        "Hobi Musiman"
      ),
      storage_location: "Lemari Gudang Bawah",
      reason_to_buy: "Ikut-ikutan tren main padel bareng teman kantor.",
      cooldown_days: 3,
      unlock_date: null,
      usage_count: 1, // > 90 hari & usage <= 1 -> Kandidat Declutter!
      purchased_at: new Date(now - 135 * dayMs).toISOString(),
      created_at: new Date(now - 138 * dayMs).toISOString(),
    },
    {
      id: "item-owned-7",
      user_id: DEMO_USER_ID,
      name: "Smart Desk Lamp RGB Ambient",
      category: "Elektronik & Gadget",
      price: 420000,
      status: "owned",
      image_url: makeClayIllustration(
        "#EFE6FD",
        "#E5D8FC",
        "#8B5CF6",
        "💡",
        "Aksesoris Meja"
      ),
      storage_location: "Box Kardus Bawah Kasur",
      reason_to_buy: "Diskon flash sale tengah malam, kelihatan estetik.",
      cooldown_days: 3,
      unlock_date: null,
      usage_count: 0, // > 90 hari & usage 0 -> Kandidat Declutter!
      purchased_at: new Date(now - 110 * dayMs).toISOString(),
      created_at: new Date(now - 113 * dayMs).toISOString(),
    },

    // === MASA TUNGGU / ANTI-IMPULSE WISHLIST ===
    {
      id: "item-wish-1",
      user_id: DEMO_USER_ID,
      name: "Kindle Paperwhite 11th Gen (16GB)",
      category: "Buku & Media",
      price: 2350000,
      status: "wishlist",
      image_url: makeClayIllustration(
        "#DDF6EC",
        "#CBEFE0",
        "#10B981",
        "📖",
        "Siap Diputuskan!"
      ),
      storage_location: null,
      reason_to_buy:
        "Ingin baca ebook lebih nyaman di malam hari tanpa silau layar HP sebelum tidur.",
      cooldown_days: 14,
      // Sudah melewati unlock_date (siap diputuskan!)
      unlock_date: new Date(now - 8 * hourMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 15 * dayMs).toISOString(),
    },
    {
      id: "item-wish-2",
      user_id: DEMO_USER_ID,
      name: "iPad Air M2 11-inch Wi-Fi",
      category: "Elektronik & Gadget",
      price: 9499000,
      status: "wishlist",
      image_url: makeClayIllustration(
        "#FDEBD3",
        "#FCE0BA",
        "#F59E0B",
        "📱",
        "Sedang Ditahan"
      ),
      storage_location: null,
      reason_to_buy:
        "Katanya enak buat mencatat dan jadi layar kedua laptop, padahal laptop masih kencang.",
      cooldown_days: 30,
      // Terkunci ~18 hari 14 jam lagi
      unlock_date: new Date(now + 18 * dayMs + 14 * hourMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 11 * dayMs - 10 * hourMs).toISOString(),
    },
    {
      id: "item-wish-3",
      user_id: DEMO_USER_ID,
      name: "Jaket Windbreaker Waterproof Trail",
      category: "Fashion & Sepatu",
      price: 785000,
      status: "wishlist",
      image_url: makeClayIllustration(
        "#E0EFFF",
        "#D2E7FF",
        "#3B82F6",
        "🧥",
        "Masa Tunggu 7 Hari"
      ),
      storage_location: null,
      reason_to_buy:
        "Lagi musim hujan dan warnanya lucu pas lewat di FYP, cek dulu jaket di lemari.",
      cooldown_days: 7,
      // Terkunci 4 hari 9 jam lagi
      unlock_date: new Date(now + 4 * dayMs + 9 * hourMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 2 * dayMs - 15 * hourMs).toISOString(),
    },

    // === UANG TERSELAMATKAN / KUBURAN WISHLIST (saved_money) ===
    {
      id: "item-saved-1",
      user_id: DEMO_USER_ID,
      name: "Smartwatch Titanium Ultra Series",
      category: "Elektronik & Gadget",
      price: 4250000,
      status: "saved_money",
      image_url: makeClayIllustration(
        "#DDF6EC",
        "#C7F0DF",
        "#10B981",
        "⌚",
        "Berhasil Ditahan"
      ),
      storage_location: null,
      reason_to_buy:
        "Tergoda promo tanggal kembar. Setelah ditunggu 14 hari ternyata jam lama masih sangat akurat.",
      cooldown_days: 14,
      unlock_date: new Date(now - 25 * dayMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 40 * dayMs).toISOString(),
    },
    {
      id: "item-saved-2",
      user_id: DEMO_USER_ID,
      name: "Sneakers Limited Edition Collab",
      category: "Fashion & Sepatu",
      price: 1850000,
      status: "saved_money",
      image_url: makeClayIllustration(
        "#DDF6EC",
        "#CBEFE0",
        "#059669",
        "👟",
        "FOMO Terlewati"
      ),
      storage_location: null,
      reason_to_buy:
        "FOMO rilis terbatas. Setelah cooling-off 7 hari, sadar sudah punya 3 pasang sepatu layak pakai.",
      cooldown_days: 7,
      unlock_date: new Date(now - 10 * dayMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 18 * dayMs).toISOString(),
    },
    {
      id: "item-saved-3",
      user_id: DEMO_USER_ID,
      name: "Portable Espresso Machine Travel",
      category: "Perkakas & Rumah",
      price: 975000,
      status: "saved_money",
      image_url: makeClayIllustration(
        "#DDF6EC",
        "#C3EEDD",
        "#10B981",
        "🥤",
        "Hemat Banget"
      ),
      storage_location: null,
      reason_to_buy:
        "Sudah punya AeroPress di rumah yang jauh lebih mudah dibersihkan saat bepergian.",
      cooldown_days: 7,
      unlock_date: new Date(now - 5 * dayMs).toISOString(),
      usage_count: 0,
      purchased_at: null,
      created_at: new Date(now - 12 * dayMs).toISOString(),
    },
  ];
}
