"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/constants/demoAccounts";
import {
  clearLoginLock,
  getAuthSession,
  loginWithCredentials,
} from "@/services/authService";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [forgotInfo, setForgotInfo] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const session = getAuthSession();
    if (session) {
      router.replace("/admin");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Username dan password harus diisi.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const result = loginWithCredentials(username, password);
      if (result.ok) {
        router.push("/admin");
      } else {
        setError(result.message);
        setLoading(false);
      }
    }, 180);
  };

  const handleFillDemo = (demoUsername: string, demoPassword: string) => {
    clearLoginLock();
    setError("");
    setUsername(demoUsername);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] flex flex-col font-sans text-slate-800">
      {/* NAVBAR */}
      <header className="h-16 bg-white border-b border-[#618764]/20 px-6 flex items-center justify-between z-30 shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-36 flex items-center">
            <Image
              src="/logo-baznasdki.png"
              alt="Logo BAZNAS DKI Jakarta"
              fill
              sizes="144px"
              className="object-contain object-left"
              priority
            />
          </div>
          <div className="h-7 w-[1.5px] bg-[#618764]/30 mx-1 hidden sm:block" />
          <div className="hidden sm:flex flex-col">
            <span className="text-xs font-bold text-[#273338] tracking-tight">
              Sistem Informasi Bedah Rumah
            </span>
            <span className="text-[10px] text-[#618764] font-medium">
              Provinsi DKI Jakarta
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="text-xs font-semibold text-[#273338] hover:text-[#2B5748] px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
        >
          Peta Sebaran
        </Link>
      </header>

      {/* FORM LOGIN */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[1000px] min-h-[560px] bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {/* KIRI: INPUT LOGIN */}
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
            <div className="w-full max-w-[350px] flex flex-col items-center">
              <h1 className="text-2xl font-bold text-[#273338]">
                Login Admin
              </h1>
              <p className="text-[13px] text-slate-500 mt-1.5 mb-6">
                Masuk menggunakan akun peran Anda
              </p>

              {error && (
                <div className="w-full mb-3.5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-lg text-left">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="w-full space-y-3.5">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username atau email"
                  className="w-full bg-slate-100 border border-slate-200/80 focus:border-[#4F7768] focus:bg-white rounded-lg px-4 py-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition"
                  autoFocus
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-slate-100 border border-slate-200/80 focus:border-[#4F7768] focus:bg-white rounded-lg pl-4 pr-10 py-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showPassword ? "Sembunyikan" : "Tampilkan"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="pt-0.5 pb-1">
                  <button
                    type="button"
                    onClick={() => setForgotInfo(!forgotInfo)}
                    className="text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer"
                  >
                    Lupa password?
                  </button>
                  {forgotInfo && (
                    <p className="text-[11.5px] text-slate-600 bg-slate-100 rounded-lg px-3 py-2 mt-2">
                      Hubungi Super Admin atau admin sistem BAZNAS DKI Jakarta untuk reset password.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#4F7768] hover:bg-[#416457] disabled:opacity-60 text-white font-bold text-[13px] py-3 rounded-lg transition cursor-pointer"
                >
                  {loading ? "Memproses..." : "Masuk"}
                </button>
              </form>

              {/* Pilihan Cepat Akun Demo UAT (FR-70) */}
              <div className="w-full mt-5 pt-4 border-t border-slate-100 text-left">
                <div className="text-[11px] font-semibold text-slate-500 mb-2">
                  Isi cepat akun demo (UAT):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => handleFillDemo(acc.username, acc.password)}
                      className={`text-[10.5px] font-semibold px-2.5 py-1 rounded-md border transition cursor-pointer ${
                        username.toLowerCase() === acc.username
                          ? "bg-[#4F7768] text-white border-[#4F7768]"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                      title={acc.ringkasanAkses}
                    >
                      {acc.roleLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* KANAN: PANEL LENGKUNG #4F7768 */}
          <div className="bg-[#4F7768] text-white p-10 sm:p-14 flex flex-col items-center justify-center text-center rounded-t-[28px] md:rounded-t-none md:rounded-l-[64px]">
            <h2 className="text-2xl font-bold text-white">
              Bedah Rumah BAZNAS DKI
            </h2>

            <p className="text-[13.5px] leading-relaxed text-white/90 max-w-[300px] mt-3 mb-7">
              Pendataan titik lokasi rumah mustahik dan progres bantuan di wilayah DKI Jakarta.
            </p>

            <Link
              href="/"
              className="border border-white hover:bg-white hover:text-[#4F7768] text-white font-bold text-[13px] px-8 py-2.5 rounded-lg transition"
            >
              Lihat Peta
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
