"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Archive,
  Clock,
  Hourglass,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  ITEM_CATEGORIES,
  type CreateItemInput,
  type Item,
  type ItemCategory,
} from "@/types/item";
import {
  formatRupiah,
  formatWorkHours,
  getSuggestedCooldownDays,
} from "@/utils/format";
import {
  compressImageClientSide,
  type CompressedImageResult,
} from "@/utils/image-compression";

interface AddItemModalProps {
  isOpen: boolean;
  defaultStatus: "owned" | "wishlist";
  defaultCooldownDays: number;
  hourlyRate: number;
  ownedItems: Item[];
  onClose: () => void;
  onSubmit: (
    input: CreateItemInput,
    compressedImage: CompressedImageResult | null
  ) => Promise<void>;
}

const COOLDOWN_PRESETS = [3, 7, 14, 30] as const;

export function AddItemModal({
  isOpen,
  defaultStatus,
  defaultCooldownDays,
  hourlyRate,
  ownedItems,
  onClose,
  onSubmit,
}: AddItemModalProps) {
  const [status, setStatus] = useState<"owned" | "wishlist">(defaultStatus);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ItemCategory>("Elektronik & Gadget");
  const [priceText, setPriceText] = useState("");
  const [storageLocation, setStorageLocation] = useState("");
  const [reasonToBuy, setReasonToBuy] = useState("");
  const [cooldownDays, setCooldownDays] = useState<number>(defaultCooldownDays);
  const [autoCooldownMode, setAutoCooldownMode] = useState(false);

  const [compressedImage, setCompressedImage] =
    useState<CompressedImageResult | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStatus(defaultStatus);
      setCooldownDays(defaultCooldownDays);
      setAutoCooldownMode(false);
      setName("");
      setPriceText("");
      setStorageLocation("");
      setReasonToBuy("");
      setCompressedImage(null);
      setErrorMsg(null);
    }
  }, [isOpen, defaultStatus, defaultCooldownDays]);

  const numericPrice = useMemo(() => {
    const cleaned = priceText.replace(/[^\d]/g, "");
    return cleaned ? Number(cleaned) : 0;
  }, [priceText]);

  const suggestedDays = useMemo(
    () => getSuggestedCooldownDays(numericPrice),
    [numericPrice]
  );

  useEffect(() => {
    if (autoCooldownMode && numericPrice > 0) {
      setCooldownDays(suggestedDays);
    }
  }, [autoCooldownMode, numericPrice, suggestedDays]);

  // Duplicate & Overlap Warning: barang berstatus 'owned' dalam kategori yang sama
  const overlappingOwnedItems = useMemo(
    () => ownedItems.filter((item) => item.category === category),
    [ownedItems, category]
  );

  const handlePriceInput = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) {
      setPriceText("");
      return;
    }
    const formatted = Number(digits).toLocaleString("id-ID");
    setPriceText(formatted);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Mohon pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    setErrorMsg(null);
    setIsCompressing(true);
    try {
      const result = await compressImageClientSide(file);
      setCompressedImage(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengompresi gambar."
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Nama barang wajib diisi.");
      return;
    }
    if (numericPrice <= 0) {
      setErrorMsg("Harga barang harus lebih dari Rp 0.");
      return;
    }
    if (status === "wishlist" && !reasonToBuy.trim()) {
      setErrorMsg(
        "Tuliskan alasan mengapa kamu ingin membeli barang ini untuk membantu refleksi."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          category,
          price: numericPrice,
          status,
          storage_location:
            status === "owned" ? storageLocation.trim() || null : null,
          reason_to_buy:
            status === "wishlist" ? reasonToBuy.trim() : null,
          cooldown_days: status === "wishlist" ? cooldownDays : 0,
        },
        compressedImage
      );
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan barang."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
          />

          {/* Modal Clay Card (Bottom Sheet di Mobile, Pop-up di Desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="clay-card relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] rounded-b-none px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-[1.75rem] sm:p-7"
          >
            {/* Mobile Bottom Sheet Handle */}
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-slate-300/80 sm:hidden" />
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-black text-slate-800 sm:text-2xl">
                  Tambah Barang Baru
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Catat aset koleksi atau titipkan dulu ke masa tunggu.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal"
                className="clay-button h-10 w-10 rounded-full p-0 text-slate-500"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            {/* Mode Switcher: Wishlist vs Owned */}
            <div className="clay-inset-tray mt-4 grid grid-cols-2 gap-2 p-1.5">
              <button
                type="button"
                onClick={() => setStatus("wishlist")}
                className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-extrabold transition-all cursor-pointer sm:text-sm ${
                  status === "wishlist"
                    ? "bg-gradient-to-br from-[#fff2e0] to-[#fce1be] text-amber-950 shadow-[4px_4px_10px_rgba(196,138,72,0.25),inset_2px_2px_5px_rgba(255,255,255,0.9)]"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Hourglass className="h-4 w-4" strokeWidth={2.5} />
                Masa Tunggu (Wishlist)
              </button>

              <button
                type="button"
                onClick={() => setStatus("owned")}
                className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-extrabold transition-all cursor-pointer sm:text-sm ${
                  status === "owned"
                    ? "bg-gradient-to-br from-[#e7f2ff] to-[#cfe4ff] text-blue-950 shadow-[4px_4px_10px_rgba(105,149,204,0.25),inset_2px_2px_5px_rgba(255,255,255,0.9)]"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Archive className="h-4 w-4" strokeWidth={2.5} />
                Koleksi Dimiliki
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Nama Barang */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                  Nama Barang <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    status === "wishlist"
                      ? "Contoh: Sony WH-1000XM5, Sepatu Lari Baru..."
                      : "Contoh: MacBook Pro M3, Raket Badminton..."
                  }
                  className="clay-input px-4 py-3 text-sm font-semibold"
                  required
                />
              </div>

              {/* Kategori & Harga */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                    Kategori <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ItemCategory)
                    }
                    className="clay-input px-4 py-3 text-sm font-bold"
                  >
                    {ITEM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                    Harga (IDR) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xs font-black text-slate-400">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={priceText}
                      onChange={(e) => handlePriceInput(e.target.value)}
                      placeholder="1.500.000"
                      className="clay-input py-3 pr-4 pl-10 text-sm font-extrabold tabular-nums"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* LIVE WORK HOURS CONVERSION BANNER */}
              {numericPrice > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="clay-card-lavender flex items-center gap-3 rounded-2xl px-4 py-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-purple-700 shadow-sm">
                    <Clock className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <div className="text-xs font-bold text-purple-950 sm:text-sm">
                    Barang ini setara dengan{" "}
                    <strong className="tabular-nums font-black text-purple-700">
                      {formatWorkHours(numericPrice, hourlyRate)} kerja
                    </strong>{" "}
                    Anda{" "}
                    <span className="text-[11px] font-semibold text-purple-800/75">
                      (rate {formatRupiah(hourlyRate)}/jam)
                    </span>
                    .
                  </div>
                </motion.div>
              )}

              {/* DUPLICATE & OVERLAP WARNING (Warm Peach Clay Panel) */}
              {status === "wishlist" && overlappingOwnedItems.length > 0 && (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="clay-card-peach rounded-2xl p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                      strokeWidth={2.5}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black text-amber-950 sm:text-sm">
                        Kamu sudah punya{" "}
                        <span className="tabular-nums">
                          {overlappingOwnedItems.length}
                        </span>{" "}
                        barang di kategori {category}. Yakin masih butuh?
                      </p>
                      <ul className="mt-2 max-h-28 space-y-1.5 overflow-y-auto pr-1">
                        {overlappingOwnedItems.map((owned) => (
                          <li
                            key={owned.id}
                            className="flex items-center justify-between gap-2 rounded-xl bg-white/75 px-3 py-1.5 text-xs font-bold text-slate-700"
                          >
                            <span className="truncate">{owned.name}</span>
                            <span className="shrink-0 text-[11px] font-extrabold text-amber-900 tabular-nums">
                              {owned.usage_count}x dipakai
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Conditional Fields: Wishlist vs Owned */}
              {status === "wishlist" ? (
                <>
                  {/* Alasan Membeli */}
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                      Alasan Ingin Membeli{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={reasonToBuy}
                      onChange={(e) => setReasonToBuy(e.target.value)}
                      placeholder="Jujur sama diri sendiri: kenapa ingin beli ini? Apakah menggantikan barang rusak, atau cuma FOMO promo?"
                      className="clay-input resize-none px-4 py-3 text-sm font-semibold"
                      required
                    />
                  </div>

                  {/* Durasi Masa Tunggu (Clay Quick Buttons) */}
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label className="text-xs font-extrabold text-slate-700">
                        Durasi Masa Tunggu (Cooling-Off)
                      </label>
                      <span className="text-[11px] font-bold text-amber-700">
                        Saran harga ini: {suggestedDays} Hari
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {COOLDOWN_PRESETS.map((days) => {
                        const selected =
                          !autoCooldownMode && cooldownDays === days;
                        return (
                          <button
                            key={days}
                            type="button"
                            onClick={() => {
                              setAutoCooldownMode(false);
                              setCooldownDays(days);
                            }}
                            className={`clay-pill px-3.5 py-2 text-xs ${
                              selected ? "clay-pill-active" : ""
                            }`}
                          >
                            {days} Hari
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          setAutoCooldownMode(true);
                          setCooldownDays(suggestedDays);
                        }}
                        className={`clay-pill px-3.5 py-2 text-xs ${
                          autoCooldownMode ? "clay-pill-active" : ""
                        }`}
                      >
                        <Wand2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Otomatis ({suggestedDays} Hari)
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* Lokasi Penyimpanan (Owned) */
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                    Lokasi Penyimpanan
                  </label>
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                      strokeWidth={2.5}
                    />
                    <input
                      type="text"
                      value={storageLocation}
                      onChange={(e) => setStorageLocation(e.target.value)}
                      placeholder="Contoh: Laci Meja Kerja, Rak Lemari Atas..."
                      className="clay-input py-3 pr-4 pl-10 text-sm font-semibold"
                    />
                  </div>
                </div>
              )}

              {/* Upload Foto dengan Kompresi Sisi Klien (< 300KB) */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                  Foto Barang{" "}
                  <span className="font-semibold text-slate-400">
                    (opsional — otomatis dikompres &lt; 300KB)
                  </span>
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {compressedImage ? (
                  <div className="flex items-center gap-3.5 rounded-2xl bg-[#F4FBF7] p-3 shadow-inner">
                    <img
                      src={compressedImage.dataUrl}
                      alt="Pratinjau barang"
                      className="clay-image-frame h-16 w-16 shrink-0 object-cover"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="flex items-center gap-1.5 font-extrabold text-emerald-800">
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Siap diunggah (&lt; 300KB)
                      </div>
                      <div className="mt-0.5 font-semibold text-slate-600 tabular-nums">
                        {compressedImage.originalSizeKB} KB →{" "}
                        <strong className="text-emerald-700">
                          {compressedImage.compressedSizeKB} KB
                        </strong>{" "}
                        ({compressedImage.width}×{compressedImage.height}px)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCompressedImage(null)}
                      className="clay-button h-8 w-8 rounded-xl p-0 text-slate-500"
                    >
                      <X className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isCompressing}
                    onClick={() => fileInputRef.current?.click()}
                    className="clay-input flex cursor-pointer items-center justify-center gap-2.5 border-2 border-dashed border-slate-300/80 py-5 text-xs font-bold text-slate-500 hover:border-blue-400 hover:text-blue-600"
                  >
                    {isCompressing ? (
                      <>
                        <Loader2
                          className="h-5 w-5 animate-spin text-blue-500"
                          strokeWidth={2.5}
                        />
                        Mengompresi gambar via HTML5 Canvas...
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-5 w-5" strokeWidth={2.5} />
                        Pilih atau ambil foto barang (otomatis &lt; 300KB)
                      </>
                    )}
                  </button>
                )}
              </div>

              {errorMsg && (
                <div className="rounded-2xl bg-rose-100 px-4 py-3 text-xs font-bold text-rose-800">
                  {errorMsg}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="clay-button px-5 py-3 text-xs sm:text-sm"
                >
                  Batal
                </button>
                <motion.button
                  type="submit"
                  disabled={isSubmitting || isCompressing}
                  whileTap={{ scale: 0.95 }}
                  className={`clay-button px-6 py-3 text-xs sm:text-sm ${
                    status === "wishlist"
                      ? "clay-button-peach"
                      : "clay-button-primary"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        strokeWidth={2.5}
                      />
                      Menyimpan...
                    </>
                  ) : status === "wishlist" ? (
                    `Kunci ${cooldownDays} Hari di Wishlist`
                  ) : (
                    "Simpan ke Koleksi Saya"
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
