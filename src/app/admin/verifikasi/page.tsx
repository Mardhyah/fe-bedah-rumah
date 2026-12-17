"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  Maximize2,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import {
  INITIAL_9_DOCUMENTS,
  SAMPLE_9_DOC_ASSETS,
  SAMPLE_HOUSE_CONDITION_PHOTOS,
} from "@/constants/documents";
import { STATUS_FLOW } from "@/constants/statusFlow";
import { canAccessMenu, getAuthSession } from "@/services/authService";
import {
  appendAuditEntry,
  countUploaded9Docs,
  filterUnitsForSession,
  INITIAL_UNITS,
  loadUnits,
  maskSensitiveNumber,
  normalize9Documents,
  saveUnits,
} from "@/services/houseService";
import { AuthSession } from "@/types/auth";
import { BedahRumahUnit, StatusCode, UnitDocument } from "@/types/house";

type VerifFilter = "ST-02" | "ST-03" | "ST-04" | "Semua";

export default function AdminVerifikasiPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [units, setUnits] = useState<BedahRumahUnit[]>(INITIAL_UNITS);
  const [statusFilter, setStatusFilter] = useState<VerifFilter>("ST-02");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeDocId, setActiveDocId] = useState<string>("DOC-01");

  const [draftDocs, setDraftDocs] = useState<UnitDocument[]>([]);
  const [generalNote, setGeneralNote] = useState("");
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);
    setUnits(loadUnits());
  }, []);

  const canView = session ? canAccessMenu(session.role, "verifikasi", "view") : true;
  const canApprove = session ? canAccessMenu(session.role, "verifikasi", "approve") : false;

  const scopedUnits = useMemo(
    () => filterUnitsForSession(units, session),
    [units, session]
  );

  const queueUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedUnits.filter((u) => {
      const matchStatus =
        statusFilter === "Semua"
          ? ["ST-01", "ST-02", "ST-03", "ST-04"].includes(u.statusKode)
          : u.statusKode === statusFilter;
      const matchQuery =
        !q ||
        u.id.toLowerCase().includes(q) ||
        u.nama.toLowerCase().includes(q) ||
        u.wilayah.toLowerCase().includes(q) ||
        u.alamat.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [scopedUnits, statusFilter, searchQuery]);

  const activeIndex = useMemo(() => {
    if (queueUnits.length === 0) return -1;
    if (selectedId) {
      const idx = queueUnits.findIndex((u) => u.id === selectedId);
      if (idx >= 0) return idx;
    }
    return 0;
  }, [queueUnits, selectedId]);

  const selectedUnit = activeIndex >= 0 ? queueUnits[activeIndex] : null;

  useEffect(() => {
    if (!selectedUnit) {
      setDraftDocs([]);
      setGeneralNote("");
      return;
    }
    setDraftDocs(normalize9Documents(selectedUnit.dokumen, selectedUnit.statusTanah));
    setGeneralNote("");
    setActiveDocId("DOC-01");
  }, [selectedUnit?.id, selectedUnit?.statusKode]);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const countByCode = (code: StatusCode) =>
    scopedUnits.filter((u) => u.statusKode === code).length;

  const goPrevUnit = () => {
    if (activeIndex > 0) {
      setSelectedId(queueUnits[activeIndex - 1].id);
    }
  };

  const goNextUnit = () => {
    if (activeIndex >= 0 && activeIndex < queueUnits.length - 1) {
      setSelectedId(queueUnits[activeIndex + 1].id);
    }
  };

  const activeDocIndex = INITIAL_9_DOCUMENTS.findIndex((d) => d.docId === activeDocId);
  const activeDocDef = INITIAL_9_DOCUMENTS[activeDocIndex >= 0 ? activeDocIndex : 0];
  const activeDocEntry = draftDocs.find((d) => d.docId === activeDocDef.docId);

  const goPrevDoc = () => {
    if (activeDocIndex > 0) {
      setActiveDocId(INITIAL_9_DOCUMENTS[activeDocIndex - 1].docId);
    }
  };

  const goNextDoc = () => {
    if (activeDocIndex >= 0 && activeDocIndex < INITIAL_9_DOCUMENTS.length - 1) {
      setActiveDocId(INITIAL_9_DOCUMENTS[activeDocIndex + 1].docId);
    }
  };

  const handleSetDocStatus = (
    docId: string,
    statusVerifikasi: "Sesuai" | "Tidak Sesuai"
  ) => {
    setDraftDocs((prev) =>
      prev.map((d) =>
        d.docId === docId
          ? {
            ...d,
            statusVerifikasi,
            catatan: statusVerifikasi === "Sesuai" ? undefined : d.catatan,
          }
          : d
      )
    );
  };

  const handleSetDocNote = (docId: string, catatan: string) => {
    setDraftDocs((prev) =>
      prev.map((d) => (d.docId === docId ? { ...d, catatan } : d))
    );
  };

  const handleMarkAllUploadedValid = () => {
    setDraftDocs((prev) =>
      prev.map((d) =>
        d.fileName ? { ...d, statusVerifikasi: "Sesuai", catatan: undefined } : d
      )
    );
  };

  const advanceAfterDecision = (currentId: string) => {
    const nextCandidate = queueUnits.find((u) => u.id !== currentId);
    setSelectedId(nextCandidate ? nextCandidate.id : null);
  };

  const handleReturnToWilayah = () => {
    if (!selectedUnit || !canApprove) return;
    const rejectedDocs = draftDocs.filter((d) => d.statusVerifikasi === "Tidak Sesuai");
    if (rejectedDocs.length === 0 && !generalNote.trim()) {
      showNotice(
        "err",
        "Tandai minimal 1 dokumen 'Tidak Sesuai' atau tulis catatan pengembalian."
      );
      return;
    }

    const summaryNote =
      generalNote.trim() ||
      rejectedDocs
        .map((d) => `${d.nama}${d.catatan ? `: ${d.catatan}` : " perlu diperbaiki"}`)
        .join("; ");

    const nextMeta = STATUS_FLOW["ST-03"];
    const updatedList = units.map((u) => {
      if (u.id !== selectedUnit.id) return u;
      return {
        ...u,
        statusKode: "ST-03" as StatusCode,
        status: nextMeta.mapGroup,
        progresPersen: nextMeta.progresDefault,
        isOverSla: false,
        slaHariTersisa: 0,
        dokumen: draftDocs,
        riwayatPengembalian: [
          {
            tanggal: new Date().toISOString().slice(0, 10),
            verifikator: session?.nama || "Tim Verifikator Provinsi",
            catatan: summaryNote,
            dokumenTidakSesuai: rejectedDocs.map((d) => d.nama),
          },
          ...(u.riwayatPengembalian || []),
        ],
        auditTrail: appendAuditEntry(
          u,
          session,
          "Kembalikan Pengajuan (ST-03)",
          `Berkas dikembalikan ke ${u.wilayah}: ${summaryNote}`
        ),
      };
    });

    setUnits(updatedList);
    saveUnits(updatedList);
    advanceAfterDecision(selectedUnit.id);
    showNotice("ok", `Unit ${selectedUnit.id} dikembalikan ke wilayah (ST-03).`);
  };

  const handleApproveAdministration = () => {
    if (!selectedUnit || !canApprove) return;

    const missingOrInvalid = draftDocs.filter(
      (d) => d.wajib && (!d.fileName || d.statusVerifikasi !== "Sesuai")
    );
    if (missingOrInvalid.length > 0) {
      setActiveDocId(missingOrInvalid[0].docId);
      showNotice(
        "err",
        `Semua dokumen wajib harus terunggah dan bertanda 'Sesuai' (cek: ${missingOrInvalid[0].nama}).`
      );
      return;
    }

    const nextMeta = STATUS_FLOW["ST-04"];
    const updatedList = units.map((u) => {
      if (u.id !== selectedUnit.id) return u;
      return {
        ...u,
        statusKode: "ST-04" as StatusCode,
        status: nextMeta.mapGroup,
        progresPersen: nextMeta.progresDefault,
        isOverSla: false,
        slaHariTersisa: 0,
        dokumen: draftDocs,
        auditTrail: appendAuditEntry(
          u,
          session,
          "Setujui Administrasi (ST-04)",
          `9 dokumen dinyatakan lengkap dan sesuai oleh ${session?.nama || "Verifikator"}`
        ),
      };
    });

    setUnits(updatedList);
    saveUnits(updatedList);
    advanceAfterDecision(selectedUnit.id);
    showNotice(
      "ok",
      `Unit ${selectedUnit.id} disetujui administrasi (ST-04), siap tahap survei RLH.`
    );
  };

  if (!canView) {
    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2 shadow-xs">
          <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="text-sm font-extrabold text-[#273338]">
            Menu Verifikasi Tidak Tersedia
          </h2>
          <p className="text-xs text-slate-500">
            Peran {session?.roleLabel || "Anda"} tidak memiliki akses ke halaman verifikasi administrasi.
          </p>
        </div>
      </div>
    );
  }

  const validCount = draftDocs.filter((d) => d.statusVerifikasi === "Sesuai").length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-4 gap-3">
      <section className="space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-3 pt-1.5">
          {(
            [
              {
                key: "ST-02" as VerifFilter,
                label: "Menunggu Verifikasi",
                count: countByCode("ST-02"),
                badgeBg: "bg-[#2B5748]",
              },
              {
                key: "ST-03" as VerifFilter,
                label: "Dikembalikan ke Wilayah",
                count: countByCode("ST-03"),
                badgeBg: "bg-red-600",
              },
              {
                key: "ST-04" as VerifFilter,
                label: "Disetujui / Tahap Survei",
                count: countByCode("ST-04"),
                badgeBg: "bg-[#618764]",
              },
              {
                key: "Semua" as VerifFilter,
                label: "Semua Tahap Awal",
                count: scopedUnits.filter((u) =>
                  ["ST-01", "ST-02", "ST-03", "ST-04"].includes(u.statusKode)
                ).length,
                badgeBg: "bg-slate-600",
              },
            ]
          ).map((item) => {
            const active = statusFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setStatusFilter(item.key);
                  setSelectedId(null);
                }}
                className={`relative px-4 py-2 rounded-lg bg-white text-[13px] transition cursor-pointer ${
                  active
                    ? "border-2 border-[#2B5748] text-[#2B5748] font-bold shadow-xs"
                    : "border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1.5 rounded-full text-white text-xs font-mono font-bold flex items-center justify-center shadow-xs ${item.badgeBg}`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          {selectedUnit ? (
            <select
              value={selectedUnit.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="flex-1 min-w-[260px] text-[13px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-[#273338] outline-none focus:border-[#2B5748] cursor-pointer"
              title="Lompat langsung ke unit dalam antrian"
            >
              {queueUnits.map((u, idx) => (
                <option key={u.id} value={u.id}>
                  {idx + 1} dari {queueUnits.length} - {u.id} - {u.nama} ({u.wilayah},{" "}
                  {countUploaded9Docs(u.dokumen)} dari 9 dokumen
                  {u.isOverSla ? ", Lewat SLA" : ""})
                </option>
              ))}
            </select>
          ) : (
            <span className="flex-1 text-[13px] text-slate-400">
              Tidak ada unit pada antrian ini
            </span>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedId(null);
              }}
              placeholder="Cari unit / wilayah..."
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-2 w-48 outline-none focus:border-[#2B5748] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 text-[13px] font-bold shrink-0">
            <button
              type="button"
              onClick={goPrevUnit}
              disabled={activeIndex <= 0}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              onClick={goNextUnit}
              disabled={activeIndex < 0 || activeIndex >= queueUnits.length - 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-[#2B5748] hover:bg-emerald-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {notice && (
        <div
          className={`text-[13px] font-semibold px-4 py-2.5 rounded-xl border flex items-center gap-2 shrink-0 ${notice.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-[#2B5748]"
              : "bg-red-50 border-red-200 text-red-700"
            }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {!selectedUnit ? (
        <div className="flex-1 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center p-8 text-slate-400">
          <FileCheck2 className="w-9 h-9 mb-2 opacity-60" />
          <p className="text-xs font-semibold text-slate-500">
            Tidak ada pengajuan pada filter {statusFilter}.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row gap-3 overflow-hidden min-h-0">
          <section className="flex-1 bg-slate-100 rounded-xl border border-slate-200 flex flex-col overflow-hidden min-h-[320px]">
            <div className="bg-white px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-bold text-[#273338]">
                    {selectedUnit.id} — {selectedUnit.nama}
                  </h3>
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {STATUS_FLOW[selectedUnit.statusKode].label} ({selectedUnit.statusKode})
                  </span>
                  {selectedUnit.isOverSla && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Lewat batas SLA</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedUnit.alamat}, {selectedUnit.wilayah}
                </p>
              </div>

              <Link
                href={`/admin/pengajuan/${selectedUnit.id}`}
                className="text-xs font-semibold text-[#2B5748] bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Profil Lengkap</span>
              </Link>
            </div>

            <div className="flex-1 p-3 lg:p-4 overflow-y-auto flex items-center justify-center">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm w-full max-w-3xl p-6 space-y-4 my-auto">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="text-xs font-bold text-[#618764] uppercase tracking-wider">
                      Pratinjau Dokumen {activeDocIndex + 1} dari 9
                    </div>
                    <h4 className="text-base font-extrabold text-[#273338] mt-0.5">
                      {activeDocDef.nama}
                    </h4>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${activeDocEntry?.statusVerifikasi === "Sesuai"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : activeDocEntry?.statusVerifikasi === "Tidak Sesuai"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                  >
                    {activeDocEntry?.statusVerifikasi || "Menunggu"}
                  </span>
                </div>

                {activeDocEntry?.fileName ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#2B5748] min-w-0 truncate">
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="truncate">{activeDocEntry.fileName}</span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-slate-500">
                          Diunggah {activeDocEntry.uploadedAt || "-"}
                        </span>
                        {SAMPLE_9_DOC_ASSETS[activeDocDef.docId] && (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomImage({
                                src: SAMPLE_9_DOC_ASSETS[activeDocDef.docId],
                                title: `${activeDocDef.nama} (${selectedUnit.id})`,
                              })
                            }
                            className="text-xs font-bold text-[#2B5748] bg-white hover:bg-emerald-50 border border-slate-200 px-2.5 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Perbesar</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {activeDocDef.docId === "DOC-09" ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        {SAMPLE_HOUSE_CONDITION_PHOTOS.map((foto) => (
                          <button
                            key={foto.label}
                            type="button"
                            onClick={() =>
                              setZoomImage({
                                src: foto.src,
                                title: `${foto.label} - ${selectedUnit.nama}`,
                              })
                            }
                            className="group bg-white border border-slate-200 rounded-lg overflow-hidden text-left hover:border-[#2B5748] transition cursor-pointer"
                          >
                            <div className="h-44 w-full bg-slate-200 overflow-hidden">
                              <img
                                src={foto.src}
                                alt={foto.label}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                              />
                            </div>
                            <div className="px-2.5 py-1.5 flex items-center justify-between">
                              <span className="text-xs font-bold text-[#273338]">{foto.label}</span>
                              <span className="text-xs text-slate-400">{selectedUnit.id}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : SAMPLE_9_DOC_ASSETS[activeDocDef.docId] ? (
                      <div
                        onClick={() =>
                          setZoomImage({
                            src: SAMPLE_9_DOC_ASSETS[activeDocDef.docId],
                            title: `${activeDocDef.nama} (${selectedUnit.id})`,
                          })
                        }
                        className="bg-white border border-slate-200 rounded-lg overflow-hidden cursor-zoom-in group"
                        title="Klik untuk memperbesar dokumen"
                      >
                        <img
                          src={SAMPLE_9_DOC_ASSETS[activeDocDef.docId]}
                          alt={activeDocDef.nama}
                          className="w-full max-h-[440px] object-contain bg-slate-50"
                        />
                        <div className="px-3.5 py-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white">
                          <span>
                            <strong className="text-[#273338]">{selectedUnit.nama}</strong>,{" "}
                            {selectedUnit.wilayah}
                          </span>
                          <span className="font-mono text-slate-500">
                            NIK {maskSensitiveNumber(selectedUnit.nik)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-lg p-4 text-[13px] space-y-1.5 text-slate-600">
                        <div className="text-xs font-bold text-slate-400 uppercase">
                          Ringkasan Isi Berkas ({activeDocDef.docId})
                        </div>
                        <div>
                          Nama Mustahik: <strong className="text-[#273338]">{selectedUnit.nama}</strong>
                        </div>
                        <div>
                          NIK / KK: <span className="font-mono">{maskSensitiveNumber(selectedUnit.nik)}</span>{" "}
                          / <span className="font-mono">{maskSensitiveNumber(selectedUnit.noKk)}</span>
                        </div>
                        <div>
                          Alamat: {selectedUnit.alamat}, {selectedUnit.wilayah}
                        </div>
                        <div>Status Kepemilikan Tanah: {selectedUnit.statusTanah}</div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-red-50/60 border border-dashed border-red-200 rounded-lg p-6 text-center space-y-1.5">
                    <div className="text-sm font-bold text-red-700">
                      Berkas Belum Diunggah oleh Wilayah
                    </div>
                    <p className="text-xs text-red-600">
                      {activeDocDef.docId === "DOC-04" && selectedUnit.statusTanah !== "Warisan"
                        ? "Dokumen ini bersifat opsional karena status tanah bukan warisan."
                        : "Dokumen wajib ini belum memiliki file lampiran."}
                    </p>
                  </div>
                )}

                {selectedUnit.riwayatPengembalian.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs">
                    <div className="font-bold text-red-800">
                      Riwayat Pengembalian Terakhir ({selectedUnit.riwayatPengembalian[0].tanggal}):
                    </div>
                    <div className="text-red-700 mt-0.5">
                      {selectedUnit.riwayatPengembalian[0].catatan}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white px-4 py-2.5 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
              <button
                type="button"
                onClick={goPrevDoc}
                disabled={activeDocIndex <= 0}
                className="font-bold text-slate-600 hover:text-[#2B5748] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Dokumen Sebelumnya</span>
              </button>
              <span className="text-slate-500 font-semibold">
                {activeDocIndex + 1} / {INITIAL_9_DOCUMENTS.length}
              </span>
              <button
                type="button"
                onClick={goNextDoc}
                disabled={activeDocIndex >= INITIAL_9_DOCUMENTS.length - 1}
                className="font-bold text-[#2B5748] hover:underline disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Dokumen Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          <section className="w-full lg:w-[470px] bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden shrink-0">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
              <div>
                <h4 className="text-sm font-extrabold text-[#273338]">Checklist 9 Dokumen</h4>
                <p className="text-xs text-slate-500">
                  {validCount} dari 9 Sesuai, {countUploaded9Docs(draftDocs)} dari 9 Terunggah
                </p>
              </div>
              {canApprove && selectedUnit.statusKode === "ST-02" && (
                <button
                  type="button"
                  onClick={handleMarkAllUploadedValid}
                  className="text-xs font-bold text-[#2B5748] bg-[#9CB080]/20 hover:bg-[#9CB080]/30 px-3 py-1.5 rounded-md transition cursor-pointer"
                >
                  Tandai Semua Sesuai
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 text-[13px]">
              {INITIAL_9_DOCUMENTS.map((def, idx) => {
                const doc = draftDocs.find((d) => d.docId === def.docId);
                const isWajib =
                  def.docId === "DOC-04"
                    ? selectedUnit.statusTanah === "Warisan"
                    : def.wajib;
                const isSelectedDoc = activeDocId === def.docId;
                const editable = canApprove && selectedUnit.statusKode === "ST-02";

                return (
                  <div
                    key={def.docId}
                    onClick={() => setActiveDocId(def.docId)}
                    className={`px-4 py-3 cursor-pointer transition space-y-1.5 ${isSelectedDoc
                        ? "bg-slate-100/90"
                        : doc?.statusVerifikasi === "Tidak Sesuai"
                          ? "bg-red-50/40 hover:bg-red-50/70"
                          : "hover:bg-slate-50"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-[#273338] flex items-center gap-1.5 flex-wrap">
                          <span className="text-slate-400 font-mono">{idx + 1}.</span>
                          <span>{def.nama}</span>
                          <span
                            className={`text-xs font-bold px-1.5 py-0.5 rounded border ${isWajib
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                          >
                            {isWajib ? "Wajib" : "Opsional"}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                          {doc?.fileName || "Belum ada file"}
                        </div>
                      </div>

                      {editable ? (
                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleSetDocStatus(def.docId, "Sesuai")}
                            className={`text-xs font-bold px-2.5 py-1 rounded border cursor-pointer transition ${doc?.statusVerifikasi === "Sesuai"
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-emerald-50"
                              }`}
                          >
                            Sesuai
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetDocStatus(def.docId, "Tidak Sesuai")}
                            className={`text-xs font-bold px-2.5 py-1 rounded border cursor-pointer transition ${doc?.statusVerifikasi === "Tidak Sesuai"
                                ? "bg-red-600 text-white border-red-600"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-red-50"
                              }`}
                          >
                            Tidak
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${doc?.statusVerifikasi === "Sesuai"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : doc?.statusVerifikasi === "Tidak Sesuai"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                        >
                          {doc?.statusVerifikasi || "Menunggu"}
                        </span>
                      )}
                    </div>

                    {editable && doc?.statusVerifikasi === "Tidak Sesuai" && (
                      <input
                        type="text"
                        value={doc.catatan || ""}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleSetDocNote(def.docId, e.target.value)}
                        placeholder="Catatan perbaikan dokumen ini..."
                        className="w-full text-xs bg-white border border-red-200 rounded-md px-2.5 py-1.5 outline-none focus:border-red-500"
                      />
                    )}
                    {!editable && doc?.catatan && (
                      <div className="text-xs text-red-700 font-semibold">
                        Catatan: {doc.catatan}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {canApprove && selectedUnit.statusKode === "ST-02" ? (
              <div className="p-3.5 border-t border-slate-200 bg-slate-50 space-y-2 shrink-0">
                <input
                  type="text"
                  value={generalNote}
                  onChange={(e) => setGeneralNote(e.target.value)}
                  placeholder="Catatan tambahan (opsional)..."
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#2B5748]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleReturnToWilayah}
                    className="flex-1 py-2.5 px-2.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Kembalikan ke Wilayah (ST-03)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleApproveAdministration}
                    className="flex-1 py-2.5 text-xs font-bold text-white bg-[#2B5748] hover:bg-[#234539] rounded-lg inline-flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Setujui (ST-04)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 text-center shrink-0">
                {selectedUnit.statusKode === "ST-04" ? (
                  <Link
                    href={`/admin/pengajuan/${selectedUnit.id}`}
                    className="font-bold text-[#2B5748] hover:underline"
                  >
                    Berkas disetujui (ST-04) — Lanjut ke Survei 10 Foto RLH →
                  </Link>
                ) : (
                  <span>Status saat ini: {STATUS_FLOW[selectedUnit.statusKode].label}</span>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {zoomImage &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-900/75 flex items-center justify-center p-4"
            style={{ zIndex: 9999 }}
            onClick={() => setZoomImage(null)}
          >
            <div
              className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-[#273338] truncate">
                  {zoomImage.title}
                </h4>
                <button
                  type="button"
                  onClick={() => setZoomImage(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition cursor-pointer"
                  aria-label="Tutup pratinjau"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
                <img
                  src={zoomImage.src}
                  alt={zoomImage.title}
                  className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-sm bg-white"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
