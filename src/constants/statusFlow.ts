import { MapGroupStatus, StatusCode, WilayahTarget } from "@/types/house";

export const MAX_PAGU_UNIT = 55_000_000;

export const WILAYAH_CODES: Record<string, string> = {
  "Jakarta Pusat": "JP",
  "Jakarta Utara": "JU",
  "Jakarta Barat": "JB",
  "Jakarta Selatan": "JS",
  "Jakarta Timur": "JT",
  "Kepulauan Seribu": "KS",
};

export const WILAYAH_TARGETS_2026: WilayahTarget[] = [
  { wilayah: "Jakarta Pusat", kode: "JP", targetUnit: 10, alokasiAnggaran: 550_000_000 },
  { wilayah: "Jakarta Utara", kode: "JU", targetUnit: 14, alokasiAnggaran: 770_000_000 },
  { wilayah: "Jakarta Barat", kode: "JB", targetUnit: 12, alokasiAnggaran: 660_000_000 },
  { wilayah: "Jakarta Selatan", kode: "JS", targetUnit: 11, alokasiAnggaran: 605_000_000 },
  { wilayah: "Jakarta Timur", kode: "JT", targetUnit: 11, alokasiAnggaran: 605_000_000 },
  { wilayah: "Kepulauan Seribu", kode: "KS", targetUnit: 2, alokasiAnggaran: 110_000_000 },
];

export interface StatusMeta {
  kode: StatusCode;
  label: string;
  langkah: string;
  pelakuBerikutnya: string;
  mapGroup: MapGroupStatus;
  progresDefault: number;
  slaHariKerja?: number;
  badgeClass: string;
}

export const STATUS_FLOW: Record<StatusCode, StatusMeta> = {
  "ST-01": {
    kode: "ST-01",
    label: "Draf",
    langkah: "1",
    pelakuBerikutnya: "Admin Wilayah",
    mapGroup: "Pengajuan",
    progresDefault: 5,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  "ST-02": {
    kode: "ST-02",
    label: "Diajukan, menunggu verifikasi",
    langkah: "2",
    pelakuBerikutnya: "Verifikator",
    mapGroup: "Pengajuan",
    progresDefault: 15,
    slaHariKerja: 2,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "ST-03": {
    kode: "ST-03",
    label: "Dikembalikan ke wilayah",
    langkah: "2",
    pelakuBerikutnya: "Admin Wilayah",
    mapGroup: "Pengajuan",
    progresDefault: 10,
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  "ST-04": {
    kode: "ST-04",
    label: "Disetujui administrasi, menunggu survei",
    langkah: "3",
    pelakuBerikutnya: "Admin Wilayah, Vendor",
    mapGroup: "Pengajuan",
    progresDefault: 20,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "ST-05": {
    kode: "ST-05",
    label: "Penyusunan RAB dan desain",
    langkah: "4",
    pelakuBerikutnya: "Vendor",
    mapGroup: "Pengajuan",
    progresDefault: 25,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "ST-06": {
    kode: "ST-06",
    label: "Menunggu persetujuan RAB dan desain",
    langkah: "5",
    pelakuBerikutnya: "Super Admin",
    mapGroup: "Pengajuan",
    progresDefault: 30,
    slaHariKerja: 2,
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
  },
  "ST-07": {
    kode: "ST-07",
    label: "Revisi RAB dan desain",
    langkah: "4",
    pelakuBerikutnya: "Vendor",
    mapGroup: "Pengajuan",
    progresDefault: 25,
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  "ST-08": {
    kode: "ST-08",
    label: "Disetujui pembangunan (BA terbit)",
    langkah: "6",
    pelakuBerikutnya: "Vendor",
    mapGroup: "Pengajuan",
    progresDefault: 35,
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
  },
  "ST-09": {
    kode: "ST-09",
    label: "Pelaksanaan pembangunan",
    langkah: "7–8",
    pelakuBerikutnya: "Vendor",
    mapGroup: "Pengerjaan",
    progresDefault: 60,
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  "ST-10": {
    kode: "ST-10",
    label: "Menunggu monitoring",
    langkah: "9–10",
    pelakuBerikutnya: "Verifikator",
    mapGroup: "Pengerjaan",
    progresDefault: 80,
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  "ST-11": {
    kode: "ST-11",
    label: "Perbaikan defect",
    langkah: "10",
    pelakuBerikutnya: "Vendor",
    mapGroup: "Pengerjaan",
    progresDefault: 85,
    slaHariKerja: 7,
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  "ST-12": {
    kode: "ST-12",
    label: "Layak, menunggu PPD",
    langkah: "11",
    pelakuBerikutnya: "Admin Wilayah",
    mapGroup: "Rumah Terbangun",
    progresDefault: 90,
    badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
  },
  "ST-13": {
    kode: "ST-13",
    label: "Proses pencairan dan serah terima",
    langkah: "11–13",
    pelakuBerikutnya: "Admin Wilayah, Admin Provinsi",
    mapGroup: "Rumah Terbangun",
    progresDefault: 95,
    badgeClass: "bg-pink-50 text-pink-800 border-pink-200",
  },
  "ST-14": {
    kode: "ST-14",
    label: "Selesai, dana diterima vendor melalui SI",
    langkah: "14",
    pelakuBerikutnya: "-",
    mapGroup: "Dibayarkan",
    progresDefault: 100,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export const LIST_STATUS_KODE = Object.keys(STATUS_FLOW) as StatusCode[];
