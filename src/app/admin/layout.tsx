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
  LayoutDashboard,
  FileCheck2,
  Wallet,
  Building2,
  BarChart3,
  Settings,
} from "lucide-react";
import { AuthSession, MenuKey } from "@/types/auth";
import {
  canAccessMenu,
  getAuthSession,
  logoutSession,
  touchAuthSession,
} from "@/services/authService";

interface AdminMenuDef {
  key: MenuKey;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_MENUS: AdminMenuDef[] = [
  { key: "dashboard", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { key: "pengajuan", href: "/admin/pengajuan", label: "Pengajuan & Titik", icon: MapPin },
  { key: "verifikasi", href: "/admin/verifikasi", label: "Verifikasi", icon: ShieldCheck },
  { key: "rab_persetujuan", href: "/admin/rab-persetujuan", label: "RAB & Persetujuan", icon: FileCheck2 },
  { key: "pencairan", href: "/admin/pencairan", label: "Pencairan & SI", icon: Wallet },
  { key: "vendor", href: "/admin/vendor", label: "Data Vendor", icon: Building2 },
  { key: "laporan", href: "/admin/laporan", label: "Laporan", icon: BarChart3 },
  { key: "pengaturan", href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const active = getAuthSession();
    if (!active) {
      router.replace("/login");
      return;
    }
    touchAuthSession();
    setSession(active);

    const onActivity = () => touchAuthSession();
    window.addEventListener("click", onActivity);
    window.addEventListener("keydown", onActivity);
    return () => {
      window.removeEventListener("click", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [router, pathname]);

  const handleLogout = () => {
    logoutSession();
    router.push("/login");
  };

  const visibleMenus = session
    ? ADMIN_MENUS.filter((m) => canAccessMenu(session.role, m.key, "view"))
    : [];

  const activeMenu =
    visibleMenus.find((m) =>
      m.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(m.href)
    ) || ADMIN_MENUS[0];

  const scopeLabel = !session
    ? "Memeriksa sesi..."
    : session.wilayah
    ? `${session.roleLabel} • ${session.wilayah}`
    : session.vendorNama
    ? `${session.roleLabel} • ${session.vendorNama}`
    : `${session.roleLabel} • Seluruh DKI`;

  return (
    <div className="flex min-h-screen lg:h-screen w-full bg-[#f8fafc] lg:overflow-hidden font-sans text-slate-800">
      {/* Overlay saat sesi sedang diperiksa (agar {children} tetap ter-render untuk Next.js Instant Navigation) */}
      {!session && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#f8fafc] text-xs font-bold text-[#2B5748]">
          Memeriksa sesi pengelola...
        </div>
      )}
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

        {/* Daftar Menu Dinamis Sesuai Hak Akses Peran */}
        <nav className="flex-1 pt-4 pl-3 pr-0 space-y-1 overflow-y-auto no-scrollbar">
          {visibleMenus.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-l-xl text-xs transition ${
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
                {session?.nama || "Pengelola"}
              </div>
              <div className="text-[10px] text-emerald-100/75 truncate">
                {session?.roleLabel || "Admin"}
              </div>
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
        <header className="h-16 bg-white border-b border-[#618764]/20 px-5 flex items-center justify-between gap-3 z-30 shadow-xs shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
              title="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-[#273338] tracking-tight truncate">
                {activeMenu?.label || "Dashboard"}
              </span>
              <span className="text-[11px] text-[#618764] font-medium truncate">
                {scopeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center text-xs font-semibold text-slate-600 hover:text-[#2B5748] px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 transition"
            >
              Lihat Peta Publik
            </Link>

            <div className="hidden md:flex items-center gap-2 text-xs text-[#2B5748] bg-[#9CB080]/15 border border-[#9CB080] px-3 py-1.5 rounded-md font-semibold">
              <Calendar className="w-3.5 h-3.5 text-[#2B5748]" />
              <span>TA 2026</span>
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
