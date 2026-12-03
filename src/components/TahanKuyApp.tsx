"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import {
  createItem,
  deleteItem,
  fetchUserData,
  getSessionInfo,
  prepareCompressedImageUrl,
  resetDemoData,
  saveUserSettings,
  updateItem,
} from "@/lib/data-service";
import { DEFAULT_USER_SETTINGS, DEMO_USER_ID } from "@/lib/seed-data";
import type {
  ActiveTab,
  AuthUserSummary,
  CreateItemInput,
  Item,
  UpdateItemInput,
  UserSettings,
} from "@/types/item";
import type { CompressedImageResult } from "@/utils/image-compression";
import { formatRupiah, getCooldownStatus } from "@/utils/format";
import { Header } from "@/components/Header";
import { TabNavigation } from "@/components/TabNavigation";
import { CollectionTab } from "@/components/CollectionTab";
import { WishlistTab } from "@/components/WishlistTab";
import { EvaluationTab } from "@/components/EvaluationTab";
import { AddItemModal } from "@/components/AddItemModal";
import { SettingsModal } from "@/components/SettingsModal";
import { ItemDetailModal } from "@/components/ItemDetailModal";
import { ConfettiBurst } from "@/components/ConfettiBurst";

interface ToastMessage {
  id: number;
  text: string;
  tone: "mint" | "blue" | "peach";
}

