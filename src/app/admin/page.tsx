"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Wrench,
} from "lucide-react";
import { STATUS_FLOW, WILAYAH_TARGETS_2026 } from "@/constants/statusFlow";
import { getAuthSession } from "@/services/authService";
import {
  filterUnitsForSession,
  INITIAL_UNITS,
  loadUnits,
} from "@/services/houseService";
import { AuthSession } from "@/types/auth";
import { BedahRumahUnit } from "@/types/house";

export default function AdminSummaryDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [units, setUnits] = useState<BedahRumahUnit[]>(INITIAL_UNITS);

  useEffect(() => {
    setSession(getAuthSession());
    setUnits(loadUnits());
  }, []);

  const scopedUnits = useMemo(
    () => filterUnitsForSession(units, session),
    [units, session]
  );

  const countPengajuan = scopedUnits.filter((u) => u.status === "Pengajuan").length;
  const countPengerjaan = scopedUnits.filter((u) => u.status === "Pengerjaan").length;
  const countTerbangun = scopedUnits.filter((u) => u.status === "Rumah Terbangun").length;
  const countSelesai = scopedUnits.filter((u) => u.status === "Dibayarkan").length;

  const urgentUnits = useMemo(
    () =>
      scopedUnits.filter(
        (u) =>
          u.isOverSla ||
          u.hasOpenDefect ||
          u.statusKode === "ST-02" ||
          u.statusKode === "ST-03" ||
          u.statusKode === "ST-06"
      ),
    [scopedUnits]
  );

  const targetRows = useMemo(() => {
    return WILAYAH_TARGETS_2026.filter(
      (t) =>
        session?.role !== "adminwilayah" ||
        !session.wilayah ||
        t.wilayah === session.wilayah
    ).map((t) => {
      const list = scopedUnits.filter((u) => u.wilayah === t.wilayah);
      const diajukan = list.length;
      const disetujuiBa = list.filter(
        (u) => !["ST-01", "ST-02", "ST-03", "ST-04", "ST-05", "ST-06", "ST-07"].includes(u.statusKode)
      ).length;
      const selesaiBangun = list.filter((u) =>
        ["ST-12", "ST-13", "ST-14"].includes(u.statusKode)
      ).length;
      const dicairkan = list.filter((u) => u.statusKode === "ST-14").length;
      const totalRab = list.reduce((sum, u) => sum + u.biaya, 0);
      const capaianPersen = t.targetUnit > 0 ? Math.round((diajukan / t.targetUnit) * 100) : 0;

      return {
        ...t,
        diajukan,
        disetujuiBa,
        selesaiBangun,
        dicairkan,
        totalRab,
        capaianPersen,
      };
    });
  }, [scopedUnits, session]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
      {/* 1. KARTU RINGKASAN 4 KELOMPOK STATUS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">
              Dalam Pengajuan (ST-01 – ST-08)
            </span>
            <span className="text-2xl font-extrabold text-blue-700 mt-0.5 block">
              {countPengajuan} <span className="text-xs font-semibold text-slate-400">unit</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">
              Dalam Pengerjaan (ST-09 – ST-11)
            </span>
            <span className="text-2xl font-extrabold text-orange-600 mt-0.5 block">
              {countPengerjaan} <span className="text-xs font-semibold text-slate-400">unit</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">
              Menunggu Transfer (ST-12 – ST-13)
            </span>
            <span className="text-2xl font-extrabold text-pink-600 mt-0.5 block">
              {countTerbangun} <span className="text-xs font-semibold text-slate-400">unit</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">
              Selesai / Dicairkan (ST-14)
            </span>
            <span className="text-2xl font-extrabold text-[#2B5748] mt-0.5 block">
              {countSelesai} <span className="text-xs font-semibold text-slate-400">unit</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#2B5748] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 2. TARGET VS REALISASI PER WILAYAH + TINDAKAN SEGERA */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Tabel Target vs Realisasi (FR-46) */}
        <section className="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div>
              <h2 className="text-xs font-extrabold text-[#273338]">
                Capaian Target &amp; Realisasi Wilayah (TA 2026)
              </h2>
              <p className="text-[11px] text-slate-500">
                Total cakupan data aktif: {scopedUnits.length} unit rumah
              </p>
            </div>
            <Link
              href="/admin/pengajuan"
              className="text-xs font-bold text-[#2B5748] hover:underline flex items-center gap-1"
            >
              <span>Kelola Titik</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 font-bold">
                <tr>
                  <th className="py-2.5 px-4">Wilayah</th>
                  <th className="py-2.5 px-3 text-center">Target</th>
                  <th className="py-2.5 px-3 text-center">Diajukan</th>
                  <th className="py-2.5 px-3 text-center">Disetujui</th>
                  <th className="py-2.5 px-3 text-center">Selesai</th>
                  <th className="py-2.5 px-3 text-center">Cair</th>
                  <th className="py-2.5 px-4 text-right">Capaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11.5px]">
                {targetRows.map((row) => (
                  <tr key={row.wilayah} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                      {row.wilayah}
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold text-slate-600">
                      {row.targetUnit}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-blue-700">
                      {row.diajukan}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-700">
                      {row.disetujuiBa}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-pink-700">
                      {row.selesaiBangun}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700">
                      {row.dicairkan}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <span
                        className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                          row.capaianPersen >= 100
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {row.capaianPersen}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Daftar Unit Butuh Perhatian / Lewat SLA */}
        <section className="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <div>
                <h2 className="text-xs font-extrabold text-[#273338]">
                  Unit Butuh Tindakan &amp; Pemantauan SLA
                </h2>
                <p className="text-[11px] text-slate-500">
                  {urgentUnits.length} unit menunggu verifikasi, revisi, atau perbaikan defect
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {urgentUnits.slice(0, 8).map((u) => {
              const meta = STATUS_FLOW[u.statusKode];
              return (
                <div
                  key={u.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#2B5748]">
                        {u.id}
                      </span>
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {u.nama}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {u.wilayah} • {meta.label}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {u.isOverSla && (
                      <span className="text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">
                        Lewat SLA
                      </span>
                    )}
                    {u.hasOpenDefect && (
                      <span className="text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded">
                        Ada Defect
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${meta.badgeClass}`}
                    >
                      {u.statusKode}
                    </span>
                  </div>
                </div>
              );
            })}

            {urgentUnits.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">
                Tidak ada unit yang tertahan atau melewati SLA.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
