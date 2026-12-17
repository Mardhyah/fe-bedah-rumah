"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  ShieldCheck,
  LogOut,
  X,
  Menu,
  LayoutDashboard,
  FileCheck2,
  Wallet,
  Building2,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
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
  group: "utama" | "pendukung";
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_MENUS: AdminMenuDef[] = [
  { key: "dashboard", href: "/admin", label: "Dashboard", group: "utama", icon: LayoutDashboard },
  { key: "pengajuan", href: "/admin/pengajuan", label: "Pengajuan & Titik", group: "utama", icon: MapPin },
  { key: "verifikasi", href: "/admin/verifikasi", label: "Verifikasi", group: "utama", icon: ShieldCheck },
  { key: "rab_persetujuan", href: "/admin/rab-persetujuan", label: "RAB & Persetujuan", group: "utama", icon: FileCheck2 },
  { key: "pencairan", href: "/admin/pencairan", label: "Pencairan & SI", group: "utama", icon: Wallet },
  { key: "vendor", href: "/admin/vendor", label: "Data Vendor", group: "pendukung", icon: Building2 },
  { key: "laporan", href: "/admin/laporan", label: "Laporan", group: "pendukung", icon: BarChart3 },
  { key: "pengaturan", href: "/admin/pengaturan", label: "Pengaturan", group: "pendukung", icon: Settings },
];

function AdminAuthGuard({
  onSession,
}: {
  onSession: (session: AuthSession) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const active = getAuthSession();
    if (!active) {
      router.replace("/login");
      return;
    }
    touchAuthSession();
    onSession(active);

    const onActivity = () => touchAuthSession();
    window.addEventListener("click", onActivity);
    window.addEventListener("keydown", onActivity);
    return () => {
      window.removeEventListener("click", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [router, pathname, onSession]);

  return null;
}

function AdminSidebar({
  session,
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
  onLogout,
}: {
  session: AuthSession | null;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  const visibleMenus = session
    ? ADMIN_MENUS.filter((m) => canAccessMenu(session.role, m.key, "view"))
    : [];

  const primaryMenus = visibleMenus.filter((m) => m.group === "utama");
  const supportMenus = visibleMenus.filter((m) => m.group === "pendukung");

  const initials = (session?.nama || "AD")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const renderMenuLink = (item: AdminMenuDef, isSupportCard = false) => {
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
        title={collapsed ? item.label : undefined}
        className={`flex items-center gap-2.5 rounded-xl text-[13px] transition ${
          collapsed ? "justify-center px-2 py-2.5" : isSupportCard ? "px-2.5 py-2" : "px-3 py-2"
        } ${
          isActive
            ? "bg-white text-[#35503A] font-bold shadow-xs"
            : "text-emerald-50/90 hover:bg-white/10 font-medium"
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 ${
            isActive ? "text-[#35503A]" : "text-emerald-100/85"
          }`}
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-[#48694D] text-white border-r lg:border border-[#3B573F] lg:rounded-2xl shadow-sm flex flex-col justify-between p-3 shrink-0 transition-all duration-200 ${
        collapsed ? "w-60 lg:w-[74px]" : "w-60"
      } ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
    >
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="hidden lg:flex absolute -right-3 top-7 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-xs text-slate-500 hover:text-[#35503A] items-center justify-center cursor-pointer z-20"
        title={collapsed ? "Perlebar sidebar" : "Ciutkan sidebar"}
        aria-label={collapsed ? "Perlebar sidebar" : "Ciutkan sidebar"}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
        <div
          className={`flex items-center gap-2.5 px-1.5 pt-0.5 pb-2.5 border-b border-white/15 ${
            collapsed ? "lg:justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-9 h-9 rounded-full bg-white border border-white/30 shrink-0 overflow-hidden p-1">
              <Image
                src="/logo-baznasdki.png"
                alt="Logo BAZNAS DKI Jakarta"
                fill
                sizes="36px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-emerald-100/90 leading-tight">
                  SI Bedah Rumah
                </div>
                <div className="text-[13px] font-extrabold text-white truncate">
                  BAZNAS DKI
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md text-emerald-100 hover:text-white hover:bg-white/10"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {!collapsed && (
            <div className="px-2 pb-0.5 text-[11px] font-semibold text-emerald-100/75">
              Menu Utama
            </div>
          )}
          {primaryMenus.map((item) => renderMenuLink(item, false))}
        </nav>

        {supportMenus.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {!collapsed && (
              <div className="px-2 text-[11px] font-semibold text-emerald-100/75">
                Pendukung
              </div>
            )}
            <div className="bg-[#3B573F] border border-white/10 rounded-2xl p-1.5 space-y-0.5">
              {supportMenus.map((item) => renderMenuLink(item, true))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 shrink-0">
        <div
          className={`bg-[#3B573F] border border-white/10 rounded-2xl p-2 flex items-center gap-2 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-white/15 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {initials || "AD"}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {session?.nama || "Pengelola"}
                </div>
                <div className="text-[11px] text-emerald-100/80 truncate">
                  {session?.roleLabel || "Admin"}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className={`text-xs font-semibold text-emerald-100 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer inline-flex items-center gap-1 ${
              collapsed ? "p-2" : "px-2 py-1.5 shrink-0"
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}

function AdminTopbar({
  session,
  onOpenSidebar,
}: {
  session: AuthSession | null;
  onOpenSidebar: () => void;
}) {
  const pathname = usePathname();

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
    ? "BAZNAS DKI Jakarta"
    : session.wilayah
    ? `${session.roleLabel} - ${session.wilayah}`
    : session.vendorNama
    ? `${session.roleLabel} - ${session.vendorNama}`
    : `${session.roleLabel} - Seluruh DKI`;

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-3 z-30 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
          title="Buka menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex flex-col min-w-0">
          <span className="text-base font-bold text-[#273338] tracking-tight truncate">
            {activeMenu?.label || "Dashboard"}
          </span>
          <span className="text-xs text-[#618764] font-medium truncate">
            {scopeLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/"
          className="hidden sm:inline-flex items-center text-[13px] font-semibold text-slate-600 hover:text-[#2B5748] px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
        >
          Lihat Peta Publik
        </Link>

        <div className="hidden md:flex items-center gap-2 text-[13px] text-[#2B5748] bg-[#9CB080]/15 border border-[#9CB080] px-3 py-1.5 rounded-lg font-semibold">
          <Calendar className="w-3.5 h-3.5 text-[#2B5748]" />
          <span>TA 2026</span>
        </div>
      </div>
    </header>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logoutSession();
    window.location.assign("/login");
  };

  return (
    <div className="flex min-h-screen lg:h-screen w-full bg-slate-100 lg:p-2.5 lg:gap-2.5 lg:overflow-hidden font-sans text-slate-800">
      <Suspense fallback={null}>
        <AdminAuthGuard onSession={setSession} />
      </Suspense>

      {!session && (
        <div className="fixed inset-0 z-[100] bg-slate-100" aria-hidden="true" />
      )}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
        />
      )}

      <Suspense
        fallback={
          <aside className="hidden lg:block w-60 bg-[#48694D] lg:rounded-2xl shrink-0" />
        }
      >
        <AdminSidebar
          session={session}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onLogout={handleLogout}
        />
      </Suspense>

      <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc] lg:rounded-2xl lg:border border-slate-200 shadow-xs lg:overflow-hidden">
        <Suspense
          fallback={
            <header className="h-14 bg-white border-b border-slate-200 px-5 shrink-0" />
          }
        >
          <AdminTopbar
            session={session}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        </Suspense>

        {children}
      </div>
    </div>
  );
}
