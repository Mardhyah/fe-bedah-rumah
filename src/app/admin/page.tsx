"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import { ProgramItem } from "@/components/MapComponent";
import {
  INITIAL_DATA_RUMAH,
  LIST_WILAYAH,
  DATA_STORAGE_KEY,
  loadHouses,
  saveHouses,
  generateNextHouseId,
} from "@/components/houseData";

const AdminMapPicker = dynamic(() => import("@/components/AdminMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-[#2B5748] font-bold text-xs">
      Memuat Peta Lokasi DKI Jakarta...
    </div>
  ),
});

const STATUS_BADGE: Record<ProgramItem["status"], string> = {
  Pengajuan: "bg-blue-50 text-blue-700 border-blue-200",
  Pengerjaan: "bg-orange-50 text-orange-700 border-orange-200",
  "Rumah Terbangun": "bg-pink-50 text-pink-700 border-pink-200",
  Dibayarkan: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function AdminDashboardPage() {
  // Daftar data titik rumah (tersinkron ke localStorage & halaman peta utama)
  const [items, setItems] = useState<ProgramItem[]>(INITIAL_DATA_RUMAH);

  // State form input/edit titik rumah
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formId, setFormId] = useState("BDR-61");
  const [formNama, setFormNama] = useState("");
  const [formAlamat, setFormAlamat] = useState("");
  const [formWilayah, setFormWilayah] = useState("Jakarta Pusat");
  const [formStatus, setFormStatus] = useState<ProgramItem["status"]>("Pengajuan");
  const [formBiaya, setFormBiaya] = useState("50000000");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");

  // State filter tabel
  const [searchQuery, setSearchQuery] = useState("");
  const [filterWilayah, setFilterWilayah] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // Notifikasi singkat & konfirmasi hapus
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadHouses();
    setItems(stored);
    setFormId(generateNextHouseId(stored));
  }, []);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const resetForm = (nextList?: ProgramItem[]) => {
    const source = nextList || items;
    setEditingId(null);
    setFormId(generateNextHouseId(source));
    setFormNama("");
    setFormAlamat("");
    setFormWilayah("Jakarta Pusat");
    setFormStatus("Pengajuan");
    setFormBiaya("50000000");
    setFormLat("");
    setFormLng("");
  };

  // Saat admin klik titik pada peta mini
  const handlePickLocation = (lat: number, lng: number, detectedWilayah?: string) => {
    setFormLat(lat.toString());
    setFormLng(lng.toString());
    if (detectedWilayah && LIST_WILAYAH.includes(detectedWilayah)) {
      setFormWilayah(detectedWilayah);
    }
  };

  // Masuk mode edit dari tabel atau klik titik di peta
  const handleStartEdit = (item: ProgramItem) => {
    setEditingId(item.id);
    setFormId(item.id);
    setFormNama(item.nama);
    setFormAlamat(item.alamat);
    setFormWilayah(item.wilayah);
    setFormStatus(item.status);
    setFormBiaya(String(item.biaya));
    setFormLat(String(item.lat));
    setFormLng(String(item.lng));
    setConfirmDeleteId(null);
  };

  // Simpan titik baru atau perubahan
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedLat = parseFloat(formLat);
    const parsedLng = parseFloat(formLng);
    const parsedBiaya = parseInt(formBiaya.replace(/\D/g, ""), 10) || 50000000;

    if (!formId.trim() || !formNama.trim() || !formAlamat.trim()) {
      showNotice("err", "Kode unit, nama mustahik, dan alamat wajib diisi.");
      return;
    }

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      showNotice("err", "Klik lokasi pada peta atau isi koordinat Latitude & Longitude.");
      return;
    }

    const newItem: ProgramItem = {
      id: formId.trim().toUpperCase(),
      nama: formNama.trim(),
      alamat: formAlamat.trim(),
      wilayah: formWilayah,
      status: formStatus,
      lat: parsedLat,
      lng: parsedLng,
      biaya: parsedBiaya,
    };

    let updated: ProgramItem[];
    if (editingId) {
      updated = items.map((it) => (it.id === editingId ? newItem : it));
      showNotice("ok", `Data ${newItem.id} berhasil diperbarui.`);
    } else {
      const duplicate = items.some((it) => it.id.toLowerCase() === newItem.id.toLowerCase());
      if (duplicate) {
        showNotice("err", `Kode unit ${newItem.id} sudah digunakan.`);
        return;
      }
      updated = [newItem, ...items];
      showNotice("ok", `Titik rumah ${newItem.id} berhasil ditambahkan ke peta.`);
    }

    setItems(updated);
    saveHouses(updated);
    resetForm(updated);
  };

  const handleDelete = (id: string) => {
    const updated = items.filter((it) => it.id !== id);
    setItems(updated);
    saveHouses(updated);
    setConfirmDeleteId(null);
    if (editingId === id) resetForm(updated);
    showNotice("ok", `Data ${id} telah dihapus.`);
  };

  const handleResetDefault = () => {
    window.localStorage.removeItem(DATA_STORAGE_KEY);
    setItems(INITIAL_DATA_RUMAH);
    resetForm(INITIAL_DATA_RUMAH);
    showNotice("ok", "Data dikembalikan ke 60 titik awal BAZNAS DKI.");
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      const matchWilayah = filterWilayah === "Semua" || item.wilayah === filterWilayah;
      const matchStatus = filterStatus === "Semua" || item.status === filterStatus;
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.nama.toLowerCase().includes(q) ||
        item.alamat.toLowerCase().includes(q);
      return matchWilayah && matchStatus && matchQuery;
    });
  }, [items, filterWilayah, filterStatus, searchQuery]);

  const numericLat = formLat ? parseFloat(formLat) : null;
  const numericLng = formLng ? parseFloat(formLng) : null;

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden p-4 gap-4">
      {/* PANEL FORM INPUT / EDIT TITIK RUMAH */}
      <aside className="w-full lg:w-80 bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs shrink-0 lg:overflow-y-auto no-scrollbar">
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
                  Klik peta di kanan untuk mengisi koordinat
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

          {notice && (
            <div
              className={`text-[11px] font-semibold px-3 py-2 rounded-lg border flex items-center gap-2 ${
                notice.type === "ok"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{notice.text}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-3 flex-1 flex flex-col">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#273338] block">
                  Kode Unit
                </label>
                <input
                  type="text"
                  value={formId}
                  onChange={(e) => setFormId(e.target.value)}
                  disabled={Boolean(editingId)}
                  placeholder="BDR-61"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono font-semibold outline-none focus:border-[#2B5748] focus:bg-white disabled:opacity-60"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#273338] block">
                  Nilai Bantuan (Rp)
                </label>
                <input
                  type="number"
                  value={formBiaya}
                  onChange={(e) => setFormBiaya(e.target.value)}
                  min={0}
                  step={500000}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium outline-none focus:border-[#2B5748] focus:bg-white"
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
                placeholder="Contoh: Rumah Bpk. Hendri"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 font-medium outline-none focus:border-[#2B5748] focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#273338] block">
                Wilayah Administrasi
              </label>
              <div className="relative">
                <select
                  value={formWilayah}
                  onChange={(e) => setFormWilayah(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer"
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
                placeholder="Contoh: Jl. Kebon Jeruk Raya RT 04/02"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 font-medium outline-none focus:border-[#2B5748] focus:bg-white resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#273338] block">
                Status Pelaksanaan
              </label>
              <div className="relative">
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as ProgramItem["status"])}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-slate-700 font-medium outline-none focus:border-[#2B5748] focus:bg-white appearance-none cursor-pointer"
                >
                  <option value="Pengajuan">Pengajuan (Verifikasi)</option>
                  <option value="Pengerjaan">Pengerjaan Fisik</option>
                  <option value="Rumah Terbangun">Rumah Terbangun 100%</option>
                  <option value="Dibayarkan">Bantuan Dibayarkan</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
              </div>
            </div>

            {/* Koordinat GPS (Terisi otomatis dari klik peta) */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#273338]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2B5748]" />
                  <span>Titik Koordinat Rumah</span>
                </span>
                <span className="text-[10px] font-normal text-slate-500">Klik peta / ketik</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Latitude</span>
                  <input
                    type="text"
                    value={formLat}
                    onChange={(e) => setFormLat(e.target.value)}
                    placeholder="-6.215000"
                    className="w-full text-[11px] bg-white border border-slate-200 rounded-md px-2 py-1 font-mono text-slate-800 outline-none focus:border-[#2B5748]"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Longitude</span>
                  <input
                    type="text"
                    value={formLng}
                    onChange={(e) => setFormLng(e.target.value)}
                    placeholder="106.845000"
                    className="w-full text-[11px] bg-white border border-slate-200 rounded-md px-2 py-1 font-mono text-slate-800 outline-none focus:border-[#2B5748]"
                  />
                </div>
              </div>
            </div>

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
                title="Kosongkan form"
              >
                Reset
              </button>
            </div>
          </form>
        </aside>

        {/* PANEL KANAN: PETA PICKER + TABEL DATA */}
        <main className="flex-1 flex flex-col gap-4 overflow-hidden min-h-0">
          {/* ATAS: PETA PILIH TITIK LOKASI */}
          <section className="h-72 lg:h-[52%] rounded-2xl border border-slate-200 overflow-hidden relative shadow-xs bg-slate-100 shrink-0">
            <AdminMapPicker
              items={items}
              lat={numericLat}
              lng={numericLng}
              wilayah={formWilayah}
              editingId={editingId}
              onPickLocation={handlePickLocation}
              onSelectExisting={handleStartEdit}
            />

            {/* Ringkasan jumlah unit di pojok kanan atas peta */}
            <div className="hidden sm:flex absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-sm border border-[#9CB080] px-3 py-1.5 rounded-lg shadow-sm items-center gap-3 text-[11px] font-bold text-[#273338]">
              <span>Total: {items.length} Unit</span>
              <span className="text-slate-300">|</span>
              <Link href="/" className="text-[#2B5748] hover:underline">
                Lihat Peta Publik ➔
              </Link>
            </div>
          </section>

          {/* BAWAH: TABEL DAFTAR TITIK RUMAH */}
          <section className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden min-h-[260px]">
            {/* Toolbar Pencarian & Filter */}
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

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium outline-none focus:border-[#2B5748] cursor-pointer"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Pengajuan">Pengajuan</option>
                  <option value="Pengerjaan">Pengerjaan</option>
                  <option value="Rumah Terbangun">Rumah Terbangun</option>
                  <option value="Dibayarkan">Dibayarkan</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">
                  Menampilkan {filteredItems.length} dari {items.length} data
                </span>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="text-[11px] font-bold text-slate-600 hover:text-[#2B5748] bg-white border border-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                  title="Kembalikan ke 60 data awal"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset 60 Awal</span>
                </button>
              </div>
            </div>

            {/* Tabel Data */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 font-bold sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-4">Kode</th>
                    <th className="py-2.5 px-3">Mustahik &amp; Alamat</th>
                    <th className="py-2.5 px-3">Wilayah</th>
                    <th className="py-2.5 px-3">Koordinat</th>
                    <th className="py-2.5 px-3">Bantuan</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11.5px]">
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className={`transition ${
                        editingId === item.id ? "bg-emerald-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-2 px-4 font-mono font-bold text-[#2B5748] whitespace-nowrap">
                        {item.id}
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-bold text-slate-900">{item.nama}</div>
                        <div className="text-[11px] text-slate-500">{item.alamat}</div>
                      </td>
                      <td className="py-2 px-3 text-slate-700 font-medium whitespace-nowrap">
                        {item.wilayah}
                      </td>
                      <td className="py-2 px-3 font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
                        {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 font-bold text-[#2B5748] whitespace-nowrap">
                        Rp {item.biaya.toLocaleString("id-ID")}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span
                          className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === item.id ? (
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
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                        Tidak ada data rumah yang sesuai filter pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
    </div>
  );
}