export function TahanKuyApp() {
  const [user, setUser] = useState<AuthUserSummary>({
    id: DEMO_USER_ID,
    email: "demo@tahankuy.app",
    name: "Kolektor Bijak (Demo)",
    isDemo: true,
  });
  const [neonConfigured, setNeonConfigured] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<ActiveTab>("collection");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalDefaultStatus, setAddModalDefaultStatus] = useState<
    "owned" | "wishlist"
  >("wishlist");
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [selectedOwnedItem, setSelectedOwnedItem] = useState<Item | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "mint") => {
      const id = Date.now();
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3600);
    },
    []
  );

  // Load initial data (Neon jika login, atau Demo Mode lokal)
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const sessionInfo = await getSessionInfo();
        const data = await fetchUserData(sessionInfo.user);
        if (!active) return;
        setNeonConfigured(sessionInfo.neonConfigured);
        setUser(sessionInfo.user);
        setItems(data.items);
        setSettings(data.settings);
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthChanged = useCallback(
    async (nextUser: AuthUserSummary | null) => {
      setIsLoading(true);
      try {
        const resolvedUser: AuthUserSummary = nextUser || {
          id: DEMO_USER_ID,
          email: "demo@tahankuy.app",
          name: neonConfigured
            ? "Mode Demo (Belum Masuk)"
            : "Kolektor Bijak (Demo)",
          isDemo: true,
        };
        const data = await fetchUserData(resolvedUser);
        setUser(resolvedUser);
        setItems(data.items);
        setSettings(data.settings);
      } catch (err) {
        console.error("Gagal menyinkronkan data akun:", err);
        showToast("Gagal memuat data dari Neon.", "peach");
      } finally {
        setIsLoading(false);
      }
    },
    [neonConfigured, showToast]
  );

  const ownedItems = useMemo(
    () => items.filter((item) => item.status === "owned"),
    [items]
  );
  const wishlistItems = useMemo(
    () => items.filter((item) => item.status === "wishlist"),
    [items]
  );
  const savedMoneyItems = useMemo(
    () => items.filter((item) => item.status === "saved_money"),
    [items]
  );
  const soldItems = useMemo(
    () => items.filter((item) => item.status === "sold"),
    [items]
  );

  const savedMoneyTotal = useMemo(
    () => savedMoneyItems.reduce((sum, item) => sum + item.price, 0),
    [savedMoneyItems]
  );

  const readyToDecideCount = useMemo(
    () =>
      wishlistItems.filter(
        (item) =>
          getCooldownStatus(
            item.created_at,
            item.unlock_date,
            item.cooldown_days
          ).isUnlocked
      ).length,
    [wishlistItems]
  );

  // Optimistic "+1 Dipakai"
  const handleIncrementUsage = useCallback(
    async (item: Item) => {
      const nextCount = item.usage_count + 1;
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, usage_count: nextCount } : it
        )
      );
      try {
        await updateItem(user, item.id, { usage_count: nextCount });
      } catch {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, usage_count: item.usage_count } : it
          )
        );
        showToast("Gagal memperbarui jumlah pemakaian.", "peach");
      }
    },
    [user, showToast]
  );

  // Tambah barang baru (Wishlist atau Koleksi)
  const handleCreateItem = useCallback(
    async (
      input: CreateItemInput,
      compressedImage: CompressedImageResult | null
    ) => {
      let imageUrl: string | null = null;
      if (compressedImage) {
        imageUrl = await prepareCompressedImageUrl(compressedImage.dataUrl);
      }

      const created = await createItem(user, {
        ...input,
        image_url: imageUrl,
      });

      setItems((prev) => [created, ...prev]);

      if (created.status === "wishlist") {
        setActiveTab("wishlist");
        showToast(
          `Berhasil dikunci ${created.cooldown_days} hari di Masa Tunggu!`,
          "peach"
        );
      } else {
        setActiveTab("collection");
        showToast(
          `"${created.name}" ditambahkan ke Koleksi Saya.`,
          "blue"
        );
      }
    },
    [user, showToast]
  );

  // Wishlist unlocked -> Jadi Beli -> Pindah ke Koleksi
  const handleBuyWishlistItem = useCallback(
    async (item: Item) => {
      const purchasedAt = new Date().toISOString();
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? { ...it, status: "owned", purchased_at: purchasedAt }
            : it
        )
      );
      try {
        await updateItem(user, item.id, {
          status: "owned",
          purchased_at: purchasedAt,
        });
        showToast(
          `"${item.name}" resmi masuk Koleksi Saya. Rawat & pakai optimal ya!`,
          "blue"
        );
      } catch {
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? item : it))
        );
        showToast("Gagal memindahkan barang ke koleksi.", "peach");
      }
    },
    [user, showToast]
  );

  // Wishlist -> Batal Beli -> Selamatkan Uang
  const handleCancelSaveMoney = useCallback(
    async (item: Item) => {
      setConfettiKey((prev) => prev + 1);
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, status: "saved_money" } : it
        )
      );
      try {
        await updateItem(user, item.id, { status: "saved_money" });
        showToast(
          `Mantap! ${formatRupiah(item.price)} berhasil diselamatkan dari belanja impulsif!`,
          "mint"
        );
      } catch {
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? item : it))
        );
        showToast("Gagal memperbarui status barang.", "peach");
      }
    },
    [user, showToast]
  );

  // Kembalikan dari Kuburan Wishlist ke Masa Tunggu
  const handleRestoreFromGraveyard = useCallback(
    async (item: Item) => {
      const unlockDate = new Date(
        Date.now() + Math.max(item.cooldown_days, 3) * 24 * 60 * 60 * 1000
      ).toISOString();
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? { ...it, status: "wishlist", unlock_date: unlockDate }
            : it
        )
      );
      try {
        await updateItem(user, item.id, {
          status: "wishlist",
          unlock_date: unlockDate,
        });
        showToast(
          `"${item.name}" dikembalikan ke Masa Tunggu.`,
          "peach"
        );
      } catch {
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? item : it))
        );
      }
    },
    [user, showToast]
  );

  // Pindah barang dimiliki ke Terjual / Dihibahkan
  const handleMarkAsSold = useCallback(
    async (item: Item) => {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, status: "sold" } : it))
      );
      try {
        await updateItem(user, item.id, { status: "sold" });
        showToast(
          `"${item.name}" dipindahkan ke arsip Terjual/Dihibahkan.`,
          "blue"
        );
      } catch {
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? item : it))
        );
      }
    },
    [user, showToast]
  );

  // Update detail item dimiliki
  const handleUpdateItem = useCallback(
    async (itemId: string, patch: UpdateItemInput) => {
      const updated = await updateItem(user, itemId, patch);
      if (updated) {
        setItems((prev) =>
          prev.map((it) => (it.id === itemId ? updated : it))
        );
        showToast("Detail barang berhasil diperbarui.", "blue");
      }
    },
    [user, showToast]
  );

  // Hapus permanen
  const handleDeleteItem = useCallback(
    async (item: Item) => {
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      try {
        await deleteItem(user, item.id);
        showToast(`"${item.name}" dihapus.`, "peach");
      } catch {
        setItems((prev) => [item, ...prev]);
        showToast("Gagal menghapus barang.", "peach");
      }
    },
    [user, showToast]
  );

  // Simpan pengaturan hourly_rate & default_cooldown_days
  const handleSaveSettings = useCallback(
    async (
      next: Pick<UserSettings, "hourly_rate" | "default_cooldown_days">
    ) => {
      const saved = await saveUserSettings(user, next);
      setSettings(saved);
      showToast(
        `Nilai jam kerja diperbarui ke ${formatRupiah(saved.hourly_rate)}/jam.`,
        "mint"
      );
    },
    [user, showToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetDemoData();
    setItems(fresh.items);
    setSettings(fresh.settings);
    showToast("Data demo berhasil dikembalikan ke kondisi awal.", "blue");
  }, [showToast]);

  const openAddModalWithStatus = (defaultStatus: "owned" | "wishlist") => {
    setAddModalDefaultStatus(defaultStatus);
    setAddModalOpen(true);
  };

  return (
    <div className="min-h-screen pb-28 md:pb-16">
      <Header
        user={user}
        settings={settings}
        savedMoneyTotal={savedMoneyTotal}
        ownedCount={ownedItems.length}
        wishlistCount={wishlistItems.length}
        onOpenAddModal={() =>
          openAddModalWithStatus(
            activeTab === "collection" ? "owned" : "wishlist"
          )
        }
        onOpenSettingsModal={() => setSettingsModalOpen(true)}
      />

      {/* Desktop / Tablet Top Tab Bar */}
      <TabNavigation
        variant="desktop"
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        ownedCount={ownedItems.length}
        wishlistCount={wishlistItems.length}
        readyToDecideCount={readyToDecideCount}
        savedCount={savedMoneyItems.length}
      />

      <main className="mx-auto mt-3 max-w-7xl px-4 sm:px-6 md:mt-5 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="clay-card h-80 animate-pulse p-5"
              >
                <div className="h-40 rounded-2xl bg-slate-200/70" />
                <div className="mt-4 h-4 w-3/4 rounded-full bg-slate-200/70" />
                <div className="mt-2 h-3 w-1/2 rounded-full bg-slate-200/60" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {activeTab === "collection" && (
              <CollectionTab
                items={ownedItems}
                onIncrementUsage={handleIncrementUsage}
                onSelectDetail={setSelectedOwnedItem}
                onOpenAddOwned={() => openAddModalWithStatus("owned")}
              />
            )}

            {activeTab === "wishlist" && (
              <WishlistTab
                wishlistItems={wishlistItems}
                ownedItems={ownedItems}
                hourlyRate={settings.hourly_rate}
                onBuyItem={handleBuyWishlistItem}
                onCancelSaveMoney={handleCancelSaveMoney}
                onEditItem={setSelectedOwnedItem}
                onDeleteItem={handleDeleteItem}
                onOpenAddWishlist={() => openAddModalWithStatus("wishlist")}
              />
            )}

            {activeTab === "evaluation" && (
              <EvaluationTab
                ownedItems={ownedItems}
                savedMoneyItems={savedMoneyItems}
                soldItems={soldItems}
                hourlyRate={settings.hourly_rate}
                onMarkAsSold={handleMarkAsSold}
                onIncrementUsage={handleIncrementUsage}
                onRestoreFromGraveyard={handleRestoreFromGraveyard}
              />
            )}
          </motion.div>
        )}
      </main>

      {/* Modals */}
      <AddItemModal
        isOpen={addModalOpen}
        defaultStatus={addModalDefaultStatus}
        defaultCooldownDays={settings.default_cooldown_days}
        hourlyRate={settings.hourly_rate}
        ownedItems={ownedItems}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleCreateItem}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        user={user}
        neonConfigured={neonConfigured}
        settings={settings}
        onClose={() => setSettingsModalOpen(false)}
        onSaveSettings={handleSaveSettings}
        onAuthChanged={handleAuthChanged}
        onResetDemoData={handleResetDemo}
        onNotify={(msg) => showToast(msg, "blue")}
      />

      <ItemDetailModal
        item={selectedOwnedItem}
        onClose={() => setSelectedOwnedItem(null)}
        onUpdate={handleUpdateItem}
        onMarkAsSold={handleMarkAsSold}
        onDelete={handleDeleteItem}
      />

      <ConfettiBurst triggerKey={confettiKey} />

      {/* Mobile Only: Native-Style Floating Bottom Navigation Bar */}
      <TabNavigation
        variant="mobile"
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenAddModal={() =>
          openAddModalWithStatus(
            activeTab === "collection" ? "owned" : "wishlist"
          )
        }
        ownedCount={ownedItems.length}
        wishlistCount={wishlistItems.length}
        readyToDecideCount={readyToDecideCount}
        savedCount={savedMoneyItems.length}
      />

      {/* Clay Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="fixed right-4 bottom-24 left-4 z-50 mx-auto flex max-w-md justify-center md:right-6 md:bottom-6 md:left-auto"
          >
            <div
              className={`flex items-center gap-2.5 px-5 py-3.5 text-xs font-extrabold sm:text-sm ${
                toast.tone === "mint"
                  ? "clay-card-mint text-emerald-950"
                  : toast.tone === "peach"
                    ? "clay-card-peach text-amber-950"
                    : "clay-card-blue text-blue-950"
              }`}
            >
              {toast.tone === "mint" ? (
                <Sparkles
                  className="h-5 w-5 shrink-0 text-emerald-600"
                  strokeWidth={2.5}
                />
              ) : (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-blue-600"
                  strokeWidth={2.5}
                />
              )}
              <span>{toast.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
