"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calculator,
  Clock,
  Database,
  LogIn,
  LogOut,
  RotateCcw,
  Save,
  UserPlus,
  X,
} from "lucide-react";
import {
  loginWithNeon,
  logoutFromNeon,
  registerWithNeon,
} from "@/lib/data-service";
import type { AuthUserSummary, UserSettings } from "@/types/item";
import { formatRupiah } from "@/utils/format";

interface SettingsModalProps {
  isOpen: boolean;
  user: AuthUserSummary;
  neonConfigured: boolean;
  settings: UserSettings;
  onClose: () => void;
  onSaveSettings: (
    next: Pick<UserSettings, "hourly_rate" | "default_cooldown_days">
  ) => Promise<void>;
  onAuthChanged: (nextUser: AuthUserSummary | null) => Promise<void>;
  onResetDemoData: () => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  isOpen,
  user,
  neonConfigured,
  settings,
  onClose,
  onSaveSettings,
  onAuthChanged,
  onResetDemoData,
  onNotify,
}: SettingsModalProps) {
  const [hourlyRate, setHourlyRate] = useState(String(settings.hourly_rate));
  const [defaultCooldown, setDefaultCooldown] = useState(
    settings.default_cooldown_days
  );
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [saving, setSaving] = useState(false);

  // Neon Auth state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHourlyRate(String(settings.hourly_rate));
      setDefaultCooldown(settings.default_cooldown_days);
      setMonthlyIncome("");
      setAuthError(null);
    }
  }, [isOpen, settings]);

  const handleApplyMonthlyHelper = () => {
    const cleaned = Number(monthlyIncome.replace(/[^\d]/g, ""));
    if (cleaned > 0) {
      // Asumsi rata-rata 160 jam kerja per bulan (40 jam/minggu)
      const computed = Math.max(5000, Math.round(cleaned / 160 / 1000) * 1000);
      setHourlyRate(String(computed));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const rateNum = Number(hourlyRate.replace(/[^\d]/g, ""));
    if (!rateNum || rateNum < 1000) return;

    setSaving(true);
    try {
      await onSaveSettings({
        hourly_rate: rateNum,
        default_cooldown_days: defaultCooldown,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const authedUser =
        authMode === "register"
          ? await registerWithNeon(nameInput, emailInput, passwordInput)
          : await loginWithNeon(emailInput, passwordInput);

      setNameInput("");
      setEmailInput("");
      setPasswordInput("");
      await onAuthChanged(authedUser);
      onNotify(
        authMode === "register"
          ? `Akun ${authedUser.name} berhasil dibuat & terhubung ke Neon!`
          : `Selamat datang kembali, ${authedUser.name}!`
      );
      onClose();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Autentikasi Neon gagal."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await logoutFromNeon();
      await onAuthChanged(null);
      onNotify("Berhasil keluar. Kembali ke Mode Demo lokal.");
      onClose();
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
              <div>
                <h2 className="font-[var(--font-display)] text-xl font-black text-slate-800">
                  Pengaturan & Akun
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Atur nilai jam kerja dan koneksi database Neon PostgreSQL.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pengaturan"
                className="clay-button h-10 w-10 rounded-full p-0 text-slate-500"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            {/* Hourly Rate & Cooldown Form */}
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="clay-card-peach rounded-2xl p-4">
                <label className="flex items-center gap-1.5 text-xs font-black text-amber-950">
                  <Clock className="h-4 w-4 text-amber-700" strokeWidth={2.5} />
                  Nilai Pendapatan per Jam (Hourly Rate)
                </label>
                <p className="mt-0.5 text-[11px] font-semibold text-amber-900/80">
                  Dipakai untuk menghitung berapa jam kamu harus bekerja demi
                  membeli sebuah barang.
                </p>

                <div className="relative mt-2.5">
                  <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xs font-black text-slate-400">
                    Rp
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="clay-input py-3 pr-16 pl-10 text-base font-black tabular-nums"
                    required
                  />
                  <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-bold text-slate-400">
                    / jam
                  </span>
                </div>

                {/* Quick Calculator from Monthly Salary */}
                <div className="mt-3 rounded-xl bg-white/75 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-600">
                    <Calculator className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Hitung cepat dari penghasilan bulanan (÷ 160 jam):
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="number"
                      placeholder="Mis. 12000000"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      className="clay-input px-3 py-2 text-xs font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={handleApplyMonthlyHelper}
                      className="clay-button shrink-0 px-3 py-2 text-xs"
                    >
                      Hitung
                    </button>
                  </div>
                </div>
              </div>

              {/* Default Cooldown Days */}
              <div>
                <label className="mb-2 block text-xs font-extrabold text-slate-700">
                  Durasi Masa Tunggu Default
                </label>
                <div className="flex flex-wrap gap-2">
                  {[3, 7, 14, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setDefaultCooldown(days)}
                      className={`clay-pill px-4 py-2 text-xs ${
                        defaultCooldown === days ? "clay-pill-active" : ""
                      }`}
                    >
                      {days} Hari
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="clay-button clay-button-primary w-full py-3 text-sm"
              >
                <Save className="h-4 w-4" strokeWidth={2.5} />
                {saving
                  ? "Menyimpan..."
                  : `Simpan (${formatRupiah(Number(hourlyRate) || 50000)}/jam)`}
              </button>
            </form>

            {/* Account & Neon Database Section */}
            <div className="mt-6 border-t border-slate-200/80 pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database
                    className="h-5 w-5 text-emerald-600"
                    strokeWidth={2.5}
                  />
                  <h3 className="text-sm font-black text-slate-800">
                    Akun & Database Neon PostgreSQL
                  </h3>
                </div>
                <span
                  className={`clay-badge px-2.5 py-0.5 text-[10px] ${
                    !user.isDemo
                      ? "bg-[#DDF6EC] text-emerald-900"
                      : neonConfigured
                        ? "bg-[#E0EFFF] text-blue-900"
                        : "bg-[#FDEBD3] text-amber-900"
                  }`}
                >
                  {!user.isDemo
                    ? "Neon Live"
                    : neonConfigured
                      ? "Neon Siap"
                      : "Demo Lokal"}
                </span>
              </div>

              {!user.isDemo ? (
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#DDF6EC]/70 p-3.5">
                  <div className="text-xs">
                    <div className="font-extrabold text-emerald-950">
                      {user.name}
                    </div>
                    <div className="font-semibold text-emerald-800">
                      {user.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={handleSignOut}
                    className="clay-button clay-button-danger px-3.5 py-2 text-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Keluar
                  </button>
                </div>
              ) : neonConfigured ? (
                <div className="mt-3 rounded-2xl bg-[#E0EFFF]/60 p-4">
                  <div className="clay-inset-tray mb-3 grid grid-cols-2 gap-1.5 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setAuthError(null);
                      }}
                      className={`rounded-xl py-2 text-xs font-extrabold cursor-pointer ${
                        authMode === "login"
                          ? "bg-white text-blue-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("register");
                        setAuthError(null);
                      }}
                      className={`rounded-xl py-2 text-xs font-extrabold cursor-pointer ${
                        authMode === "register"
                          ? "bg-white text-blue-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      Daftar Baru
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                    {authMode === "register" && (
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Nama panggilan"
                        className="clay-input px-3.5 py-2.5 text-xs font-semibold"
                        required
                      />
                    )}
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="nama@email.com"
                      className="clay-input px-3.5 py-2.5 text-xs font-semibold"
                      required
                    />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Password (min. 6 karakter)"
                      minLength={6}
                      className="clay-input px-3.5 py-2.5 text-xs font-semibold"
                      required
                    />

                    {authError && (
                      <div className="rounded-xl bg-rose-100 px-3 py-2 text-[11px] font-bold text-rose-800">
                        {authError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="clay-button clay-button-mint w-full py-2.5 text-xs"
                    >
                      {authMode === "register" ? (
                        <>
                          <UserPlus className="h-4 w-4" strokeWidth={2.5} />
                          {authLoading
                            ? "Mendaftar..."
                            : "Daftar & Simpan ke Neon"}
                        </>
                      ) : (
                        <>
                          <LogIn className="h-4 w-4" strokeWidth={2.5} />
                          {authLoading ? "Masuk..." : "Masuk ke Akun Neon"}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl bg-slate-100/90 p-4 text-xs leading-relaxed font-medium text-slate-600">
                  Aplikasi sedang berjalan dalam{" "}
                  <strong className="text-slate-800">
                    Mode Demo (Local Storage)
                  </strong>
                  . Untuk menyimpan data ke{" "}
                  <strong className="text-emerald-800">Neon PostgreSQL</strong>,
                  buat file <code>.env.local</code> lalu isi{" "}
                  <code>DATABASE_URL</code> dari Neon Console (tabel otomatis
                  dibuat saat koneksi pertama).
                </div>
              )}

              {user.isDemo && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      onClose();
                    }}
                    className="clay-button px-3.5 py-2 text-xs text-slate-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Reset Data Awal Demo
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
