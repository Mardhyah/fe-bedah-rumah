"use client";

import {
  MapPin,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  X,
  Printer,
  ImageIcon,
} from "lucide-react";
import { ProgramItem } from "./MapComponent";

interface HouseDetailModalProps {
  house: ProgramItem | null;
  onClose: () => void;
}

export default function HouseDetailModal({
  house,
  onClose,
}: HouseDetailModalProps) {
  if (!house) return null;

  // Persentase & status progres dinamis
  let progresPercent = 100;
  let statusBadgeText = "Selesai 100%";
  let statusBadgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
  let statusPencairan = "Sudah Dicairkan";

  if (house.status === "Pengajuan") {
    progresPercent = 20;
    statusBadgeText = "Tahap Verifikasi";
    statusBadgeClass = "bg-blue-50 text-blue-800 border-blue-200";
    statusPencairan = "Belum Dicairkan";
  } else if (house.status === "Pengerjaan") {
    progresPercent = 60;
    statusBadgeText = "Pengerjaan Fisik";
    statusBadgeClass = "bg-orange-50 text-orange-800 border-orange-200";
    statusPencairan = "Tahap 1 (50%)";
  } else if (house.status === "Rumah Terbangun") {
    progresPercent = 90;
    statusBadgeText = "Verifikasi Akhir";
    statusBadgeClass = "bg-pink-50 text-pink-800 border-pink-200";
    statusPencairan = "Menunggu BAST";
  }

  // Foto representatif Before, Proses, After
  const fotoSebelum =
    "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=400&q=75";
  const fotoProses =
    "https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=400&q=75";
  const fotoSesudah =
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=75";

  return (
    <>
      {/* Backdrop Transparan (Klik untuk Menutup) */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-2xs transition-opacity animate-in fade-in duration-200"
      />

      {/* SIDE-DRAWER PANEL (Meluncur Mulus dari Kanan Layar) */}
      <aside className="fixed top-0 right-0 z-50 h-full w-full max-w-md md:max-w-lg bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-300 text-slate-800 select-none">
        {/* 1. DRAWER HEADER */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#2B5748] flex items-center justify-center border border-emerald-200 shrink-0">
              <CheckCircle2 className="w-5 h-5 text-[#2B5748]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                {house.nama}
              </h3>
              <p className="text-[11px] text-slate-500 font-mono font-semibold">
                #{house.id} • BAZNAS (BAZIS) DKI Jakarta
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10.5px] font-bold px-2.5 py-1 rounded-full border ${statusBadgeClass}`}
            >
              {statusBadgeText}
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer"
              title="Tutup Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. DRAWER BODY (Scrollable) */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* A. 3 KATEGORI FOTO DOKUMENTASI (Geser / Slider Horizontal) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Dokumentasi Fisik Rumah
              </span>
              <span className="text-[10px] text-slate-400">
                Geser untuk melihat 3 tahap ➔
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {/* Foto 1: Sebelum */}
              <div className="w-44 shrink-0 h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group">
                <img
                  src={fotoSebelum}
                  alt="Sebelum"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                  0% Sebelum
                </span>
              </div>

              {/* Foto 2: Proses */}
              <div className="w-44 shrink-0 h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group flex items-center justify-center">
                {house.status === "Pengajuan" ? (
                  <div className="flex flex-col items-center justify-center text-slate-400 gap-1 text-center p-2">
                    <ImageIcon className="w-5 h-5" />
                    <span className="text-[10px]">Belum ada foto proses</span>
                  </div>
                ) : (
                  <>
                    <img
                      src={fotoProses}
                      alt="Proses"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 left-2 bg-orange-700/90 text-white text-[9px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                      50% Fisik
                    </span>
                  </>
                )}
              </div>

              {/* Foto 3: Sesudah */}
              <div className="w-44 shrink-0 h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group flex items-center justify-center">
                {house.status === "Pengajuan" || house.status === "Pengerjaan" ? (
                  <div className="flex flex-col items-center justify-center text-slate-400 gap-1 text-center p-2">
                    <ImageIcon className="w-5 h-5" />
                    <span className="text-[10px]">Belum selesai dibangun</span>
                  </div>
                ) : (
                  <>
                    <img
                      src={fotoSesudah}
                      alt="Sesudah"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 left-2 bg-[#2B5748]/90 text-white text-[9px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                      100% Selesai
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* B. INFORMASI DETAIL & STATUS */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            {/* Alamat */}
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Lokasi Rumah Mustahik
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {house.alamat}, {house.wilayah}
                </span>
              </div>
            </div>

            {/* Vendor / Pelaksana */}
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0 mt-0.5">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Pelaksana Konstruksi
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {house.status === "Pengajuan"
                    ? "Vendor belum ditugaskan"
                    : "Swakelola Masyarakat & BAZNAS Tanggap Bencana"}
                </span>
              </div>
            </div>

            {/* Tanggal Pengajuan */}
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-800 flex items-center justify-center shrink-0 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Tanggal Pengajuan
                </span>
                <span className="text-xs font-bold text-slate-800">
                  Diajukan 13 Nov 2026 (Tahun Anggaran 2026)
                </span>
              </div>
            </div>

            {/* Progres Bar */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Progres Pembangunan</span>
                <span className="text-[#2B5748]">{progresPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2B5748] rounded-full transition-all duration-500"
                  style={{ width: `${progresPercent}%` }}
                />
              </div>
            </div>

            {/* Dua Kotak Info: Nilai RAB & Status Pencairan */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-2xs">
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Nilai Bantuan (RAB)
                </span>
                <span className="text-xs font-extrabold text-[#2B5748]">
                  Rp {house.biaya.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-2xs">
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Status Pencairan
                </span>
                <span className="text-xs font-extrabold text-slate-800">
                  {statusPencairan}
                </span>
              </div>
            </div>
          </div>

          {/* C. RIWAYAT PROGRES PEMBANGUNAN (Timeline Log) */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#2B5748]" />
              Riwayat Progres Pembangunan
            </h4>
            <div className="space-y-2 pt-1 text-[11px]">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-slate-800">
                    Verifikasi Dokumen Kelayakan
                  </span>
                  <p className="text-slate-500 text-[10px]">
                    14 Nov 2026 • Asnaf Fakir/Miskin telah divalidasi oleh tim BAZNAS DKI.
                  </p>
                </div>
              </div>

              {house.status !== "Pengajuan" && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <span className="font-bold text-slate-800">
                      Survei Lapangan & Pengukuran Fisik
                    </span>
                    <p className="text-slate-500 text-[10px]">
                      18 Nov 2026 • Pengukuran kelayakan atap, sanitasi & struktur tanah selesai.
                    </p>
                  </div>
                </div>
              )}

              {house.status === "Dibayarkan" && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#2B5748] mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <span className="font-bold text-[#2B5748]">
                      Penyaluran Bantuan 100% Selesai
                    </span>
                    <p className="text-slate-500 text-[10px]">
                      20 Nov 2026 • Dana bantuan renovasi telah diserahkan & BAST ditandatangani.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. DRAWER FOOTER */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          >
            Tutup Panel
          </button>
          <button
            onClick={() =>
              alert("Fitur cetak Berita Acara PDF siap dihubungkan ke backend.")
            }
            className="px-4 py-2 text-xs font-bold text-white bg-[#2B5748] hover:bg-[#234539] rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Berita Acara</span>
          </button>
        </div>
      </aside>
    </>
  );
}
