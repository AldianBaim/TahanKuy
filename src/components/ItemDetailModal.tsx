"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Camera,
  ImagePlus,
  Loader2,
  MapPin,
  MessageSquareQuote,
  Package,
  Repeat,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  ITEM_CATEGORIES,
  type Item,
  type ItemCategory,
  type UpdateItemInput,
} from "@/types/item";
import {
  calculateCostPerUse,
  CATEGORY_STYLE_MAP,
  formatRupiah,
  formatShortDate,
  getDaysSince,
} from "@/utils/format";
import {
  compressImageClientSide,
  type CompressedImageResult,
} from "@/utils/image-compression";

interface ItemDetailModalProps {
  item: Item | null;
  onClose: () => void;
  onUpdate: (itemId: string, patch: UpdateItemInput) => Promise<void>;
  onMarkAsSold: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export function ItemDetailModal({
  item,
  onClose,
  onUpdate,
  onMarkAsSold,
  onDelete,
}: ItemDetailModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ItemCategory>("Elektronik & Gadget");
  const [priceText, setPriceText] = useState("");
  const [location, setLocation] = useState("");
  const [reasonToBuy, setReasonToBuy] = useState("");

  // State foto: undefined = tidak diubah, string = foto baru, null = hapus foto
  const [pendingImageUrl, setPendingImageUrl] = useState<
    string | null | undefined
  >(undefined);
  const [compressionInfo, setCompressionInfo] =
    useState<CompressedImageResult | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (item) {
      setName(item.name);
      setCategory(item.category);
      setPriceText(Math.round(item.price).toLocaleString("id-ID"));
      setLocation(item.storage_location || "");
      setReasonToBuy(item.reason_to_buy || "");
      setPendingImageUrl(undefined);
      setCompressionInfo(null);
      setImageError(null);
    }
  }, [item]);

  if (!item) return null;

  const isOwned = item.status === "owned";
  const isWishlist = item.status === "wishlist";
  const catStyle = CATEGORY_STYLE_MAP[category];
  const numericPrice = Number(priceText.replace(/[^\d]/g, "")) || 0;
  const costPerUse = calculateCostPerUse(
    numericPrice > 0 ? numericPrice : item.price,
    item.usage_count
  );
  const ownedDays = getDaysSince(item.purchased_at || item.created_at);

  const displayedImageUrl =
    pendingImageUrl !== undefined ? pendingImageUrl : item.image_url;

  const handlePriceInput = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) {
      setPriceText("");
      return;
    }
    setPriceText(Number(digits).toLocaleString("id-ID"));
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    // Reset input supaya file yang sama tetap bisa dipilih ulang
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Mohon pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    setImageError(null);
    setIsCompressing(true);
    try {
      const result = await compressImageClientSide(file);
      setCompressionInfo(result);
      setPendingImageUrl(result.dataUrl);
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Gagal mengompresi gambar."
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || numericPrice <= 0) return;

    setSaving(true);
    setImageError(null);
    try {
      const patch: UpdateItemInput = {
        name: name.trim(),
        category,
        price: numericPrice,
      };

      if (isOwned) {
        patch.storage_location = location.trim() || null;
      }
      if (isWishlist) {
        patch.reason_to_buy = reasonToBuy.trim() || null;
      }
      if (pendingImageUrl !== undefined) {
        patch.image_url = pendingImageUrl;
      }

      await onUpdate(item.id, patch);
      onClose();
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Gagal menyimpan perubahan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 48, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 36, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="clay-card relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] rounded-b-none px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-[1.75rem] sm:p-7"
        >
          {/* Mobile Bottom Sheet Handle */}
          <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-slate-300/80 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <span
              className={`clay-badge px-3 py-1 text-xs ${catStyle.bg} ${catStyle.text}`}
            >
              {category}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail"
              className="clay-button h-9 w-9 rounded-full p-0 text-slate-500"
            >
              <X className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </div>

          {/* Preview Foto + Aksi Ganti/Upload Foto */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            <div className="w-full shrink-0 sm:w-40">
              <div
                onClick={() => !isCompressing && fileInputRef.current?.click()}
                title="Klik untuk mengganti foto barang"
                className="clay-image-frame group relative aspect-[4/3] w-full cursor-pointer bg-slate-100 sm:h-32"
              >
                {displayedImageUrl ? (
                  <img
                    src={displayedImageUrl}
                    alt={name || item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#E0EFFF] text-blue-600">
                    <Package className="h-9 w-9" strokeWidth={2.5} />
                    <span className="mt-1 text-[11px] font-bold">
                      Tanpa Foto
                    </span>
                  </div>
                )}

                {/* Overlay tombol kamera saat hover / kompresi */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center bg-slate-900/45 text-white transition-opacity ${
                    isCompressing
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {isCompressing ? (
                    <>
                      <Loader2
                        className="h-6 w-6 animate-spin"
                        strokeWidth={2.5}
                      />
                      <span className="mt-1 text-[11px] font-bold">
                        Mengompres...
                      </span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-6 w-6" strokeWidth={2.5} />
                      <span className="mt-1 text-[11px] font-bold">
                        Ganti Foto
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Tombol eksplisit Upload / Hapus Foto */}
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isCompressing}
                  onClick={() => fileInputRef.current?.click()}
                  className="clay-button clay-button-blue-soft flex-1 px-2.5 py-1.5 text-[11px]"
                >
                  <ImagePlus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {displayedImageUrl ? "Ganti Foto" : "Upload Foto"}
                </button>

                {pendingImageUrl !== undefined ? (
                  <button
                    type="button"
                    title="Batalkan perubahan foto"
                    onClick={() => {
                      setPendingImageUrl(undefined);
                      setCompressionInfo(null);
                      setImageError(null);
                    }}
                    className="clay-button h-8 w-8 shrink-0 rounded-xl p-0 text-slate-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                ) : (
                  displayedImageUrl && (
                    <button
                      type="button"
                      title="Hapus foto barang"
                      onClick={() => {
                        setPendingImageUrl(null);
                        setCompressionInfo(null);
                      }}
                      className="clay-button clay-button-danger h-8 w-8 shrink-0 rounded-xl p-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="text-xl font-black text-slate-900 tabular-nums">
                {formatRupiah(numericPrice > 0 ? numericPrice : item.price)}
              </div>

              {isOwned && (
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="clay-badge bg-[#E0EFFF] px-2.5 py-1 text-blue-900 tabular-nums">
                    Cost/Use: {formatRupiah(costPerUse)}
                  </span>
                  <span className="clay-badge bg-[#DDF6EC] px-2.5 py-1 text-emerald-900 tabular-nums">
                    <Repeat className="h-3 w-3" strokeWidth={2.5} />
                    {item.usage_count}x dipakai
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                {isOwned
                  ? `Dimiliki sejak ${formatShortDate(item.purchased_at || item.created_at)} (${ownedDays} hari)`
                  : `Masuk wishlist ${formatShortDate(item.created_at)}`}
              </div>

              {/* Info kompresi foto baru (< 300KB) */}
              {compressionInfo && (
                <div className="rounded-xl bg-[#DDF6EC] px-3 py-2 text-[11px] font-bold text-emerald-900 tabular-nums">
                  <Sparkles
                    className="mr-1 inline h-3.5 w-3.5 text-emerald-600"
                    strokeWidth={2.5}
                  />
                  Foto baru siap ({compressionInfo.originalSizeKB} KB →{" "}
                  <strong>{compressionInfo.compressedSizeKB} KB</strong>)
                </div>
              )}

              {pendingImageUrl === null && (
                <div className="rounded-xl bg-[#FDEBD3] px-3 py-2 text-[11px] font-bold text-amber-900">
                  Foto akan dihapus saat kamu menekan Simpan Perubahan.
                </div>
              )}
            </div>
          </div>

          {imageError && (
            <div className="mt-3 rounded-2xl bg-rose-100 px-3.5 py-2.5 text-xs font-bold text-rose-800">
              {imageError}
            </div>
          )}

          {/* Quick Edit Form */}
          <form onSubmit={handleSave} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-slate-700">
                Nama Barang
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="clay-input px-4 py-2.5 text-sm font-bold"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-slate-700">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="clay-input px-3.5 py-2.5 text-xs font-bold sm:text-sm"
                >
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-slate-700">
                  Harga (IDR)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-black text-slate-400">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={priceText}
                    onChange={(e) => handlePriceInput(e.target.value)}
                    className="clay-input py-2.5 pr-3.5 pl-9 text-sm font-extrabold tabular-nums"
                    required
                  />
                </div>
              </div>
            </div>

            {isOwned && (
              <div>
                <label className="mb-1 block text-xs font-extrabold text-slate-700">
                  Lokasi Penyimpanan
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    strokeWidth={2.5}
                  />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Laci Meja Kerja"
                    className="clay-input py-2.5 pr-4 pl-10 text-sm font-semibold"
                  />
                </div>
              </div>
            )}

            {isWishlist && (
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-extrabold text-slate-700">
                  <MessageSquareQuote className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Alasan Ingin Membeli
                </label>
                <textarea
                  rows={2}
                  value={reasonToBuy}
                  onChange={(e) => setReasonToBuy(e.target.value)}
                  placeholder="Catatan alasan membeli..."
                  className="clay-input resize-none px-4 py-2.5 text-sm font-semibold"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving || isCompressing}
              className="clay-button clay-button-primary w-full py-2.5 text-xs sm:text-sm"
            >
              <Save className="h-4 w-4" strokeWidth={2.5} />
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>

          {/* Status Actions: Move to Sold (Owned) / Delete */}
          <div
            className={`mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-4 ${
              isOwned ? "sm:grid-cols-2" : ""
            }`}
          >
            {isOwned && (
              <button
                type="button"
                onClick={() => {
                  onMarkAsSold(item);
                  onClose();
                }}
                className="clay-button clay-button-peach-soft py-2.5 text-xs"
              >
                <Tag className="h-4 w-4" strokeWidth={2.5} />
                Tandai Terjual / Dihibahkan
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onDelete(item);
                onClose();
              }}
              className="clay-button clay-button-danger py-2.5 text-xs"
            >
              <Trash2 className="h-4 w-4" strokeWidth={2.5} />
              Hapus Permanen
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
