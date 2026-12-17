"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import {
  getAuthSession,
  loginWithCredentials,
} from "@/services/authService";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [forgotInfo, setForgotInfo] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const session = getAuthSession();
    if (session) {
      window.location.replace("/admin");
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Username dan password harus diisi.");
      return;
    }

    setLoading(true);

    try {
      const result = loginWithCredentials(username, password);
      if (result.ok) {
        window.location.assign("/admin");
        return;
      }
      setError(result.message);
      setLoading(false);
    } catch {
      setError("Terjadi kendala saat memproses login. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center p-4 sm:p-8 font-sans text-slate-800">
      <div className="w-full max-w-[1160px] bg-white rounded-[32px] border border-slate-200/80 shadow-sm p-4 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-7 items-stretch">
        <div className="relative md:col-span-6 min-h-[360px] sm:min-h-[580px] bg-[#48694D] text-white rounded-[26px] p-8 sm:p-11 flex flex-col justify-between gap-6 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <Image
              src="/assets/login-bedah-rumah.jpg"
              alt="Program Bedah Rumah Dhuafa BAZNAS DKI Jakarta"
              fill
              sizes="(max-width: 768px) 100vw, 500px"
              className="object-cover object-[50%_20%] opacity-40 blur-[2px] saturate-50 scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#48694D] via-[#48694D]/65 to-[#2D4531]/85" />
          </div>

          <div className="relative z-10 space-y-3.5">
            <h1 className="text-2xl sm:text-[36px] font-extrabold leading-[1.16] tracking-tight">
              Kelola program
              <br />
              bedah rumah
              <br />
              <span className="relative inline-block">
                lebih terarah.
                <svg
                  viewBox="0 0 180 12"
                  className="w-full h-2.5 mt-1 text-[#9CB080]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C52 2.5 124 2 177 7"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-emerald-50/90 leading-relaxed max-w-[400px]">
              Pendataan titik rumah layak huni, verifikasi dokumen, dan pantauan progres bantuan wilayah DKI Jakarta.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <p className="text-xs font-medium text-emerald-100/85">
              BAZNAS (BAZIS) Provinsi DKI Jakarta
            </p>
          </div>
        </div>

        <div className="md:col-span-6 px-4 sm:px-10 py-6 sm:py-8 flex flex-col justify-center">
          <div className="w-full max-w-[420px] mx-auto">
            <div className="flex items-center justify-center gap-2.5 mb-5">
              <div className="relative w-9 h-9 rounded-full bg-slate-50 border border-slate-200 overflow-hidden p-1 shrink-0">
                <Image
                  src="/logo-baznasdki.png"
                  alt="Logo BAZNAS DKI Jakarta"
                  fill
                  sizes="36px"
                  className="object-contain p-0.5"
                  priority
                />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#273338] leading-tight">
                  SI Bedah Rumah
                </div>
                <div className="text-xs font-medium text-[#48694D]">
                  BAZNAS (BAZIS) DKI Jakarta
                </div>
              </div>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-extrabold text-[#273338]">
                Selamat Datang
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Silakan masuk menggunakan akun pengelola Anda
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username atau email"
                className="w-full bg-slate-100/90 border border-slate-200/70 focus:border-[#48694D] focus:bg-white rounded-xl px-4 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition"
                autoFocus
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-slate-100/90 border border-slate-200/70 focus:border-[#48694D] focus:bg-white rounded-xl pl-4 pr-11 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title={showPassword ? "Sembunyikan" : "Tampilkan"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-col items-end">
                <button
                  type="button"
                  onClick={() => setForgotInfo(!forgotInfo)}
                  className="text-xs text-slate-500 hover:text-[#48694D] transition cursor-pointer"
                >
                  Lupa password?
                </button>
                {forgotInfo && (
                  <p className="w-full text-xs text-slate-600 bg-slate-100 rounded-xl px-3.5 py-2.5 mt-2 text-left">
                    Hubungi Super Admin atau admin sistem BAZNAS DKI Jakarta untuk reset password.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#48694D] hover:bg-[#3B573F] disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl shadow-xs transition cursor-pointer mt-1"
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>

            <p className="text-center text-xs text-slate-500 mt-6">
              Ingin memantau sebaran unit?{" "}
              <Link href="/" className="font-bold text-[#48694D] hover:underline">
                Lihat Peta Publik
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
