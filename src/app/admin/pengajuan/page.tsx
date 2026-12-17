"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  MapPin,
  Plus,
  Search,
  Pencil,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Save,
  X,
  Database,
  AlertCircle,
  FileText,
  Upload,
  Eye,
  Send,
} from "lucide-react";
import { LIST_WILAYAH } from "@/components/houseData";
import { INITIAL_9_DOCUMENTS } from "@/constants/documents";
import {
  MAX_PAGU_UNIT,
  STATUS_FLOW,
  WILAYAH_CODES,
} from "@/constants/statusFlow";
import { canAccessMenu, getAuthSession } from "@/services/authService";
import {
  appendAuditEntry,
  checkDuplicateNikOrKk,
  countUploaded9Docs,
  createDefault9Documents,
  filterUnitsForSession,
  generateNextUnitId,
  getMissingMandatory9DocNames,
  INITIAL_UNITS,
  loadUnits,
  maskSensitiveNumber,
  normalize9Documents,
  resetUnitsToInitial,
  saveUnits,
  toProgramItem,
} from "@/services/houseService";
import {
  listSampleSimusRecords,
  SimusMustahikRecord,
} from "@/services/simusService";
import { AuthSession } from "@/types/auth";
import {
  BedahRumahUnit,
  MapGroupStatus,
  StatusCode,
  UnitDocument,
} from "@/types/house";

const AdminMapPicker = dynamic(() => import("@/components/AdminMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-[#2B5748] font-bold text-xs">
      Memuat Peta Lokasi DKI Jakarta...
    </div>
  ),
});

