export type StatusCode =
  | "ST-01"
  | "ST-02"
  | "ST-03"
  | "ST-04"
  | "ST-05"
  | "ST-06"
  | "ST-07"
  | "ST-08"
  | "ST-09"
  | "ST-10"
  | "ST-11"
  | "ST-12"
  | "ST-13"
  | "ST-14";

export type MapGroupStatus =
  | "Pengajuan"
  | "Pengerjaan"
  | "Rumah Terbangun"
  | "Dibayarkan";

export interface UnitDocument {
  docId: string;
  nama: string;
  tahap: string;
  wajib: boolean;
  fileName?: string;
  uploadedAt?: string;
  uploadedBy?: string;
  statusVerifikasi?: "Menunggu" | "Sesuai" | "Tidak Sesuai";
  catatan?: string;
}

export interface VerificationReturnLog {
  tanggal: string;
  verifikator: string;
  catatan: string;
  dokumenTidakSesuai: string[];
}

export interface RlhPhotoEntry {
  kriteriaId: number;
  tahap: "survei" | "proses50" | "selesai100";
  fileName: string;
  takenAt: string;
  lat: number;
  lng: number;
  hasMetadata: boolean;
}

export interface DefectItem {
  id: string;
  kriteriaId: number;
  deskripsi: string;
  status: "Terbuka" | "Diperbaiki" | "Ditutup";
  dibuatPada: string;
  diperbaikiPada?: string;
}

export interface AuditTrailEntry {
  id: string;
  waktu: string;
  pelaku: string;
  peran: string;
  aksi: string;
  detail: string;
}

export interface BedahRumahUnit {
  id: string;
  nomorPengajuan: string;
  tahunAnggaran: number;
  tanggalPengajuan: string;
  nama: string;
  nik: string;
  noKk: string;
  jenisKelamin: "L" | "P";
  telepon: string;
  jumlahTanggungan: number;
  statusTanah: "Milik Sendiri" | "Warisan" | "Hibah";
  alamat: string;
  rtRw: string;
  kelurahan: string;
  kecamatan: string;
  wilayah: string;
  lat: number;
  lng: number;
  bankNama: string;
  bankNoRekening: string;
  bankPemilik: string;
  statusKode: StatusCode;
  status: MapGroupStatus;
  biaya: number;
  vendorId?: string;
  vendorNama?: string;
  jadwalSurvei?: string;
  surveyTanggal?: string;
  surveyLuasBangunan?: number;
  surveyJumlahPenghuni?: number;
  surveyCatatanKerusakan?: string;
  nomorBaPersetujuan?: string;
  tanggalMulaiSpk?: string;
  targetSelesaiSpk?: string;
  progresPersen: number;
  slaHariTersisa: number;
  isOverSla: boolean;
  hasOpenDefect: boolean;
  sumberSimusId?: string;
  dokumen: UnitDocument[];
  riwayatPengembalian: VerificationReturnLog[];
  fotoRlh: RlhPhotoEntry[];
  defectList: DefectItem[];
  auditTrail: AuditTrailEntry[];
}

export interface WilayahTarget {
  wilayah: string;
  kode: string;
  targetUnit: number;
  alokasiAnggaran: number;
}
