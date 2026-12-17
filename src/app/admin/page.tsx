"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  MapPin,
  MoreVertical,
  Plus,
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

function formatRingkasJuta(nominal: number): string {
  if (nominal >= 1_000_000_000) {
    return `Rp ${(nominal / 1_000_000_000).toFixed(2).replace(".", ",")} M`;
  }
  return `Rp ${(nominal / 1_000_000).toFixed(1).replace(".", ",")} Jt`;
}

function getActionHref(u: BedahRumahUnit): string {
  if (u.statusKode === "ST-02" || u.statusKode === "ST-03") {
    return "/admin/verifikasi";
  }
  if (u.statusKode === "ST-06" || u.statusKode === "ST-07") {
    return "/admin/rab-persetujuan";
  }
  if (u.statusKode === "ST-12" || u.statusKode === "ST-13") {
    return "/admin/pencairan";
  }
  return `/admin/pengajuan/${u.id}`;
}

function getPastelCardStyle(u: BedahRumahUnit) {
  if (u.isOverSla || u.hasOpenDefect || u.statusKode === "ST-03") {
    return {
      card: "bg-rose-50/90 border-rose-100 hover:bg-rose-100/70",
      iconBox: "bg-rose-100 text-rose-600",
      badge: "text-rose-700",
    };
  }
  if (u.statusKode === "ST-06" || u.statusKode === "ST-07") {
    return {
      card: "bg-amber-50/90 border-amber-100 hover:bg-amber-100/70",
      iconBox: "bg-amber-100 text-amber-700",
      badge: "text-amber-700",
    };
  }
  if (u.statusKode === "ST-02") {
    return {
      card: "bg-indigo-50/80 border-indigo-100 hover:bg-indigo-100/60",
      iconBox: "bg-indigo-100 text-indigo-600",
      badge: "text-indigo-700",
    };
  }
  return {
    card: "bg-emerald-50/80 border-emerald-100 hover:bg-emerald-100/60",
    iconBox: "bg-emerald-100 text-[#48694D]",
    badge: "text-[#35503A]",
  };
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function StageFolderIcon({
  id,
  backColor,
  frontStart,
  frontEnd,
}: {
  id: string;
  backColor: string;
  frontStart: string;
  frontEnd: string;
}) {
  return (
    <svg viewBox="0 0 48 42" className="w-11 h-10 shrink-0 drop-shadow-xs" aria-hidden="true">
      <defs>
        <linearGradient id={`folder-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={frontStart} />
          <stop offset="100%" stopColor={frontEnd} />
        </linearGradient>
      </defs>
      <path
        d="M6 7C6 4.79 7.79 3 10 3H18.5C19.8 3 21.02 3.63 21.77 4.69L24 7.8H40C42.21 7.8 44 9.59 44 11.8V16H6V7Z"
        fill={backColor}
      />
      <rect
        x="4"
        y="10"
        width="40"
        height="28"
        rx="6"
        fill={`url(#folder-${id})`}
      />
      <rect
        x="7"
        y="12"
        width="34"
        height="3.5"
        rx="1.75"
        fill="rgba(255,255,255,0.28)"
      />
    </svg>
  );
}

export default function AdminSummaryDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [units, setUnits] = useState<BedahRumahUnit[]>(INITIAL_UNITS);
  const [activeChartIdx, setActiveChartIdx] = useState<number | null>(null);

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
  const totalUnit = scopedUnits.length;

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
        (u) =>
          !["ST-01", "ST-02", "ST-03", "ST-04", "ST-05", "ST-06", "ST-07"].includes(
            u.statusKode
          )
      ).length;
      const selesaiBangun = list.filter((u) =>
        ["ST-12", "ST-13", "ST-14"].includes(u.statusKode)
      ).length;
      const dicairkan = list.filter((u) => u.statusKode === "ST-14").length;
      const totalRab = list.reduce((sum, u) => sum + u.biaya, 0);
      const capaianPersen =
        t.targetUnit > 0 ? Math.round((diajukan / t.targetUnit) * 100) : 0;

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

  const totalRabAktif = useMemo(
    () => scopedUnits.reduce((sum, u) => sum + u.biaya, 0),
    [scopedUnits]
  );

  const chartSeries = useMemo(() => {
    if (targetRows.length > 1) {
      return targetRows.map((r) => ({
        label: r.wilayah,
        fullLabel: r.wilayah,
        value: r.diajukan,
        subLabel: `${r.diajukan}/${r.targetUnit} unit`,
      }));
    }
    return [
      { label: "Dalam Pengajuan", fullLabel: "Dalam Pengajuan", value: countPengajuan, subLabel: `${countPengajuan} unit` },
      { label: "Dalam Pengerjaan", fullLabel: "Dalam Pengerjaan", value: countPengerjaan, subLabel: `${countPengerjaan} unit` },
      { label: "Rumah Terbangun", fullLabel: "Rumah Terbangun", value: countTerbangun, subLabel: `${countTerbangun} unit` },
      { label: "Dibayarkan (SI)", fullLabel: "Dibayarkan (SI)", value: countSelesai, subLabel: `${countSelesai} unit` },
    ];
  }, [targetRows, countPengajuan, countPengerjaan, countTerbangun, countSelesai]);

  const chartGeometry = useMemo(() => {
    const width = 580;
    const height = 192;
    const padX = 52;
    const padTop = 44;
    const padBottom = 40;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;
    const maxVal = Math.max(4, ...chartSeries.map((d) => d.value));

    const points = chartSeries.map((d, idx) => {
      const x =
        chartSeries.length === 1
          ? width / 2
          : padX + (idx * usableW) / (chartSeries.length - 1);
      const y = padTop + usableH - (d.value / maxVal) * usableH;
      return { ...d, x, y };
    });

    const peakIdx = points.reduce(
      (best, cur, i, arr) => (cur.value > arr[best].value ? i : best),
      0
    );

    return {
      width,
      height,
      padTop,
      usableH,
      maxVal,
      points,
      path: buildSmoothPath(points),
      peakIdx,
    };
  }, [chartSeries]);

  const selectedPointIdx =
    activeChartIdx !== null && activeChartIdx < chartGeometry.points.length
      ? activeChartIdx
      : chartGeometry.peakIdx;

  const statusCards = [
    {
      id: "pengajuan",
      label: "Pengajuan",
      href: "/admin/pengajuan",
      count: countPengajuan,
      backColor: "#1D4ED8",
      frontStart: "#60A5FA",
      frontEnd: "#2563EB",
    },
    {
      id: "pengerjaan",
      label: "Pengerjaan",
      href: "/admin/pengajuan",
      count: countPengerjaan,
      backColor: "#B45309",
      frontStart: "#FCD34D",
      frontEnd: "#F59E0B",
    },
    {
      id: "terbangun",
      label: "Terbangun",
      href: "/admin/pencairan",
      count: countTerbangun,
      backColor: "#BE185D",
      frontStart: "#FDA4AF",
      frontEnd: "#EC4899",
    },
    {
      id: "dibayarkan",
      label: "Dibayarkan",
      href: "/admin/pencairan",
      count: countSelesai,
      backColor: "#35503A",
      frontStart: "#84A98C",
      frontEnd: "#48694D",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5 min-w-0">
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#273338]">
                  Status Program Bedah Rumah
                </h2>
                <p className="text-xs text-slate-500">
                  Proporsi tahapan dari total {totalUnit} unit aktif (TA 2026) - Total RAB{" "}
                  <span className="font-bold text-[#35503A]">{formatRingkasJuta(totalRabAktif)}</span>
                </p>
              </div>
              <Link
                href="/admin/pengajuan"
                title="Buka Pengajuan & Titik"
                className="w-9 h-9 rounded-full bg-[#48694D] hover:bg-[#3B573F] text-white flex items-center justify-center shadow-xs transition shrink-0"
              >
                <Plus className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {statusCards.map((card) => {
                const pct =
                  totalUnit > 0 ? Math.round((card.count / totalUnit) * 100) : 0;
                return (
                  <div
                    key={card.label}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3.5 hover:border-slate-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <StageFolderIcon
                        id={card.id}
                        backColor={card.backColor}
                        frontStart={card.frontStart}
                        frontEnd={card.frontEnd}
                      />
                      <Link
                        href={card.href}
                        title={`Lihat ${card.label}`}
                        className="p-1 -mr-1 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-50 transition"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Link>
                    </div>

                    <div>
                      <div className="text-[13px] font-bold text-[#273338]">
                        {card.label}
                      </div>
                      <div className="flex items-baseline justify-between gap-2 mt-1">
                        <span className="text-2xl font-bold text-[#273338] tabular-nums leading-none">
                          {pct}%
                        </span>
                        <span className="text-xs font-semibold text-[#48694D] tabular-nums shrink-0">
                          {card.count} unit
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#273338]">
                  {targetRows.length > 1
                    ? "Grafik Sebaran Unit per Wilayah"
                    : "Grafik Distribusi Tahap Unit"}
                </h3>
                <p className="text-xs text-slate-500">
                  {chartGeometry.points[selectedPointIdx]?.fullLabel} —{" "}
                  {chartGeometry.points[selectedPointIdx]?.subLabel}
                </p>
              </div>
              <Link
                href="/admin/pengajuan"
                className="text-xs font-bold text-[#48694D] hover:underline inline-flex items-center gap-1"
              >
                <span>Lihat Peta &amp; Titik</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                className="w-full min-w-[440px] h-52 select-none"
                role="img"
                aria-label="Grafik sebaran unit bedah rumah"
              >
                <defs>
                  <linearGradient id="dashCurveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#48694D" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#48694D" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="dashPeakPill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#48694D" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#618764" stopOpacity="0.25" />
                  </linearGradient>
                </defs>

                {[0, 0.5, 1].map((ratio, idx) => {
                  const y =
                    chartGeometry.padTop +
                    chartGeometry.usableH * (1 - ratio);
                  const val = Math.round(chartGeometry.maxVal * ratio);
                  return (
                    <g key={idx}>
                      <line
                        x1={28}
                        y1={y}
                        x2={chartGeometry.width - 16}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                        strokeDasharray={ratio === 0 ? undefined : "3 4"}
                      />
                      <text
                        x={6}
                        y={y + 4}
                        fill="#94A3B8"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                <path
                  d={chartGeometry.path}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {chartGeometry.points.map((pt, idx) => {
                  const isSelected = idx === selectedPointIdx;
                  return (
                    <g
                      key={pt.label}
                      className="cursor-pointer"
                      onClick={() => setActiveChartIdx(idx)}
                      onMouseEnter={() => setActiveChartIdx(idx)}
                    >
                      {isSelected && (
                        <>
                          <rect
                            x={pt.x - 16}
                            y={Math.max(4, pt.y - 38)}
                            width={32}
                            height={34}
                            rx={10}
                            fill="url(#dashPeakPill)"
                          />
                          <text
                            x={pt.x}
                            y={Math.max(18, pt.y - 20)}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="11"
                            fontWeight="800"
                          >
                            {pt.value}
                          </text>
                        </>
                      )}

                      {!isSelected && (
                        <text
                          x={pt.x}
                          y={pt.y - 12}
                          textAnchor="middle"
                          fill="#475569"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {pt.value}
                        </text>
                      )}

                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 7 : 5}
                        fill="#FFFFFF"
                        stroke="#48694D"
                        strokeWidth={isSelected ? 3.5 : 2.5}
                      />

                      {(() => {
                        const parts = pt.label.split(" ");
                        const line1 = parts[0] || pt.label;
                        const line2 = parts.slice(1).join(" ");
                        return (
                          <text
                            x={pt.x}
                            y={line2 ? chartGeometry.height - 20 : chartGeometry.height - 10}
                            textAnchor="middle"
                            fill={isSelected ? "#273338" : "#64748B"}
                            fontSize="11"
                            fontWeight={isSelected ? "800" : "600"}
                          >
                            <tspan x={pt.x}>{line1}</tspan>
                            {line2 && (
                              <tspan x={pt.x} dy="13">
                                {line2}
                              </tspan>
                            )}
                          </text>
                        );
                      })()}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#273338]">
                  Capaian Wilayah (TA 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  Target kuota, unit disetujui BA, dan pencairan per wilayah
                </p>
              </div>
              <Link
                href="/admin/laporan"
                className="text-xs font-bold text-[#48694D] hover:underline"
              >
                Buka Laporan
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {targetRows.map((row) => (
                <div
                  key={row.wilayah}
                  className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[#273338] truncate">
                      {row.wilayah}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums truncate mt-0.5">
                      {row.diajukan} dari {row.targetUnit} unit - Cair {row.dicairkan}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 tabular-nums ${row.capaianPersen >= 100
                      ? "bg-emerald-50 text-[#35503A]"
                      : "bg-slate-100 text-slate-700"
                      }`}
                  >
                    {row.capaianPersen}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="xl:col-span-4 space-y-5 min-w-0">
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#273338]">
                  Butuh Tindakan Segera
                </h3>
                <p className="text-xs text-slate-500">
                  {urgentUnits.length} unit perlu verifikasi atau tindak lanjut
                </p>
              </div>
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="space-y-2.5">
              {urgentUnits.slice(0, 8).map((u) => {
                const meta = STATUS_FLOW[u.statusKode];
                const style = getPastelCardStyle(u);
                const flagLabel = u.isOverSla
                  ? "Lewat SLA"
                  : u.hasOpenDefect
                    ? "Ada Defect"
                    : u.statusKode;

                return (
                  <Link
                    key={u.id}
                    href={getActionHref(u)}
                    className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition ${style.card}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBox}`}
                      >
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#273338] truncate">
                          {u.id} - {u.nama}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {u.wilayah} - {meta.label}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-extrabold shrink-0 ${style.badge}`}
                    >
                      {flagLabel}
                    </span>
                  </Link>
                );
              })}

              {urgentUnits.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400 rounded-xl bg-slate-50">
                  Tidak ada unit yang tertahan atau melewati SLA.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
