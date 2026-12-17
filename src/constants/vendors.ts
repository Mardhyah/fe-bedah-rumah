export interface VerifiedVendorDef {
  id: string;
  nama: string;
  picNama: string;
  wilayahKerja: string[];
  statusVerifikasi: "Terverifikasi" | "Menunggu" | "Perlu Perbaikan";
}

export const VERIFIED_VENDORS: VerifiedVendorDef[] = [
  {
    id: "VND-01",
    nama: "CV Karya Konstruksi Jaya",
    picNama: "Hendra Wijaya",
    wilayahKerja: ["Jakarta Timur", "Jakarta Pusat", "Jakarta Selatan"],
    statusVerifikasi: "Terverifikasi",
  },
  {
    id: "VND-02",
    nama: "PT Bangun Amanah Sejahtera",
    picNama: "Rahmat Hidayat",
    wilayahKerja: ["Jakarta Barat", "Jakarta Utara", "Kepulauan Seribu"],
    statusVerifikasi: "Terverifikasi",
  },
  {
    id: "VND-03",
    nama: "CV Berkah Mandiri Konstruksi",
    picNama: "Budi Santoso",
    wilayahKerja: ["Jakarta Pusat", "Jakarta Barat", "Jakarta Timur"],
    statusVerifikasi: "Terverifikasi",
  },
];
