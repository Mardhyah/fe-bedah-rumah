"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import {
  MapPin,
  ShieldCheck,
  LayoutGrid,
  Calendar,
  ChevronDown,
  BarChart3,
  Clock,
  Layers,
  Activity,
  FileText,
  Wrench,
  Home,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
  Printer,
  RotateCcw,
  LogIn,
} from "lucide-react";
import { ProgramItem } from "@/components/MapComponent";
import HouseDetailModal from "@/components/HouseDetailModal";
import { INITIAL_UNITS, loadUnits, toProgramItem } from "@/services/houseService";

// Dynamic import Leaflet tanpa SSR
const MapView = dynamic(() => import("@/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-[#2B5748] font-bold text-sm">
      Memuat Peta Persebaran DKI Jakarta...
    </div>
  ),
});

export default function HomePage() {
  const [houses, setHouses] = useState<ProgramItem[]>(() =>
    INITIAL_UNITS.map(toProgramItem)
  );
  const [selectedWilayah, setSelectedWilayah] = useState<string>("Semua");
  const [selectedStatus, setSelectedStatus] = useState<string>("Semua");
  const [selectedKategori, setSelectedKategori] = useState<string>("Semua");

  // Toggle Panel Statistik (Floating Card Kanan)
  const [showStatistik, setShowStatistik] = useState<boolean>(true);

  // Modal Detail Berita Acara & Foto Rumah
  const [activeModalHouse, setActiveModalHouse] = useState<ProgramItem | null>(null);

  useEffect(() => {
    setHouses(loadUnits().map(toProgramItem));
  }, []);

  useEffect(() => {
    const handler = (e: any) => {
      const houseId = e.detail;
      const found = houses.find((d) => d.id === houseId);
      if (found) setActiveModalHouse(found);
    };
    window.addEventListener("openDetailModal", handler);
    return () => window.removeEventListener("openDetailModal", handler);
  }, [houses]);

  // Fungsi refresh peta & reset semua filter tanpa perlu reload (F5)
  const handleRefresh = () => {
    setHouses(loadUnits().map(toProgramItem));
    setSelectedWilayah("Semua");
    setSelectedStatus("Semua");
    setSelectedKategori("Semua");
    setActiveModalHouse(null);
    window.dispatchEvent(new CustomEvent("resetMap"));
  };

  const filteredData = useMemo(() => {
    return houses.filter((item) => {
      const matchWilayah = selectedWilayah === "Semua" || item.wilayah === selectedWilayah;
      const matchStatus = selectedStatus === "Semua" || item.status === selectedStatus;
      return matchWilayah && matchStatus;
    });
  }, [houses, selectedWilayah, selectedStatus]);

  // Hitung jumlah masing-masing status
  const countPengajuan = filteredData.filter((d) => d.status === "Pengajuan").length;
  const countPengerjaan = filteredData.filter((d) => d.status === "Pengerjaan").length;
  const countTerbangun = filteredData.filter((d) => d.status === "Rumah Terbangun").length;
  const countDibayarkan = filteredData.filter((d) => d.status === "Dibayarkan").length;

  // Breakdown per wilayah untuk panel kanan
  const wilayahStats = useMemo(() => {
    const listWilayah = [
      "Jakarta Pusat",
      "Jakarta Utara",
      "Jakarta Barat",
      "Jakarta Selatan",
      "Jakarta Timur",
      "Kepulauan Seribu",
    ];

    return listWilayah.map((w) => {
      const items = houses.filter((d) => d.wilayah === w);
      return {
        nama: w,
        total: items.length,
        pengajuan: items.filter((d) => d.status === "Pengajuan").length,
        pengerjaan: items.filter((d) => d.status === "Pengerjaan").length,
        terbangun: items.filter((d) => d.status === "Rumah Terbangun").length,
        dibayarkan: items.filter((d) => d.status === "Dibayarkan").length,
      };
    });
  }, [houses]);

  const totalAllPengajuan = houses.filter((d) => d.status === "Pengajuan").length;
  const totalAllPengerjaan = houses.filter((d) => d.status === "Pengerjaan").length;
  const totalAllTerbangun = houses.filter((d) => d.status === "Rumah Terbangun").length;
  const totalAllDibayarkan = houses.filter((d) => d.status === "Dibayarkan").length;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#f8fafc] overflow-hidden font-sans select-none text-slate-800">
      {/* 1. TOP NAVBAR */}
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

        {/* Menu Navigasi Tengah & Toggle Statistik */}
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#273338]">
            <button className="flex items-center gap-1 hover:text-[#2B5748] transition">
              Tentang Program <ChevronDown className="w-3.5 h-3.5 text-[#618764]" />
            </button>
            <button className="flex items-center gap-1 hover:text-[#2B5748] transition">
              Data Penyaluran <ChevronDown className="w-3.5 h-3.5 text-[#618764]" />
            </button>
            <span className="text-[#2B5748] font-bold border-b-2 border-[#2B5748] pb-1">
              Peta Sebaran
            </span>

          </nav>

          <div className="flex items-center gap-2.5">
            {/* <button
              onClick={() => setShowStatistik(!showStatistik)}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition cursor-pointer ${showStatistik
                ? "bg-[#2B5748] text-white border-[#2B5748] shadow-xs"
                : "bg-white text-[#2B5748] border-[#618764]/40 hover:bg-slate-50"
                }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Statistik Wilayah</span>
            </button> */}

            <Link
              href="/login"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-[#618764]/40 bg-white text-[#273338] hover:text-[#2B5748] hover:bg-slate-50 transition"
            >
              <LogIn className="w-3.5 h-3.5 text-[#2B5748]" />
              <span>Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. SUB-BAR: JUDUL & TANGGAL */}
      <div className="h-11 bg-[#9CB080]/15 border-b border-[#618764]/30 px-6 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-[#273338]">
            <span className="text-[#2B5748] font-extrabold">BAZNAS (BAZIS) </span>
            <span className="text-[#618764]">DKI Jakarta</span>
          </h2>
          <span className="text-xs text-[#618764] font-medium">| Persebaran Program Bedah Rumah</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#2B5748] bg-white border border-[#9CB080] px-3 py-1 rounded-md font-semibold shadow-2xs">
          <Calendar className="w-3.5 h-3.5 text-[#2B5748]" />
          <span>Tahun Anggaran 2026</span>
        </div>
      </div>

      {/* 3. AREA UTAMA: SIDEBAR KIRI + MAP CONTAINER DENGAN STATISTIK WILAYAH DI KANAN */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4 relative">
        {/* SIDEBAR FILTER & STATUS KETERANGAN UNIT (KIRI) */}
        <aside className="w-72 bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-4 shadow-xs shrink-0 z-20 overflow-y-auto no-scrollbar">
          {/* Filter 1: SKPD / Wilayah */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#273338]">
              <MapPin className="w-3.5 h-3.5 text-[#618764]" />
              <span>Wilayah</span>
            </div>
            <div className="relative">
              <select
                value={selectedWilayah}
                onChange={(e) => setSelectedWilayah(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white transition appearance-none cursor-pointer"
              >
                <option value="Semua">Semua Wilayah DKI</option>
                <option value="Jakarta Pusat">Jakarta Pusat</option>
                <option value="Jakarta Utara">Jakarta Utara</option>
                <option value="Jakarta Barat">Jakarta Barat</option>
                <option value="Jakarta Selatan">Jakarta Selatan</option>
                <option value="Jakarta Timur">Jakarta Timur</option>
                <option value="Kepulauan Seribu">Kepulauan Seribu</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Filter 2: Status Pelaksanaan */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#273338]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#618764]" />
              <span>Status Pelaksanaan</span>
            </div>
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white transition appearance-none cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                <option value="Pengajuan">Pengajuan (Verifikasi)</option>
                <option value="Pengerjaan">Pengerjaan Fisik</option>
                <option value="Rumah Terbangun">Rumah Terbangun 100%</option>
                <option value="Dibayarkan">Bantuan Dibayarkan</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Card Status Keterangan Unit (Sesuai Gambar 2) */}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#273338] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#618764]" />
                Status Unit
              </span>
              <span className="text-[10px] font-bold text-[#2B5748] bg-[#9CB080]/20 px-2 py-0.5 rounded-full">
                {filteredData.length} Rumah
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-xs font-semibold">
              {/* Pengajuan */}
              <button
                onClick={() => setSelectedStatus(selectedStatus === "Pengajuan" ? "Semua" : "Pengajuan")}
                className={`flex items-center justify-between p-2 rounded-lg border transition ${selectedStatus === "Pengajuan"
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-blue-50/60 hover:bg-blue-50 text-blue-900 border-blue-100"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-blue-500 text-white flex items-center justify-center">
                    <FileText className="w-3 h-3" />
                  </div>
                  <span>Pengajuan</span>
                </div>
                <span className="font-bold">{countPengajuan}</span>
              </button>

              {/* Pengerjaan */}
              <button
                onClick={() => setSelectedStatus(selectedStatus === "Pengerjaan" ? "Semua" : "Pengerjaan")}
                className={`flex items-center justify-between p-2 rounded-lg border transition ${selectedStatus === "Pengerjaan"
                  ? "bg-orange-600 text-white border-orange-600 shadow-xs"
                  : "bg-orange-50/60 hover:bg-orange-50 text-orange-900 border-orange-100"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-orange-500 text-white flex items-center justify-center">
                    <Wrench className="w-3 h-3" />
                  </div>
                  <span>Pengerjaan</span>
                </div>
                <span className="font-bold">{countPengerjaan}</span>
              </button>

              {/* Rumah Terbangun */}
              <button
                onClick={() =>
                  setSelectedStatus(selectedStatus === "Rumah Terbangun" ? "Semua" : "Rumah Terbangun")
                }
                className={`flex items-center justify-between p-2 rounded-lg border transition ${selectedStatus === "Rumah Terbangun"
                  ? "bg-pink-600 text-white border-pink-600 shadow-xs"
                  : "bg-pink-50/60 hover:bg-pink-50 text-pink-900 border-pink-100"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-pink-500 text-white flex items-center justify-center">
                    <Home className="w-3 h-3" />
                  </div>
                  <span>Rumah Terbangun</span>
                </div>
                <span className="font-bold">{countTerbangun}</span>
              </button>

              {/* Dibayarkan */}
              <button
                onClick={() => setSelectedStatus(selectedStatus === "Dibayarkan" ? "Semua" : "Dibayarkan")}
                className={`flex items-center justify-between p-2 rounded-lg border transition ${selectedStatus === "Dibayarkan"
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-emerald-50/60 hover:bg-emerald-50 text-emerald-900 border-emerald-100"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-emerald-600 text-white flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span>Dibayarkan</span>
                </div>
                <span className="font-bold">{countDibayarkan}</span>
              </button>
            </div>
          </div>

          {/* Catatan Kaki Bawah */}
          <div className="mt-auto pt-3 border-t border-slate-100 text-[10px] text-slate-400 leading-relaxed">
            <p className="flex items-start gap-1">
              <span className="text-[#2B5748] font-bold">*</span>
              Titik sebaran rumah mustahik bersumber dari data verifikasi lapangan BAZNAS (BAZIS) DKI Jakarta.
            </p>
          </div>
        </aside>

        {/* AREA PETA KANAN (DENGAN FLOATING STATISTIK WILAYAH) */}
        <main className="flex-1 h-full rounded-2xl border border-slate-200 overflow-hidden relative shadow-xs bg-slate-100 flex flex-col">
          {/* BADGE TOTAL LAPORAN & TOMBOL REFRESH DI TENGAH ATAS */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            <div className="bg-white/95 backdrop-blur-sm border border-[#9CB080] px-4 py-1.5 rounded-full shadow-md flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2B5748] animate-ping" />
              <span className="text-xs font-bold text-[#273338]">
                {filteredData.length} Rumah ditemukan
              </span>
            </div>

            <button
              onClick={handleRefresh}
              className="bg-white/95 hover:bg-white text-slate-700 hover:text-[#2B5748] border border-slate-200 hover:border-[#2B5748]/40 px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 text-xs font-bold transition hover:scale-105 cursor-pointer"
              title="Refresh peta & kembalikan posisi ke awal"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#2B5748]" />
              <span>Refresh</span>
            </button>
          </div>

          {/* PANEL KANAN: MODEL TABEL REKAP 4 STATUS PROGRES LENGKAP - COMPACT W-80 */}
          {showStatistik && (
            <aside className="absolute top-4 right-4 z-20 w-80 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-3.5 shadow-xl text-slate-800 flex flex-col animate-in fade-in slide-in-from-right duration-200">
              {/* Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                    Rekapitulasi Wilayah
                  </h3>
                  <p className="text-[10px] text-slate-400">Sebaran 6 Kota/Kabupaten</p>
                </div>
                <button
                  onClick={() => setShowStatistik(false)}
                  className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
                  title="Tutup"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Tabel Rekap 4 Status Progres Ringkas */}
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-semibold bg-slate-50/50 text-[10px]">
                    <th className="py-1 px-1">Wilayah</th>
                    <th className="py-1 px-1 text-center text-blue-700" title="Pengajuan">Usul</th>
                    <th className="py-1 px-1 text-center text-orange-700" title="Pengerjaan">Kerja</th>
                    <th className="py-1 px-1 text-center text-pink-700" title="Rumah Terbangun">Bangun</th>
                    <th className="py-1 px-1 text-center text-emerald-700" title="Bantuan Dibayarkan">Bayar</th>
                    <th className="py-1 px-1 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[10.5px]">
                  {wilayahStats.map((w) => {
                    const isSelected = selectedWilayah === w.nama;
                    const dotColor =
                      w.nama === "Jakarta Pusat"
                        ? "#f59e0b"
                        : w.nama === "Jakarta Utara"
                        ? "#38bdf8"
                        : w.nama === "Jakarta Barat"
                        ? "#a78bfa"
                        : w.nama === "Jakarta Selatan"
                        ? "#10b981"
                        : w.nama === "Jakarta Timur"
                        ? "#f43f5e"
                        : "#14b8a6";

                    return (
                      <tr
                        key={w.nama}
                        onClick={() =>
                          setSelectedWilayah(isSelected ? "Semua" : w.nama)
                        }
                        className={`transition cursor-pointer ${
                          isSelected
                            ? "bg-slate-100 font-bold border-l-3 border-[#2B5748]"
                            : "hover:bg-slate-50"
                        }`}
                        title={`Klik untuk zoom & arsir wilayah ${w.nama}`}
                      >
                        <td className="py-1.5 px-1 font-medium text-slate-800 whitespace-nowrap flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/10"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span>{w.nama}</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-blue-700 font-bold bg-blue-50/90 px-1 py-0.5 rounded text-[10px]">
                            {w.pengajuan}
                          </span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-orange-700 font-bold bg-orange-50/90 px-1 py-0.5 rounded text-[10px]">
                            {w.pengerjaan}
                          </span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-pink-700 font-bold bg-pink-50/90 px-1 py-0.5 rounded text-[10px]">
                            {w.terbangun}
                          </span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-emerald-700 font-bold bg-emerald-50/90 px-1 py-0.5 rounded text-[10px]">
                            {w.dibayarkan}
                          </span>
                        </td>
                        <td className="py-1.5 px-1 text-right font-extrabold text-slate-800 whitespace-nowrap">
                          {w.total} Unit
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr
                    onClick={() => setSelectedWilayah("Semua")}
                    className={`border-t-2 border-slate-200 font-bold text-slate-900 text-[10.5px] cursor-pointer transition ${
                      selectedWilayah === "Semua"
                        ? "bg-emerald-50/80"
                        : "bg-slate-50/80 hover:bg-slate-100"
                    }`}
                    title="Klik untuk melihat seluruh wilayah DKI Jakarta"
                  >
                    <td className="py-1.5 px-1 font-bold">Total DKI</td>
                    <td className="py-1.5 px-0.5 text-center text-blue-700 font-bold">{totalAllPengajuan}</td>
                    <td className="py-1.5 px-0.5 text-center text-orange-700 font-bold">{totalAllPengerjaan}</td>
                    <td className="py-1.5 px-0.5 text-center text-pink-700 font-bold">{totalAllTerbangun}</td>
                    <td className="py-1.5 px-0.5 text-center text-emerald-700 font-bold">{totalAllDibayarkan}</td>
                    <td className="py-1.5 px-1 text-right text-emerald-900 font-black whitespace-nowrap">{houses.length} Unit</td>
                  </tr>
                </tfoot>
              </table>
            </aside>
          )}

          {/* Tombol buka statistik jika ditutup */}
          {!showStatistik && (
            <button
              onClick={() => setShowStatistik(true)}
              className="absolute top-4 right-4 z-20 bg-white/95 hover:bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1.5 text-xs font-bold text-[#273338] transition hover:scale-105"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#2B5748]" />
              <span>Buka Statistik</span>
            </button>
          )}

          {/* CONTAINER MAP */}
          <div className="w-full h-full relative flex-1">
            <MapView
              items={filteredData}
              selectedWilayah={selectedWilayah}
              onSelectWilayah={setSelectedWilayah}
            />
          </div>
        </main>
      </div>

      {/* SIDE DRAWER DETAIL RUMAH & BERITA ACARA */}
      <HouseDetailModal
        house={activeModalHouse}
        onClose={() => setActiveModalHouse(null)}
      />
    </div>
  );
}
