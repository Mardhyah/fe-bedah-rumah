"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Database,
  FileCheck2,
  FileText,
  History,
  MapPin,
  Send,
  ShieldAlert,
  Upload,
  User,
  Wallet,
} from "lucide-react";
import { ALL_21_DOCUMENTS, RLH_10_CRITERIA } from "@/constants/documents";
import { STATUS_FLOW } from "@/constants/statusFlow";
import { VERIFIED_VENDORS } from "@/constants/vendors";
import { canAccessMenu, getAuthSession } from "@/services/authService";
import {
  appendAuditEntry,
  filterUnitsForSession,
  getMissingMandatory9DocNames,
  getUnitById,
  INITIAL_UNITS,
  loadUnits,
  maskSensitiveNumber,
  normalize9Documents,
  saveUnits,
} from "@/services/houseService";
import { AuthSession } from "@/types/auth";
import { BedahRumahUnit, RlhPhotoEntry } from "@/types/house";

type DetailTab = "dokumen" | "survei" | "riwayat";

function UnitDetailContent() {
  const params = useParams<{ id: string }>();
  const unitId = typeof params?.id === "string" ? decodeURIComponent(params.id) : "";

  const [session, setSession] = useState<AuthSession | null>(null);
  const [units, setUnits] = useState<BedahRumahUnit[]>(INITIAL_UNITS);
  const [activeTab, setActiveTab] = useState<DetailTab>("dokumen");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [jadwalSurvei, setJadwalSurvei] = useState("");
  const [surveyTanggal, setSurveyTanggal] = useState("");
  const [surveyLuas, setSurveyLuas] = useState("36");
  const [surveyPenghuni, setSurveyPenghuni] = useState("4");
  const [surveyCatatan, setSurveyCatatan] = useState("");

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);
    const loaded = loadUnits();
    setUnits(loaded);
  }, []);

  const scopedUnits = useMemo(
    () => filterUnitsForSession(units, session),
    [units, session]
  );

  const unit = useMemo(
    () => getUnitById(scopedUnits, unitId),
    [scopedUnits, unitId]
  );

  useEffect(() => {
    if (!unit) return;
    setSelectedVendorId(unit.vendorId || VERIFIED_VENDORS[0].id);
    setJadwalSurvei(unit.jadwalSurvei || new Date().toISOString().slice(0, 10));
    setSurveyTanggal(unit.surveyTanggal || new Date().toISOString().slice(0, 10));
    setSurveyLuas(String(unit.surveyLuasBangunan || 36));
    setSurveyPenghuni(String(unit.surveyJumlahPenghuni || unit.jumlahTanggungan || 3));
    setSurveyCatatan(unit.surveyCatatanKerusakan || "");
  }, [unit?.id]);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const canManagePengajuan = session
    ? (session.role === "superadmin" || session.role === "adminwilayah") &&
      canAccessMenu(session.role, "pengajuan", "input")
    : false;

  const canViewAuditTrail = session
    ? ["superadmin", "adminprovinsi", "pimpinan"].includes(session.role)
    : false;

  const persistUnitUpdate = (updater: (current: BedahRumahUnit) => BedahRumahUnit) => {
    if (!unit) return;
    const nextList = units.map((u) => (u.id === unit.id ? updater(u) : u));
    setUnits(nextList);
    saveUnits(nextList);
  };

  const handleUploadPengajuanDoc = (docId: string, file?: File) => {
    if (!unit || !file || !canManagePengajuan) return;
    if (file.size > 5 * 1024 * 1024) {
      showNotice("err", `Ukuran ${file.name} melebihi batas 5 MB.`);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    persistUnitUpdate((current) => {
      const normalized = normalize9Documents(current.dokumen, current.statusTanah);
      const nextDocs = normalized.map((d) =>
        d.docId === docId
          ? {
              ...d,
              fileName: file.name,
              uploadedAt: today,
              uploadedBy: session?.nama || "Admin Wilayah",
              statusVerifikasi: "Menunggu" as const,
              catatan: undefined,
            }
          : d
      );
      return {
        ...current,
        dokumen: nextDocs,
        auditTrail: appendAuditEntry(
          current,
          session,
          "Unggah Dokumen",
          `Mengunggah ${docId} (${file.name})`
        ),
      };
    });
    showNotice("ok", `Dokumen ${docId} berhasil diperbarui.`);
  };

  const handleResubmitVerification = () => {
    if (!unit || !canManagePengajuan) return;
    const missing = getMissingMandatory9DocNames(unit.dokumen, unit.statusTanah);
    if (missing.length > 0) {
      showNotice("err", `Dokumen wajib belum lengkap (${missing[0]}).`);
      return;
    }
    const meta = STATUS_FLOW["ST-02"];
    persistUnitUpdate((current) => ({
      ...current,
      statusKode: "ST-02",
      status: meta.mapGroup,
      progresPersen: meta.progresDefault,
      slaHariTersisa: meta.slaHariKerja ?? 2,
      auditTrail: appendAuditEntry(
        current,
        session,
        "Ajukan ke Verifikator",
        `Unit ${current.id} dikirim untuk verifikasi 9 dokumen (ST-02)`
      ),
    }));
    showNotice("ok", `Unit ${unit.id} berhasil diajukan ke Verifikator (ST-02).`);
  };

  const handleUploadSurveyRlhPhoto = (kriteriaId: number, file?: File) => {
    if (!unit || !canManagePengajuan) return;
    const fileName =
      file?.name || `survei-rlh-${unit.id.toLowerCase()}-k${kriteriaId}.jpg`;
    const nowLabel = new Date().toLocaleString("id-ID");

    const savePhoto = (lat: number, lng: number) => {
      const nextPhoto: RlhPhotoEntry = {
        kriteriaId,
        tahap: "survei",
        fileName,
        takenAt: nowLabel,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        hasMetadata: true,
      };
      persistUnitUpdate((current) => {
        const filtered = (current.fotoRlh || []).filter(
          (p) => !(p.tahap === "survei" && p.kriteriaId === kriteriaId)
        );
        return {
          ...current,
          fotoRlh: [...filtered, nextPhoto],
        };
      });
      showNotice("ok", `Foto kriteria #${kriteriaId} tersimpan dengan koordinat GPS.`);
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => savePhoto(pos.coords.latitude, pos.coords.longitude),
        () => savePhoto(unit.lat, unit.lng),
        { timeout: 2000 }
      );
    } else {
      savePhoto(unit.lat, unit.lng);
    }
  };

  const handleFillSampleSurveyPhotos = () => {
    if (!unit || !canManagePengajuan) return;
    const nowLabel = new Date().toLocaleString("id-ID");
    persistUnitUpdate((current) => {
      const others = (current.fotoRlh || []).filter((p) => p.tahap !== "survei");
      const samplePhotos: RlhPhotoEntry[] = RLH_10_CRITERIA.map((k) => ({
        kriteriaId: k.id,
        tahap: "survei",
        fileName: `survei-rlh-${current.id.toLowerCase()}-${String(k.id).padStart(2, "0")}.jpg`,
        takenAt: nowLabel,
        lat: current.lat,
        lng: current.lng,
        hasMetadata: true,
      }));
      return {
        ...current,
        fotoRlh: [...others, ...samplePhotos],
      };
    });
    showNotice("ok", "10 foto survei RLH contoh dilengkapi.");
  };

  const handleSubmitSurveyAndVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unit || !canManagePengajuan) return;

    const vendor = VERIFIED_VENDORS.find((v) => v.id === selectedVendorId);
    if (!vendor) {
      showNotice("err", "Pilih vendor pelaksana terverifikasi terlebih dahulu.");
      return;
    }

    const surveyPhotos = (unit.fotoRlh || []).filter((p) => p.tahap === "survei");
    const missingCriteria = RLH_10_CRITERIA.filter(
      (k) => k.wajibSurvei && !surveyPhotos.some((p) => p.kriteriaId === k.id)
    );
    if (missingCriteria.length > 0) {
      showNotice(
        "err",
        `Foto survei RLH belum lengkap (${missingCriteria.length} kriteria tersisa, termasuk #${missingCriteria[0].id}).`
      );
      return;
    }

    const nextMeta = STATUS_FLOW["ST-05"];
    persistUnitUpdate((current) => {
      const docs = (current.dokumen || []).map((d) =>
        d.docId === "DOC-10"
          ? {
              ...d,
              fileName: `hasil-survei-${current.id.toLowerCase()}.pdf`,
              uploadedAt: surveyTanggal,
              uploadedBy: session?.nama || "Admin Wilayah",
              statusVerifikasi: "Sesuai" as const,
            }
          : d
      );
      return {
        ...current,
        vendorId: vendor.id,
        vendorNama: vendor.nama,
        jadwalSurvei,
        surveyTanggal,
        surveyLuasBangunan: Number(surveyLuas) || 36,
        surveyJumlahPenghuni: Number(surveyPenghuni) || current.jumlahTanggungan,
        surveyCatatanKerusakan: surveyCatatan.trim() || "Kondisi rumah siap disusun RAB.",
        statusKode: "ST-05",
        status: nextMeta.mapGroup,
        progresPersen: nextMeta.progresDefault,
        dokumen: docs,
        auditTrail: appendAuditEntry(
          current,
          session,
          "Input Survei RLH & Tugaskan Vendor",
          `Survei selesai (${surveyTanggal}); menugaskan ${vendor.nama} → ST-05`
        ),
      };
    });

    showNotice("ok", `Survei disimpan & ${vendor.nama} ditugaskan (ST-05).`);
  };

  if (!unit) {
    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-sm font-extrabold text-[#273338]">
            Data Unit Tidak Ditemukan
          </h2>
          <p className="text-xs text-slate-500">
            Unit {unitId || "-"} tidak tersedia atau berada di luar cakupan wilayah/penugasan akun Anda.
          </p>
          <Link
            href="/admin/pengajuan"
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#2B5748] text-white px-4 py-2 rounded-lg hover:bg-[#234539] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Pengajuan</span>
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_FLOW[unit.statusKode];
  const surveyPhotos = (unit.fotoRlh || []).filter((p) => p.tahap === "survei");
  const canEdit9DocsHere =
    canManagePengajuan && ["ST-01", "ST-03"].includes(unit.statusKode);
  const canInputSurveyHere = canManagePengajuan && unit.statusKode === "ST-04";

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link
            href="/admin/pengajuan"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#2B5748] transition shrink-0"
            title="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-extrabold text-[#2B5748] bg-[#9CB080]/20 px-2 py-0.5 rounded-md">
                {unit.id}
              </span>
              <h1 className="text-base font-extrabold text-[#273338]">{unit.nama}</h1>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
              >
                {unit.statusKode} — {statusMeta.label}
              </span>
              {unit.isOverSla && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                  <Clock className="w-3 h-3" />
                  <span>Lewat SLA</span>
                </span>
              )}
              {unit.sumberSimusId && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[#2B5748] border border-slate-200">
                  <Database className="w-3 h-3" />
                  <span>{unit.sumberSimusId}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              No. Pengajuan: <span className="font-mono font-semibold">{unit.nomorPengajuan}</span> |{" "}
              {unit.alamat}, {unit.wilayah} | TA {unit.tahunAnggaran}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/verifikasi"
            className="text-xs font-bold px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
          >
            Buka Menu Verifikasi
          </Link>
        </div>
      </div>

      {notice && (
        <div
          className={`text-xs font-semibold px-4 py-2.5 rounded-xl border flex items-center gap-2 ${
            notice.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-[#2B5748]"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <User className="w-3.5 h-3.5 text-[#2B5748]" />
            <span>Identitas Mustahik (NFR-03)</span>
          </div>
          <div className="text-xs font-bold text-[#273338]">{unit.nama}</div>
          <div className="text-xs text-slate-600 font-mono">
            NIK: {maskSensitiveNumber(unit.nik)}
          </div>
          <div className="text-xs text-slate-600 font-mono">
            KK: {maskSensitiveNumber(unit.noKk)}
          </div>
          <div className="text-xs text-slate-500">
            Tanah: {unit.statusTanah}, {unit.jumlahTanggungan} tanggungan
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-[#2B5748]" />
            <span>Lokasi & Koordinat</span>
          </div>
          <div className="text-xs font-bold text-[#273338]">{unit.wilayah}</div>
          <div className="text-xs text-slate-600 line-clamp-2">{unit.alamat}</div>
          <div className="text-xs font-mono text-slate-500">
            {unit.lat.toFixed(6)}, {unit.lng.toFixed(6)}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Building2 className="w-3.5 h-3.5 text-[#2B5748]" />
            <span>Vendor & Pelaksanaan</span>
          </div>
          <div className="text-xs font-bold text-[#273338]">
            {unit.vendorNama || "Belum ditugaskan"}
          </div>
          <div className="text-xs text-slate-600">
            Progres saat ini: <strong>{unit.progresPersen}%</strong>
          </div>
          <div className="text-xs text-slate-500">
            Pelaku berikutnya: {statusMeta.pelakuBerikutnya}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Wallet className="w-3.5 h-3.5 text-[#2B5748]" />
            <span>Anggaran & Rekening</span>
          </div>
          <div className="text-sm font-extrabold text-[#2B5748]">
            Rp {unit.biaya.toLocaleString("id-ID")}
          </div>
          <div className="text-xs text-slate-600">
            {unit.bankNama} - {maskSensitiveNumber(unit.bankNoRekening)}
          </div>
          <div className="text-xs text-slate-500">a.n. {unit.bankPemilik}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 border-b border-slate-200 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("dokumen")}
            className={`px-3 py-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "dokumen"
                ? "border-[#2B5748] text-[#2B5748]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>21 Dokumen Siklus ({unit.dokumen.filter((d) => d.fileName).length}/21)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("survei")}
            className={`px-3 py-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "survei"
                ? "border-[#2B5748] text-[#2B5748]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Survei & 10 Foto RLH ({surveyPhotos.length}/10)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("riwayat")}
            className={`px-3 py-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "riwayat"
                ? "border-[#2B5748] text-[#2B5748]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Riwayat Pengembalian, Defect, & Audit Trail</span>
          </button>
        </div>

        {activeTab === "dokumen" && (
          <div className="p-4 space-y-3">
            {canEdit9DocsHere && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs text-amber-900">
                  <strong>Status {unit.statusKode}:</strong> Lengkapi 9 dokumen pengajuan di bawah ini, lalu kirim ke Verifikator.
                </div>
                <button
                  type="button"
                  onClick={handleResubmitVerification}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#2B5748] text-white px-3 py-2 rounded-lg hover:bg-[#234539] transition cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ajukan ke Verifikator (ST-02)</span>
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                    <th className="py-2.5 px-3">Kode</th>
                    <th className="py-2.5 px-3">Nama Dokumen</th>
                    <th className="py-2.5 px-3">Tahap & Pelaku</th>
                    <th className="py-2.5 px-3">Berkas</th>
                    <th className="py-2.5 px-3">Status</th>
                    {canEdit9DocsHere && <th className="py-2.5 px-3 text-right">Unggah</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {ALL_21_DOCUMENTS.map((def, index) => {
                    const entry = unit.dokumen.find((d) => d.docId === def.docId);
                    const isInitial9 = index < 9;
                    const isWajib =
                      def.docId === "DOC-04" ? unit.statusTanah === "Warisan" : def.wajib;

                    return (
                      <tr key={def.docId} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-mono text-xs font-bold text-slate-500">
                          {def.docId}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[#273338] flex items-center gap-1.5 flex-wrap">
                            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{def.nama}</span>
                            {isWajib && (
                              <span className="text-[13.5px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                Wajib
                              </span>
                            )}
                          </div>
                          {entry?.catatan && (
                            <div className="text-xs text-red-700 font-semibold mt-0.5">
                              Catatan: {entry.catatan}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600">
                          <span className="font-semibold">{def.tahap}</span> - {def.pelaku}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-[#2B5748]">
                          {entry?.fileName ? (
                            <span>{entry.fileName}</span>
                          ) : (
                            <span className="text-slate-400 font-sans">Belum diunggah</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {entry?.statusVerifikasi === "Sesuai" ? (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Sesuai
                            </span>
                          ) : entry?.statusVerifikasi === "Tidak Sesuai" ? (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                              Tidak Sesuai
                            </span>
                          ) : entry?.fileName ? (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                              Terunggah
                            </span>
                          ) : (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Menunggu Tahap
                            </span>
                          )}
                        </td>
                        {canEdit9DocsHere && (
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            {isInitial9 ? (
                              <label className="text-xs font-bold bg-white hover:bg-slate-50 text-[#2B5748] border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer inline-flex items-center gap-1">
                                <Upload className="w-3 h-3" />
                                <span>{entry?.fileName ? "Ganti" : "Unggah"}</span>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleUploadPengajuanDoc(def.docId, e.target.files?.[0])
                                  }
                                />
                              </label>
                            ) : (
                              <span className="text-xs text-slate-400">Tahap lanjut</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "survei" && (
          <div className="p-4 space-y-4">
            {canInputSurveyHere && (
              <form
                onSubmit={handleSubmitSurveyAndVendor}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-extrabold text-[#273338]">
                      Input Jadwal Survei, Penugasan Vendor, & 10 Kriteria RLH (ST-04 → ST-05)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Diisi oleh Admin Wilayah setelah berkas disetujui Verifikator (`FR-14`, `FR-15`).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillSampleSurveyPhotos}
                    className="text-xs font-bold text-[#2B5748] bg-[#9CB080]/20 hover:bg-[#9CB080]/35 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                  >
                    Lengkapi Contoh 10 Foto RLH
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#273338] block mb-1">
                      Vendor Pelaksana (Terverifikasi)
                    </label>
                    <select
                      value={selectedVendorId}
                      onChange={(e) => setSelectedVendorId(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2B5748]"
                    >
                      {VERIFIED_VENDORS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#273338] block mb-1">
                      Tanggal Survei
                    </label>
                    <input
                      type="date"
                      value={surveyTanggal}
                      onChange={(e) => setSurveyTanggal(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2B5748]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#273338] block mb-1">
                      Luas Bangunan (m²)
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={surveyLuas}
                      onChange={(e) => setSurveyLuas(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2B5748]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#273338] block mb-1">
                      Jumlah Penghuni
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={surveyPenghuni}
                      onChange={(e) => setSurveyPenghuni(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2B5748]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#273338] block mb-1">
                    Catatan Kerusakan Lapangan
                  </label>
                  <textarea
                    rows={2}
                    value={surveyCatatan}
                    onChange={(e) => setSurveyCatatan(e.target.value)}
                    placeholder="Contoh: Atap bocor, pondasi turun, sanitasi belum layak..."
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#2B5748] resize-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#2B5748] hover:bg-[#234539] text-white text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Simpan Survei & Tugaskan Vendor (→ ST-05)</span>
                  </button>
                </div>
              </form>
            )}

            {unit.surveyTanggal && (
              <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-xl p-3 text-xs grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div>
                  <span className="text-slate-500 block text-xs">Tanggal Survei</span>
                  <strong>{unit.surveyTanggal}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-xs">Luas & Penghuni</span>
                  <strong>
                    {unit.surveyLuasBangunan || "-"} m² ({unit.surveyJumlahPenghuni || "-"} orang)
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Catatan Kerusakan</span>
                  <span>{unit.surveyCatatanKerusakan || "-"}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {RLH_10_CRITERIA.map((item) => {
                const surveiEntry = (unit.fotoRlh || []).find(
                  (p) => p.tahap === "survei" && p.kriteriaId === item.id
                );
                return (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-3 bg-white"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-[#2B5748] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {item.id}
                        </span>
                        <span className="text-xs font-bold text-[#2B5748]">{item.kriteria}</span>
                      </div>
                      <p className="text-xs font-semibold text-[#273338]">{item.yangDifoto}</p>
                      {surveiEntry ? (
                        <div className="text-xs text-emerald-700 space-y-0.5">
                          <div className="font-mono">{surveiEntry.fileName}</div>
                          <div className="text-slate-500">
                            {surveiEntry.takenAt} | GPS {surveiEntry.lat}, {surveiEntry.lng}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400">Belum ada foto survei</div>
                      )}
                    </div>

                    {canInputSurveyHere && (
                      <label className="text-xs font-bold bg-slate-50 hover:bg-slate-100 text-[#2B5748] border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer shrink-0 inline-flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5" />
                        <span>{surveiEntry ? "Ganti" : "Foto"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadSurveyRlhPhoto(item.id, e.target.files?.[0])
                          }
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "riwayat" && (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold text-[#273338]">
                  Riwayat Pengembalian Dokumen (`FR-13`)
                </h3>
                {unit.riwayatPengembalian.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada riwayat pengembalian berkas.</p>
                ) : (
                  <div className="space-y-2">
                    {unit.riwayatPengembalian.map((log, i) => (
                      <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-2.5 text-xs">
                        <div className="font-bold text-red-800">
                          {log.tanggal} - {log.verifikator}
                        </div>
                        <p className="text-red-700 mt-0.5">{log.catatan}</p>
                        {log.dokumenTidakSesuai.length > 0 && (
                          <div className="text-xs text-red-600 mt-1">
                            Dokumen: {log.dokumenTidakSesuai.join(", ")}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold text-[#273338]">Daftar Defect Lapangan</h3>
                {unit.defectList.length === 0 ? (
                  <p className="text-xs text-slate-400">Tidak ada catatan defect terbuka.</p>
                ) : (
                  <div className="space-y-2">
                    {unit.defectList.map((d) => (
                      <div
                        key={d.id}
                        className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs flex items-start justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-[#273338] flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            <span>Kriteria #{d.kriteriaId}</span>
                          </div>
                          <p className="text-slate-700 mt-0.5">{d.deskripsi}</p>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800 shrink-0">
                          {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
              <h3 className="text-xs font-extrabold text-[#273338]">Audit Trail Aktivitas (`FR-35`)</h3>
              {canViewAuditTrail ? (
                unit.auditTrail.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {unit.auditTrail.map((log) => (
                      <div key={log.id} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                        <div>
                          <span className="font-bold text-[#273338]">{log.aksi}</span>
                          <span className="text-slate-500"> — {log.detail}</span>
                        </div>
                        <div className="text-xs text-slate-400 shrink-0">
                          {log.pelaku} ({log.peran}) - {log.waktu}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <p className="text-xs text-slate-500">
                  Audit trail hanya ditampilkan untuk peran Super Admin, Admin Provinsi, dan Pimpinan sesuai Matriks Hak Akses BRD.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UnitDetailPage() {
  return (
    <Suspense fallback={<div className="flex-1 p-6 bg-slate-100" />}>
      <UnitDetailContent />
    </Suspense>
  );
}