export default function AdminPengajuanPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [units, setUnits] = useState<BedahRumahUnit[]>(INITIAL_UNITS);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formId, setFormId] = useState("BDR-61");
  const [formNik, setFormNik] = useState("");
  const [formNoKk, setFormNoKk] = useState("");
  const [formNama, setFormNama] = useState("");
  const [formAlamat, setFormAlamat] = useState("");
  const [formWilayah, setFormWilayah] = useState("Jakarta Pusat");
  const [formStatusTanah, setFormStatusTanah] =
    useState<BedahRumahUnit["statusTanah"]>("Milik Sendiri");
  const [formStatusKode, setFormStatusKode] = useState<StatusCode>("ST-01");
  const [formBiaya, setFormBiaya] = useState("50000000");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");
  const [formDocs, setFormDocs] = useState<UnitDocument[]>(() =>
    createDefault9Documents("Milik Sendiri")
  );
  const [docsModalOpen, setDocsModalOpen] = useState(false);
  const [sumberSimusId, setSumberSimusId] = useState<string | undefined>(undefined);
  const [simusModalOpen, setSimusModalOpen] = useState(false);
  const [simusSearch, setSimusSearch] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterWilayah, setFilterWilayah] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);
    const stored = loadUnits();
    setUnits(stored);
    setFormId(generateNextUnitId(stored));
    if (active?.role === "adminwilayah" && active.wilayah) {
      setFormWilayah(active.wilayah);
    }
  }, []);

  const isVendor = session?.role === "vendor";
  const canInput = session
    ? !isVendor && canAccessMenu(session.role, "pengajuan", "input")
    : false;
  const canVendorEditCoords = session
    ? isVendor && canAccessMenu("vendor", "pengajuan", "input")
    : false;
  const canEditCoords = canInput || (canVendorEditCoords && Boolean(editingId));

  const scopedUnits = useMemo(
    () => filterUnitsForSession(units, session),
    [units, session]
  );

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const resetForm = (nextList?: BedahRumahUnit[]) => {
    const source = nextList || units;
    setEditingId(null);
    setFormId(generateNextUnitId(source));
    setFormNik("");
    setFormNoKk("");
    setFormNama("");
    setFormAlamat("");
    setFormWilayah(
      session?.role === "adminwilayah" && session.wilayah
        ? session.wilayah
        : "Jakarta Pusat"
    );
    setFormStatusTanah("Milik Sendiri");
    setFormStatusKode("ST-01");
    setFormBiaya("50000000");
    setFormLat("");
    setFormLng("");
    setFormDocs(createDefault9Documents("Milik Sendiri"));
    setSumberSimusId(undefined);
  };

  const simusRecords = useMemo(() => {
    const all = listSampleSimusRecords();
    const q = simusSearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.simusId.toLowerCase().includes(q) ||
        item.nik.includes(q) ||
        item.nama.toLowerCase().includes(q) ||
        item.alamat.toLowerCase().includes(q) ||
        item.wilayah.toLowerCase().includes(q)
    );
  }, [simusSearch]);

  const handlePickLocation = (lat: number, lng: number, detectedWilayah?: string) => {
    if (!canEditCoords) return;
    setFormLat(lat.toString());
    setFormLng(lng.toString());
    if (
      canInput &&
      detectedWilayah &&
      LIST_WILAYAH.includes(detectedWilayah) &&
      session?.role !== "adminwilayah"
    ) {
      setFormWilayah(detectedWilayah);
    }
  };

  const handleSelectSimusRecord = (record: SimusMustahikRecord) => {
    setFormNik(record.nik);
    setFormNoKk(record.noKk);
    setFormNama(record.nama);
    setFormAlamat(`${record.alamat}, Kel. ${record.kelurahan}, Kec. ${record.kecamatan}`);
    if (session?.role !== "adminwilayah") {
      setFormWilayah(record.wilayah);
    }
    setSumberSimusId(record.simusId);
    setSimusModalOpen(false);
    setSimusSearch("");
    showNotice("ok", `Data ${record.simusId} dimuat ke formulir.`);
  };

  const handleStartEdit = (unit: BedahRumahUnit) => {
    setEditingId(unit.id);
    setFormId(unit.id);
    setFormNik(unit.nik);
    setFormNoKk(unit.noKk);
    setFormNama(unit.nama);
    setFormAlamat(unit.alamat);
    setFormWilayah(unit.wilayah);
    setFormStatusTanah(unit.statusTanah || "Milik Sendiri");
    setFormStatusKode(unit.statusKode);
    setFormBiaya(String(unit.biaya));
    setFormLat(String(unit.lat));
    setFormLng(String(unit.lng));
    setFormDocs(normalize9Documents(unit.dokumen, unit.statusTanah || "Milik Sendiri"));
    setSumberSimusId(unit.sumberSimusId);
    setConfirmDeleteId(null);
  };

  const handleChangeStatusTanah = (nextStatus: BedahRumahUnit["statusTanah"]) => {
    setFormStatusTanah(nextStatus);
    setFormDocs((prev) => normalize9Documents(prev, nextStatus));
  };

  const handleUploadDocFile = (docId: string, file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showNotice("err", `Ukuran ${file.name} melebihi batas 5 MB.`);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    setFormDocs((prev) =>
      prev.map((d) =>
        d.docId === docId
          ? {
            ...d,
            fileName: file.name,
            uploadedAt: today,
            uploadedBy: session?.nama || "Admin Wilayah",
            statusVerifikasi: "Menunggu",
            catatan: undefined,
          }
          : d
      )
    );
  };

  const handleRemoveDocFile = (docId: string) => {
    setFormDocs((prev) =>
      prev.map((d) =>
        d.docId === docId
          ? {
            ...d,
            fileName: undefined,
            uploadedAt: undefined,
            uploadedBy: undefined,
            statusVerifikasi: "Menunggu",
          }
          : d
      )
    );
  };

  const handleFillSampleDocs = () => {
    const today = new Date().toISOString().slice(0, 10);
    setFormDocs((prev) =>
      prev.map((d) => ({
        ...d,
        fileName: d.fileName || `${d.docId.toLowerCase()}-berkas.pdf`,
        uploadedAt: d.uploadedAt || today,
        uploadedBy: session?.nama || "Admin Wilayah",
        statusVerifikasi: d.statusVerifikasi === "Tidak Sesuai" ? "Menunggu" : d.statusVerifikasi || "Menunggu",
      }))
    );
    showNotice("ok", "Seluruh dokumen pengajuan terisi.");
  };

  const savePengajuanUnit = (targetStatusOverride?: StatusCode) => {
    if (!canInput) {
      showNotice("err", "Peran Anda hanya memiliki akses lihat (read-only).");
      return;
    }

    const parsedLat = parseFloat(formLat);
    const parsedLng = parseFloat(formLng);
    const parsedBiaya = parseInt(formBiaya.replace(/\D/g, ""), 10) || 50_000_000;
    const finalStatusKode: StatusCode = targetStatusOverride || formStatusKode;

    if (!formId.trim() || !formNama.trim() || !formAlamat.trim()) {
      showNotice("err", "Kode unit, nama mustahik, dan alamat wajib diisi.");
      return;
    }

    if (parsedBiaya > MAX_PAGU_UNIT) {
      showNotice("err", "Nilai bantuan/RAB melebihi pagu maksimal Rp55.000.000 per unit.");
      return;
    }

    const normalizedDocs = normalize9Documents(formDocs, formStatusTanah);
    if (finalStatusKode === "ST-02") {
      const missingDocs = getMissingMandatory9DocNames(normalizedDocs, formStatusTanah);
      if (missingDocs.length > 0) {
        showNotice(
          "err",
          `Masih ada ${missingDocs.length} dokumen wajib belum diunggah (${missingDocs[0]}).`
        );
        setDocsModalOpen(true);
        return;
      }
    }

    if (formNik.trim() || formNoKk.trim()) {
      const dup = checkDuplicateNikOrKk(units, formNik, formNoKk, editingId || undefined);
      if (dup) {
        showNotice(
          "err",
          `Peringatan duplikasi NIK/KK: sudah terdaftar pada ${dup.id} (${dup.nama}, ${dup.wilayah}).`
        );
        return;
      }
    }

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      showNotice("err", "Klik lokasi pada peta atau isi koordinat Latitude & Longitude.");
      return;
    }

    const meta = STATUS_FLOW[finalStatusKode];
    const kodeWil = WILAYAH_CODES[formWilayah] || "DKI";
    const cleanId = formId.trim().toUpperCase();
    const existing = editingId ? units.find((u) => u.id === editingId) : undefined;
    const actionTitle =
      finalStatusKode === "ST-01"
        ? "Simpan Draf Pengajuan"
        : finalStatusKode === "ST-02"
          ? existing
            ? "Kirim Ulang ke Verifikator"
            : "Ajukan ke Provinsi"
          : "Perbarui Data";

    const savedUnit: BedahRumahUnit = existing
      ? {
        ...existing,
        nama: formNama.trim(),
        nik: formNik.trim() || existing.nik,
        noKk: formNoKk.trim() || existing.noKk,
        statusTanah: formStatusTanah,
        alamat: formAlamat.trim(),
        wilayah: formWilayah,
        statusKode: finalStatusKode,
        status: meta.mapGroup,
        progresPersen: meta.progresDefault,
        slaHariTersisa: meta.slaHariKerja ?? existing.slaHariTersisa,
        biaya: parsedBiaya,
        lat: parsedLat,
        lng: parsedLng,
        sumberSimusId,
        dokumen: normalizedDocs,
        auditTrail: appendAuditEntry(
          existing,
          session,
          actionTitle,
          `Unit ${cleanId} berstatus ${finalStatusKode} (${meta.label})`
        ),
      }
      : {
        id: cleanId,
        nomorPengajuan: `BR-${kodeWil}-2026-${cleanId.replace(/\D/g, "").padStart(4, "0")}`,
        tahunAnggaran: 2026,
        tanggalPengajuan: new Date().toISOString().slice(0, 10),
        nama: formNama.trim(),
        nik: formNik.trim() || `317401000000${String(units.length + 1).padStart(4, "0")}`,
        noKk: formNoKk.trim() || `317401999999${String(units.length + 1).padStart(4, "0")}`,
        jenisKelamin: "L",
        telepon: "081200000000",
        jumlahTanggungan: 3,
        statusTanah: formStatusTanah,
        alamat: formAlamat.trim(),
        rtRw: "RT 01/02",
        kelurahan: "-",
        kecamatan: formWilayah.replace("Jakarta ", "Kec. "),
        wilayah: formWilayah,
        lat: parsedLat,
        lng: parsedLng,
        bankNama: "Bank DKI",
        bankNoRekening: "10123000001",
        bankPemilik: formNama.trim(),
        statusKode: finalStatusKode,
        status: meta.mapGroup,
        biaya: parsedBiaya,
        progresPersen: meta.progresDefault,
        slaHariTersisa: meta.slaHariKerja ?? 0,
        isOverSla: false,
        hasOpenDefect: false,
        sumberSimusId,
        dokumen: normalizedDocs,
        riwayatPengembalian: [],
        fotoRlh: [],
        defectList: [],
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            waktu: new Date().toLocaleString("id-ID"),
            pelaku: session?.nama || "Admin",
            peran: session?.roleLabel || "Admin",
            aksi: actionTitle,
            detail: `Menambahkan ${cleanId} (${formNama.trim()}) — ${finalStatusKode}`,
          },
        ],
      };

    let updated: BedahRumahUnit[];
    if (editingId) {
      updated = units.map((u) => (u.id === editingId ? savedUnit : u));
      showNotice(
        "ok",
        finalStatusKode === "ST-01"
          ? `Draf ${savedUnit.id} tersimpan.`
          : finalStatusKode === "ST-02"
            ? `Pengajuan ${savedUnit.id} dikirim ke Verifikator.`
            : `Data ${savedUnit.id} berhasil diperbarui.`
      );
    } else {
      if (units.some((u) => u.id.toLowerCase() === cleanId.toLowerCase())) {
        showNotice("err", `Kode unit ${cleanId} sudah digunakan.`);
        return;
      }
      updated = [savedUnit, ...units];
      showNotice(
        "ok",
        finalStatusKode === "ST-01"
          ? `Draf ${savedUnit.id} disimpan.`
          : `Pengajuan ${savedUnit.id} dikirim ke Verifikator.`
      );
    }

    setUnits(updated);
    saveUnits(updated);
    resetForm(updated);
  };

  const saveVendorCoordinates = () => {
    if (!canVendorEditCoords || !editingId) return;

    const parsedLat = parseFloat(formLat);
    const parsedLng = parseFloat(formLng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      showNotice("err", "Klik lokasi pada peta atau isi koordinat Latitude & Longitude.");
      return;
    }

    const updated = units.map((u) => {
      if (u.id !== editingId) return u;
      return {
        ...u,
        lat: parsedLat,
        lng: parsedLng,
        auditTrail: appendAuditEntry(
          u,
          session,
          "Perbarui Titik Koordinat",
          `Koordinat ${u.id} diperbarui menjadi ${parsedLat.toFixed(6)}, ${parsedLng.toFixed(6)}`
        ),
      };
    });

    setUnits(updated);
    saveUnits(updated);
    showNotice("ok", `Titik koordinat ${editingId} berhasil diperbarui.`);
    resetForm(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInput && canVendorEditCoords && editingId) {
      saveVendorCoordinates();
      return;
    }
    savePengajuanUnit();
  };

  const handleDelete = (id: string) => {
    const updated = units.filter((u) => u.id !== id);
    setUnits(updated);
    saveUnits(updated);
    setConfirmDeleteId(null);
    if (editingId === id) resetForm(updated);
    showNotice("ok", `Data ${id} telah dihapus.`);
  };

  const handleResetDefault = () => {
    const reset = resetUnitsToInitial();
    setUnits(reset);
    resetForm(reset);
    showNotice("ok", "Data dikembalikan ke 60 titik awal BAZNAS DKI.");
  };

  const filteredUnits = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return scopedUnits.filter((item) => {
      const matchWilayah = filterWilayah === "Semua" || item.wilayah === filterWilayah;
      const matchStatus = filterStatus === "Semua" || item.status === filterStatus;
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.nama.toLowerCase().includes(q) ||
        item.alamat.toLowerCase().includes(q);
      return matchWilayah && matchStatus && matchQuery;
    });
  }, [scopedUnits, filterWilayah, filterStatus, searchQuery]);

  const mapProgramItems = useMemo(
    () => scopedUnits.map(toProgramItem),
    [scopedUnits]
  );

  const numericLat = formLat ? parseFloat(formLat) : null;
  const numericLng = formLng ? parseFloat(formLng) : null;

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden p-4 gap-4">
      <aside className="w-full lg:w-96 bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs shrink-0 lg:overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#9CB080]/20 text-[#2B5748] flex items-center justify-center">
              {editingId ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-[#273338]">
                {editingId
                  ? isVendor
                    ? `Koordinat ${editingId}`
                    : `Edit Data ${editingId}`
                  : isVendor
                    ? "Titik Koordinat Rumah"
                    : "Input Titik Rumah Baru"}
              </h3>
              <p className="text-xs text-slate-500">
                {canEditCoords
                  ? "Klik peta di kanan untuk koordinat"
                  : isVendor
                    ? "Pilih unit di tabel atau peta untuk ubah koordinat"
                    : "Mode lihat saja (read-only)"}
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          )}
        </div>

        {canInput && !editingId && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSimusModalOpen(true)}
              className="flex-1 text-xs font-bold text-[#2B5748] bg-[#9CB080]/15 hover:bg-[#9CB080]/25 border border-[#618764]/30 rounded-lg px-3 py-1.5 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Ambil Data SIMUS</span>
            </button>

            {sumberSimusId && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 text-[#2B5748] border border-slate-200 px-2 py-1.5 rounded-lg shrink-0">
                <span>{sumberSimusId}</span>
                <button
                  type="button"
                  onClick={() => setSumberSimusId(undefined)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Lepas referensi SIMUS"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-2.5 flex-1 flex flex-col">
          {isVendor && editingId && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-0.5">
              <div className="text-xs font-bold text-[#273338] truncate">
                {formId} — {formNama}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {formAlamat}, {formWilayah}
              </div>
            </div>
          )}

          {!isVendor && (
            <>
              <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">Kode Unit</label>
              <input
                type="text"
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                disabled={Boolean(editingId) || !canInput}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono font-semibold outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">
                RAB
              </label>
              <input
                type="number"
                value={formBiaya}
                onChange={(e) => setFormBiaya(e.target.value)}
                disabled={!canInput}
                min={0}
                step={500000}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">NIK</label>
              <input
                type="text"
                value={formNik}
                onChange={(e) => setFormNik(e.target.value)}
                disabled={!canInput}
                placeholder="16 digit NIK"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">No. KK</label>
              <input
                type="text"
                value={formNoKk}
                onChange={(e) => setFormNoKk(e.target.value)}
                disabled={!canInput}
                placeholder="16 digit KK"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#273338] block">
              Nama Mustahik / Kepala Keluarga
            </label>
            <input
              type="text"
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              disabled={!canInput}
              placeholder="Contoh: Rumah Bpk. Hendri"
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 font-medium outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">Wilayah</label>
              <div className="relative">
                <select
                  value={formWilayah}
                  onChange={(e) => setFormWilayah(e.target.value)}
                  disabled={!canInput || session?.role === "adminwilayah"}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 pr-7 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer disabled:opacity-70"
                >
                  {LIST_WILAYAH.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">Status Tanah</label>
              <div className="relative">
                <select
                  value={formStatusTanah}
                  onChange={(e) =>
                    handleChangeStatusTanah(e.target.value as BedahRumahUnit["statusTanah"])
                  }
                  disabled={!canInput}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 pr-7 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer disabled:opacity-70"
                >
                  <option value="Milik Sendiri">Milik Sendiri</option>
                  <option value="Warisan">Warisan (Ahli Waris)</option>
                  <option value="Hibah">Hibah</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#273338] block">
              Alamat Lengkap (Jalan, RT/RW, Kelurahan)
            </label>
            <textarea
              rows={2}
              value={formAlamat}
              onChange={(e) => setFormAlamat(e.target.value)}
              disabled={!canInput}
              placeholder="Contoh: Jl. Kebon Jeruk Raya RT 04/02"
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 font-medium outline-none focus:border-[#2B5748] focus:bg-white resize-none disabled:opacity-60"
            />
          </div>

          {editingId && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#273338] block">
                Status Saat Ini
              </label>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 truncate">
                  {STATUS_FLOW[formStatusKode].label}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded border shrink-0 ${STATUS_FLOW[formStatusKode].badgeClass}`}
                >
                  {formStatusKode}
                </span>
              </div>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#273338]">
                <FileText className="w-3.5 h-3.5 text-[#2B5748]" />
                <span>Berkas 9 Dokumen Awal</span>
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getMissingMandatory9DocNames(formDocs, formStatusTanah).length === 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
              >
                {countUploaded9Docs(formDocs)}/9 ({getMissingMandatory9DocNames(formDocs, formStatusTanah).length === 0 ? "Lengkap" : "Belum lengkap"})
              </span>
            </div>

            {editingId &&
              (() => {
                const target = units.find((u) => u.id === editingId);
                const lastReturn = target?.riwayatPengembalian?.[0];
                if (target?.statusKode === "ST-03" && lastReturn) {
                  return (
                    <div className="text-xs bg-red-50 border border-red-200 text-red-700 rounded-md px-2 py-1.5">
                      <span className="font-bold">Dikembalikan Verifikator: </span>
                      {lastReturn.catatan}
                    </div>
                  );
                }
                return null;
              })()}

            <button
              type="button"
              onClick={() => setDocsModalOpen(true)}
              className="w-full text-xs font-bold text-[#2B5748] bg-white hover:bg-emerald-50/70 border border-slate-200 rounded-md px-2.5 py-1.5 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{canInput ? "Checklist & Unggah 9 Dokumen" : "Lihat Kelengkapan Dokumen"}</span>
            </button>
          </div>
            </>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#273338]">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#2B5748]" />
                <span>Titik Koordinat Rumah</span>
              </span>
              <span className="text-xs font-medium text-slate-500">
                {formLat && formLng ? "Titik terpasang" : "Klik peta / ketik"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-xs text-slate-500 block mb-0.5">Latitude</span>
                <input
                  type="text"
                  value={formLat}
                  onChange={(e) => setFormLat(e.target.value)}
                  disabled={!canEditCoords}
                  placeholder="-6.215000"
                  className="w-full text-xs bg-white border border-slate-200 rounded-md px-2 py-1 font-mono outline-none focus:border-[#2B5748] disabled:opacity-60"
                />
              </div>
              <div>
                <span className="text-xs text-slate-500 block mb-0.5">Longitude</span>
                <input
                  type="text"
                  value={formLng}
                  onChange={(e) => setFormLng(e.target.value)}
                  disabled={!canEditCoords}
                  placeholder="106.845000"
                  className="w-full text-xs bg-white border border-slate-200 rounded-md px-2 py-1 font-mono outline-none focus:border-[#2B5748] disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {canInput && (
            <div className="pt-2 space-y-2 mt-auto">
              {(!editingId || formStatusKode === "ST-01" || formStatusKode === "ST-03") ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => savePengajuanUnit("ST-01")}
                    className="px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition cursor-pointer shrink-0"
                    title="Simpan sebagai draf"
                  >
                    Simpan Draf
                  </button>
                  <button
                    type="button"
                    onClick={() => savePengajuanUnit("ST-02")}
                    className="flex-1 bg-[#2B5748] hover:bg-[#234539] text-white text-[13.5px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{editingId ? "Kirim Ulang ke Verifikator" : "Ajukan ke Provinsi"}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#2B5748] hover:bg-[#234539] text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Perubahan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resetForm()}
                    className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              )}

              {(!editingId || formStatusKode === "ST-01" || formStatusKode === "ST-03") && (
                <button
                  type="button"
                  onClick={() => resetForm()}
                  className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                  Bersihkan Formulir
                </button>
              )}
            </div>
          )}

          {!canInput && canVendorEditCoords && editingId && (
            <div className="pt-2 flex items-center gap-2 mt-auto">
              <button
                type="button"
                onClick={saveVendorCoordinates}
                className="flex-1 bg-[#2B5748] hover:bg-[#234539] text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Titik Koordinat</span>
              </button>
              <button
                type="button"
                onClick={() => resetForm()}
                className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </form>
      </aside>

      <main className="flex-1 flex flex-col gap-4 overflow-hidden min-h-0">
        <section
          className="h-72 lg:h-[50%] rounded-2xl border border-slate-200 overflow-hidden relative z-0 isolate shadow-xs bg-slate-100 shrink-0"
          style={{ isolation: "isolate", zIndex: 0 }}
        >
          <AdminMapPicker
            items={mapProgramItems}
            lat={numericLat}
            lng={numericLng}
            wilayah={formWilayah}
            editingId={editingId}
            onPickLocation={handlePickLocation}
            onSelectExisting={(p) => {
              const found = scopedUnits.find((u) => u.id === p.id);
              if (found) handleStartEdit(found);
            }}
          />

          <div className="hidden sm:flex absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-sm border border-[#9CB080] px-3 py-1.5 rounded-lg shadow-sm items-center gap-3 text-xs font-bold text-[#273338]">
            <span>Cakupan: {scopedUnits.length} Unit</span>
            <span className="text-slate-300">|</span>
            <Link href="/" className="text-[#2B5748] hover:underline">
              Peta Publik ➔
            </Link>
          </div>
        </section>

        <section className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden min-h-[260px]">
          <div className="px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 shrink-0">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode, nama mustahik, atau alamat..."
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-700 outline-none focus:border-[#2B5748]"
                />
              </div>

              {session?.role !== "adminwilayah" && (
                <select
                  value={filterWilayah}
                  onChange={(e) => setFilterWilayah(e.target.value)}
                  className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium outline-none focus:border-[#2B5748] cursor-pointer"
                >
                  <option value="Semua">Semua Wilayah</option>
                  {LIST_WILAYAH.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium outline-none focus:border-[#2B5748] cursor-pointer"
              >
                <option value="Semua">Semua Kelompok</option>
                {(["Pengajuan", "Pengerjaan", "Rumah Terbangun", "Dibayarkan"] as MapGroupStatus[]).map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">
                {filteredUnits.length} dari {scopedUnits.length} data
              </span>
              {session?.role === "superadmin" && (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="text-xs font-bold text-slate-600 hover:text-[#2B5748] bg-white border border-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset 60 Awal</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-bold sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-4">Kode</th>
                  <th className="py-2.5 px-3">Mustahik &amp; Alamat</th>
                  <th className="py-2.5 px-3">NIK (Tersamar)</th>
                  <th className="py-2.5 px-3">Wilayah</th>
                  <th className="py-2.5 px-3">RAB</th>
                  <th className="py-2.5 px-3">Status BRD</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13.5px]">
                {filteredUnits.map((item) => {
                  const meta = STATUS_FLOW[item.statusKode];
                  return (
                    <tr
                      key={item.id}
                      className={`transition ${editingId === item.id ? "bg-emerald-50/70" : "hover:bg-slate-50"
                        }`}
                    >
                      <td className="py-2 px-4 font-mono font-bold text-[#2B5748] whitespace-nowrap">
                        <div>{item.id}</div>
                        <div className="text-xs font-normal text-slate-400">
                          {item.nomorPengajuan}
                        </div>
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-bold text-slate-900">{item.nama}</div>
                        <div className="text-xs text-slate-500">{item.alamat}</div>
                      </td>
                      <td className="py-2 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {maskSensitiveNumber(item.nik)}
                      </td>
                      <td className="py-2 px-3 text-slate-700 font-medium whitespace-nowrap">
                        {item.wilayah}
                      </td>
                      <td className="py-2 px-3 font-bold text-[#2B5748] whitespace-nowrap">
                        Rp {item.biaya.toLocaleString("id-ID")}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                          title={meta.label}
                        >
                          {item.statusKode} - {item.status}
                        </span>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {countUploaded9Docs(item.dokumen)} dari 9 dok awal
                          {item.vendorNama ? `, ${item.vendorNama}` : ""}
                        </div>
                      </td>
                      <td className="py-2 px-4 text-right whitespace-nowrap">
                        {canInput && confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="text-xs font-bold bg-red-600 text-white px-2 py-1 rounded-md cursor-pointer"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs font-bold bg-slate-200 text-slate-700 px-2 py-1 rounded-md cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={`/admin/pengajuan/${item.id}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold text-[#2B5748] bg-[#9CB080]/15 hover:bg-[#9CB080]/30 transition"
                              title="Buka profil lengkap unit"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Detail</span>
                            </Link>
                            {(canInput || canVendorEditCoords) && (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(item)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#2B5748] hover:bg-emerald-50 transition cursor-pointer"
                                title={canInput ? "Edit titik rumah" : "Ubah titik koordinat"}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canInput && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Hapus data"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredUnits.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                      Tidak ada data rumah yang sesuai filter atau cakupan peran Anda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {simusModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[1100] bg-slate-900/45 flex items-center justify-center p-4"
            style={{ zIndex: 9999 }}
            onClick={() => setSimusModalOpen(false)}
          >
            <div
              className="bg-white w-full max-w-3xl rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[82vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#9CB080]/20 text-[#2B5748] flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#273338]">Data Mustahik SIMUS</h4>
                    <p className="text-xs text-slate-500">
                      Pilih baris data untuk mengisi formulir pengajuan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSimusModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 py-2.5 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2" />
                  <input
                    type="text"
                    value={simusSearch}
                    onChange={(e) => setSimusSearch(e.target.value)}
                    placeholder="Cari ID SIMUS, NIK, nama mustahik, atau wilayah..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-[#2B5748] focus:bg-white"
                    autoFocus
                  />
                </div>
              </div>

              <div className="overflow-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5">ID SIMUS</th>
                      <th className="px-3 py-2.5">NIK</th>
                      <th className="px-3 py-2.5">Nama Mustahik</th>
                      <th className="px-3 py-2.5">Alamat & Wilayah</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {simusRecords.map((item) => (
                      <tr key={item.simusId} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-2.5 font-mono text-xs font-bold text-[#2B5748] whitespace-nowrap">
                          {item.simusId}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {item.nik}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-[#273338]">{item.nama}</div>
                          <div className="text-xs text-slate-500">{item.telepon}</div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="text-slate-700">
                            {item.alamat}, Kel. {item.kelurahan}
                          </div>
                          <div className="text-xs font-semibold text-slate-500">
                            {item.wilayah}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleSelectSimusRecord(item)}
                            className="text-xs font-bold bg-[#2B5748] hover:bg-[#234539] text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Pilih
                          </button>
                        </td>
                      </tr>
                    ))}

                    {simusRecords.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                          Data mustahik SIMUS tidak ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
                <span>Menampilkan {simusRecords.length} data SIMUS</span>
                <button
                  type="button"
                  onClick={() => setSimusModalOpen(false)}
                  className="font-bold text-slate-600 hover:text-slate-800 px-2.5 py-1 rounded-md hover:bg-slate-200/70 transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {docsModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-900/45 flex items-center justify-center p-4"
            style={{ zIndex: 9999 }}
            onClick={() => setDocsModalOpen(false)}
          >
            <div
              className="bg-white w-full max-w-2xl rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#9CB080]/20 text-[#2B5748] flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#273338]">
                      Kelengkapan 9 Dokumen Pengajuan ({formId})
                    </h4>
                    <p className="text-xs text-slate-500">
                      Format PDF/JPG/PNG maksimal 5 MB per berkas | Status Tanah: {formStatusTanah}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDocsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-auto flex-1 divide-y divide-slate-100">
                {INITIAL_9_DOCUMENTS.map((def, idx) => {
                  const doc = formDocs.find((d) => d.docId === def.docId);
                  const isWajib = def.docId === "DOC-04" ? formStatusTanah === "Warisan" : def.wajib;
                  const isRejected = doc?.statusVerifikasi === "Tidak Sesuai";
                  return (
                    <div
                      key={def.docId}
                      className={`px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${isRejected ? "bg-red-50/60" : ""
                        }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-mono font-bold text-slate-400">
                            {idx + 1}.
                          </span>
                          <span className="text-xs font-bold text-[#273338]">{def.nama}</span>
                          <span
                            className={`text-[13.5px] font-bold px-1.5 py-0.5 rounded border ${isWajib
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                          >
                            {isWajib ? "Wajib" : "Opsional"}
                          </span>
                          {doc?.statusVerifikasi && doc.statusVerifikasi !== "Menunggu" && (
                            <span
                              className={`text-[13.5px] font-bold px-1.5 py-0.5 rounded border ${doc.statusVerifikasi === "Sesuai"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-red-50 text-red-700 border-red-200"
                                }`}
                            >
                              {doc.statusVerifikasi}
                            </span>
                          )}
                        </div>
                        {def.keterangan && (
                          <div className="text-xs text-slate-500 mt-0.5">{def.keterangan}</div>
                        )}
                        {doc?.catatan && (
                          <div className="text-xs text-red-700 font-semibold mt-0.5">
                            Catatan Verifikator: {doc.catatan}
                          </div>
                        )}
                        {doc?.fileName && (
                          <div className="text-xs font-mono text-[#2B5748] mt-0.5">
                            Berkas: {doc.fileName} ({doc.uploadedAt})
                          </div>
                        )}
                      </div>

                      {canInput && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <label className="text-xs font-bold bg-white hover:bg-slate-50 text-[#2B5748] border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer inline-flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>{doc?.fileName ? "Ganti" : "Pilih File"}</span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(e) => handleUploadDocFile(def.docId, e.target.files?.[0])}
                            />
                          </label>
                          {doc?.fileName && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDocFile(def.docId)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 cursor-pointer"
                              title="Hapus file"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  Terunggah: <strong className="text-[#273338]">{countUploaded9Docs(formDocs)}/9</strong>
                </span>
                <div className="flex items-center gap-2">
                  {canInput && (
                    <button
                      type="button"
                      onClick={handleFillSampleDocs}
                      className="font-bold text-[#2B5748] bg-[#9CB080]/20 hover:bg-[#9CB080]/30 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      Lengkapi Berkas Contoh
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDocsModalOpen(false)}
                    className="font-bold bg-[#2B5748] text-white px-3 py-1.5 rounded-lg hover:bg-[#234539] transition cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {notice &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed bottom-4 right-4 z-[1050] text-[13.5px] font-semibold px-3.5 py-2.5 rounded-lg border shadow-md flex items-center gap-2 ${notice.type === "ok"
              ? "bg-white border-emerald-200 text-[#2B5748]"
              : "bg-white border-red-200 text-red-700"
              }`}
            style={{ zIndex: 9998 }}
          >
            {notice.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-slate-400 hover:text-slate-700 ml-1 cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
