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
} from "lucide-react";
import { LIST_WILAYAH } from "@/components/houseData";
import {
  MAX_PAGU_UNIT,
  STATUS_FLOW,
  WILAYAH_CODES,
} from "@/constants/statusFlow";
import { canAccessMenu, getAuthSession } from "@/services/authService";
import {
  checkDuplicateNikOrKk,
  filterUnitsForSession,
  generateNextUnitId,
  INITIAL_UNITS,
  loadUnits,
  maskSensitiveNumber,
  resetUnitsToInitial,
  saveUnits,
  toProgramItem,
} from "@/services/houseService";
import {
  listSampleSimusRecords,
  SimusMustahikRecord,
} from "@/services/simusService";
import { AuthSession } from "@/types/auth";
import { BedahRumahUnit, MapGroupStatus, StatusCode } from "@/types/house";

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

  // Form input/edit titik rumah
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formId, setFormId] = useState("BDR-61");
  const [formNik, setFormNik] = useState("");
  const [formNoKk, setFormNoKk] = useState("");
  const [formNama, setFormNama] = useState("");
  const [formAlamat, setFormAlamat] = useState("");
  const [formWilayah, setFormWilayah] = useState("Jakarta Pusat");
  const [formStatusKode, setFormStatusKode] = useState<StatusCode>("ST-02");
  const [formBiaya, setFormBiaya] = useState("50000000");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");
  const [sumberSimusId, setSumberSimusId] = useState<string | undefined>(undefined);
  const [simusModalOpen, setSimusModalOpen] = useState(false);
  const [simusSearch, setSimusSearch] = useState("");

  // Filter tabel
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

  const canInput = session ? canAccessMenu(session.role, "pengajuan", "input") : false;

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
    setFormStatusKode("ST-02");
    setFormBiaya("50000000");
    setFormLat("");
    setFormLng("");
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
    setFormLat(lat.toString());
    setFormLng(lng.toString());
    if (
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
    setFormStatusKode(unit.statusKode);
    setFormBiaya(String(unit.biaya));
    setFormLat(String(unit.lat));
    setFormLng(String(unit.lng));
    setSumberSimusId(unit.sumberSimusId);
    setConfirmDeleteId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInput) {
      showNotice("err", "Peran Anda hanya memiliki akses lihat (read-only).");
      return;
    }

    const parsedLat = parseFloat(formLat);
    const parsedLng = parseFloat(formLng);
    const parsedBiaya = parseInt(formBiaya.replace(/\D/g, ""), 10) || 50_000_000;

    if (!formId.trim() || !formNama.trim() || !formAlamat.trim()) {
      showNotice("err", "Kode unit, nama mustahik, dan alamat wajib diisi.");
      return;
    }

    // FR-17: Pagu maksimal Rp55.000.000
    if (parsedBiaya > MAX_PAGU_UNIT) {
      showNotice("err", "Nilai bantuan/RAB melebihi pagu maksimal Rp55.000.000 per unit.");
      return;
    }

    // FR-08: Cek duplikasi NIK / No. KK se-DKI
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

    const meta = STATUS_FLOW[formStatusKode];
    const kodeWil = WILAYAH_CODES[formWilayah] || "DKI";
    const cleanId = formId.trim().toUpperCase();
    const existing = editingId ? units.find((u) => u.id === editingId) : undefined;

    const savedUnit: BedahRumahUnit = existing
      ? {
        ...existing,
        nama: formNama.trim(),
        nik: formNik.trim() || existing.nik,
        noKk: formNoKk.trim() || existing.noKk,
        alamat: formAlamat.trim(),
        wilayah: formWilayah,
        statusKode: formStatusKode,
        status: meta.mapGroup,
        progresPersen: meta.progresDefault,
        biaya: parsedBiaya,
        lat: parsedLat,
        lng: parsedLng,
        sumberSimusId,
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            waktu: new Date().toLocaleString("id-ID"),
            pelaku: session?.nama || "Admin",
            peran: session?.roleLabel || "Admin",
            aksi: "Perbarui Data",
            detail: `Memperbarui unit ${cleanId} (${formStatusKode})`,
          },
          ...existing.auditTrail,
        ],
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
        statusTanah: "Milik Sendiri",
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
        statusKode: formStatusKode,
        status: meta.mapGroup,
        biaya: parsedBiaya,
        progresPersen: meta.progresDefault,
        slaHariTersisa: meta.slaHariKerja ?? 0,
        isOverSla: false,
        hasOpenDefect: false,
        sumberSimusId,
        dokumen: [],
        riwayatPengembalian: [],
        fotoRlh: [],
        defectList: [],
        auditTrail: [
          {
            id: `AUD-${Date.now()}`,
            waktu: new Date().toLocaleString("id-ID"),
            pelaku: session?.nama || "Admin",
            peran: session?.roleLabel || "Admin",
            aksi: "Input Pengajuan Baru",
            detail: `Menambahkan ${cleanId} (${formNama.trim()})`,
          },
        ],
      };

    let updated: BedahRumahUnit[];
    if (editingId) {
      updated = units.map((u) => (u.id === editingId ? savedUnit : u));
      showNotice("ok", `Data ${savedUnit.id} berhasil diperbarui.`);
    } else {
      if (units.some((u) => u.id.toLowerCase() === cleanId.toLowerCase())) {
        showNotice("err", `Kode unit ${cleanId} sudah digunakan.`);
        return;
      }
      updated = [savedUnit, ...units];
      showNotice("ok", `Titik rumah ${savedUnit.id} berhasil ditambahkan.`);
    }

    setUnits(updated);
    saveUnits(updated);
    resetForm(updated);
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
      {/* PANEL FORM INPUT / EDIT TITIK RUMAH */}
      <aside className="w-full lg:w-84 bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs shrink-0 lg:overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#9CB080]/20 text-[#2B5748] flex items-center justify-center">
              {editingId ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-[#273338]">
                {editingId ? `Edit Data ${editingId}` : "Input Titik Rumah Baru"}
              </h3>
              <p className="text-[10px] text-slate-500">
                {canInput ? "Klik peta di kanan untuk koordinat" : "Mode lihat saja (read-only)"}
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          )}
        </div>

        {/* Tombol Ambil Data SIMUS */}
        {canInput && !editingId && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSimusModalOpen(true)}
              className="flex-1 text-[11px] font-bold text-[#2B5748] bg-[#9CB080]/15 hover:bg-[#9CB080]/25 border border-[#618764]/30 rounded-lg px-3 py-1.5 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Ambil Data SIMUS</span>
            </button>

            {sumberSimusId && (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-slate-100 text-[#2B5748] border border-slate-200 px-2 py-1.5 rounded-lg shrink-0">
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
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#273338] block">Kode Unit</label>
              <input
                type="text"
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                disabled={Boolean(editingId) || !canInput}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono font-semibold outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#273338] block">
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
              <label className="text-[11px] font-bold text-[#273338] block">NIK</label>
              <input
                type="text"
                value={formNik}
                onChange={(e) => setFormNik(e.target.value)}
                disabled={!canInput}
                placeholder="16 digit NIK"
                className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#273338] block">No. KK</label>
              <input
                type="text"
                value={formNoKk}
                onChange={(e) => setFormNoKk(e.target.value)}
                disabled={!canInput}
                placeholder="16 digit KK"
                className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#273338] block">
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

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#273338] block">Wilayah Administrasi</label>
            <div className="relative">
              <select
                value={formWilayah}
                onChange={(e) => setFormWilayah(e.target.value)}
                disabled={!canInput || session?.role === "adminwilayah"}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer disabled:opacity-70"
              >
                {LIST_WILAYAH.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#273338] block">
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

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[#273338] block">
              Status Tahapan (BRD)
            </label>
            <div className="relative">
              <select
                value={formStatusKode}
                onChange={(e) => setFormStatusKode(e.target.value as StatusCode)}
                disabled={!canInput}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer disabled:opacity-60"
              >
                {(Object.keys(STATUS_FLOW) as StatusCode[]).map((kode) => (
                  <option key={kode} value={kode}>
                    {kode} — {STATUS_FLOW[kode].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
            </div>
          </div>

          {/* Koordinat GPS */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#273338]">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#2B5748]" />
                <span>Titik Koordinat Rumah</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                {formLat && formLng ? "Titik terpasang" : "Klik peta / ketik"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">Latitude</span>
                <input
                  type="text"
                  value={formLat}
                  onChange={(e) => setFormLat(e.target.value)}
                  disabled={!canInput}
                  placeholder="-6.215000"
                  className="w-full text-[11px] bg-white border border-slate-200 rounded-md px-2 py-1 font-mono outline-none focus:border-[#2B5748] disabled:opacity-60"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block mb-0.5">Longitude</span>
                <input
                  type="text"
                  value={formLng}
                  onChange={(e) => setFormLng(e.target.value)}
                  disabled={!canInput}
                  placeholder="106.845000"
                  className="w-full text-[11px] bg-white border border-slate-200 rounded-md px-2 py-1 font-mono outline-none focus:border-[#2B5748] disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {canInput && (
            <div className="pt-2 flex items-center gap-2 mt-auto">
              <button
                type="submit"
                className="flex-1 bg-[#2B5748] hover:bg-[#234539] text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{editingId ? "Simpan Perubahan" : "Simpan Titik Rumah"}</span>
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
        </form>
      </aside>

      {/* PANEL KANAN: PETA PICKER + TABEL DATA */}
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

          <div className="hidden sm:flex absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-sm border border-[#9CB080] px-3 py-1.5 rounded-lg shadow-sm items-center gap-3 text-[11px] font-bold text-[#273338]">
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
              <span className="text-[11px] font-semibold text-slate-500">
                {filteredUnits.length} dari {scopedUnits.length} data
              </span>
              {session?.role === "superadmin" && (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="text-[11px] font-bold text-slate-600 hover:text-[#2B5748] bg-white border border-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset 60 Awal</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 font-bold sticky top-0 z-10">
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
              <tbody className="divide-y divide-slate-100 text-[11.5px]">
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
                        <div className="text-[10px] font-normal text-slate-400">
                          {item.nomorPengajuan}
                        </div>
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-bold text-slate-900">{item.nama}</div>
                        <div className="text-[11px] text-slate-500">{item.alamat}</div>
                      </td>
                      <td className="py-2 px-3 font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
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
                          className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                          title={meta.label}
                        >
                          {item.statusKode} • {item.status}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-right whitespace-nowrap">
                        {canInput ? (
                          confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                className="text-[10.5px] font-bold bg-red-600 text-white px-2 py-1 rounded-md cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[10.5px] font-bold bg-slate-200 text-slate-700 px-2 py-1 rounded-md cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(item)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#2B5748] hover:bg-emerald-50 transition cursor-pointer"
                                title="Edit titik rumah"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Hapus data"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )
                        ) : (
                          <span className="text-[10.5px] text-slate-400">Lihat saja</span>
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

      {/* POP-UP TABEL DATA SIMUS */}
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
                  <p className="text-[10.5px] text-slate-500">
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
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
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
                      <td className="px-4 py-2.5 font-mono text-[11px] font-bold text-[#2B5748] whitespace-nowrap">
                        {item.simusId}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {item.nik}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#273338]">{item.nama}</div>
                        <div className="text-[10.5px] text-slate-500">{item.telepon}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="text-slate-700">
                          {item.alamat}, Kel. {item.kelurahan}
                        </div>
                        <div className="text-[10.5px] font-semibold text-slate-500">
                          {item.wilayah}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSelectSimusRecord(item)}
                          className="text-[11px] font-bold bg-[#2B5748] hover:bg-[#234539] text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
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

            <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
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

      {/* TOAST RINGKAS */}
      {notice &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed bottom-4 right-4 z-[1050] text-[11.5px] font-semibold px-3.5 py-2.5 rounded-lg border shadow-md flex items-center gap-2 ${
              notice.type === "ok"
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
