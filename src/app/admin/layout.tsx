"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  ShieldCheck,
  LogOut,
  User,
  X,
  Menu,
} from "lucide-react";

const AUTH_KEY = "baznas_bedah_rumah_auth";

const MENU_ITEMS = [
  {
    href: "/admin",
    label: "Input Titik Rumah",
    icon: MapPin,
  },
  {
    href: "/admin/verifikasi",
    label: "Verifikasi",
    icon: ShieldCheck,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [operatorName, setOperatorName] = useState("Petugas BAZNAS DKI");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const rawAuth = window.localStorage.getItem(AUTH_KEY);
    if (!rawAuth) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(rawAuth);
      if (parsed?.nama) setOperatorName(parsed.nama);
    } catch {
      // Abaikan jika format lama
    }

    setAuthChecked(true);
  }, [router]);

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_KEY);
    router.push("/login");
  };

  if (!authChecked) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#f8fafc] text-xs font-bold text-[#2B5748]">
        Memeriksa sesi pengelola...
      </div>
    );
  }

  const activeMenu =
    MENU_ITEMS.find((m) => m.href === pathname) || MENU_ITEMS[0];

  return (
    <div className="flex min-h-screen lg:h-screen w-full bg-[#f8fafc] lg:overflow-hidden font-sans text-slate-800">
      {/* BACKDROP SIDEBAR MOBILE */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
        />
      )}

      {/* SIDEBAR NAVIGASI ADMIN (#2B5748) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-56 bg-[#2B5748] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo BAZNAS di atas sidebar */}
        <div className="h-16 px-4 bg-white border-b border-[#618764]/20 flex items-center justify-center relative shrink-0">
          <div className="relative h-12 w-40 flex items-center">
            <Image
              src="/logo-baznasdki.png"
              alt="Logo BAZNAS DKI Jakarta"
              fill
              sizes="160px"
              className="object-contain"
              priority
            />
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute right-3 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Daftar Menu Admin */}
        <nav className="flex-1 pt-4 pl-3 pr-0 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-l-xl text-xs transition ${
                  isActive
                    ? "font-bold bg-[#f8fafc] text-[#2B5748]"
                    : "font-medium text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#2B5748]" : "text-emerald-200/80"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bagian Bawah Sidebar: Info Akun & Keluar */}
        <div className="p-3 border-t border-white/15 space-y-2.5 shrink-0 bg-black/15">
          <div className="flex items-center gap-2 px-1">
            <div className="w-7 h-7 rounded-lg bg-[#9CB080]/30 text-white flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white truncate">
                {operatorName}
              </div>
              <div className="text-[10px] text-emerald-100/70">Pengelola Data</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-white/10 hover:bg-white text-white hover:text-[#2B5748] transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* KOLOM KANAN: TOPBAR + HALAMAN AKTIF */}
      <div className="flex-1 flex flex-col min-w-0 lg:overflow-hidden">
        <header className="h-16 bg-white border-b border-[#618764]/20 px-5 flex items-center justify-between z-30 shadow-xs shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#273338] tracking-tight">
                {activeMenu.label}
              </span>
              <span className="text-[11px] text-[#618764] font-medium">
                BAZNAS (BAZIS) Provinsi DKI Jakarta
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#2B5748] bg-[#9CB080]/15 border border-[#9CB080] px-3 py-1.5 rounded-md font-semibold">
            <Calendar className="w-3.5 h-3.5 text-[#2B5748]" />
            <span>Tahun Anggaran 2026</span>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
