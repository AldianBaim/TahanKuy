export const ITEM_CATEGORIES = [
  "Elektronik & Gadget",
  "Buku & Media",
  "Hobi & Olahraga",
  "Fashion & Sepatu",
  "Perkakas & Rumah",
  "Otomotif",
  "Lainnya",
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export type ItemStatus = "owned" | "wishlist" | "saved_money" | "sold";

export interface Item {
  id: string;
  user_id: string;
  name: string;
  category: ItemCategory;
  price: number;
  status: ItemStatus;
  image_url: string | null;
  storage_location: string | null;
  reason_to_buy: string | null;
  cooldown_days: number;
  unlock_date: string | null;
  usage_count: number;
  purchased_at: string | null;
  created_at: string;
}

export interface UserSettings {
  user_id: string;
  hourly_rate: number;
  default_cooldown_days: number;
}

export interface CreateItemInput {
  name: string;
  category: ItemCategory;
  price: number;
  status: "owned" | "wishlist";
  image_url?: string | null;
  storage_location?: string | null;
  reason_to_buy?: string | null;
  cooldown_days?: number;
  purchased_at?: string | null;
}

export interface UpdateItemInput {
  name?: string;
  category?: ItemCategory;
  price?: number;
  status?: ItemStatus;
  image_url?: string | null;
  storage_location?: string | null;
  reason_to_buy?: string | null;
  cooldown_days?: number;
  unlock_date?: string | null;
  usage_count?: number;
  purchased_at?: string | null;
}

export type ActiveTab = "collection" | "wishlist" | "evaluation";

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  isDemo: boolean;
}
