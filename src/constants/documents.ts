export interface MasterDocumentDef {
  docId: string;
  nama: string;
  tahap: string;
  pelaku: string;
  wajib: boolean;
  keterangan?: string;
}

export const INITIAL_9_DOCUMENTS: MasterDocumentDef[] = [
  { docId: "DOC-01", nama: "Fotokopi KTP", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-02", nama: "Fotokopi Kartu Keluarga", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-03", nama: "SKTM", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-04", nama: "Surat Keterangan Ahli Waris", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: false, keterangan: "Wajib bila tanah/rumah warisan" },
  { docId: "DOC-05", nama: "Surat Legalitas Tanah", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-06", nama: "Surat Rekomendasi Kelurahan", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-07", nama: "Surat Keterangan Tidak Sengketa", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-08", nama: "Pakta Integritas", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-09", nama: "Dokumentasi kondisi rumah terbaru", tahap: "Pengajuan", pelaku: "Admin Wilayah", wajib: true, keterangan: "Minimal 4 foto (depan, dalam, atap, sanitasi)" },
];

export const ALL_21_DOCUMENTS: MasterDocumentDef[] = [
  ...INITIAL_9_DOCUMENTS,
  { docId: "DOC-10", nama: "Hasil survei rumah sebelum dibedah", tahap: "Survei", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-11", nama: "RAB", tahap: "Perencanaan", pelaku: "Vendor", wajib: true },
  { docId: "DOC-12", nama: "Desain rumah", tahap: "Perencanaan", pelaku: "Vendor", wajib: true },
  { docId: "DOC-13", nama: "Berita Acara Persetujuan Pembangunan", tahap: "Persetujuan", pelaku: "Admin Provinsi", wajib: true },
  { docId: "DOC-14", nama: "SPK vendor dengan mustahik", tahap: "Pelaksanaan", pelaku: "Vendor", wajib: true },
  { docId: "DOC-15", nama: "Laporan progres 0%, 50%, 100%", tahap: "Pelaksanaan", pelaku: "Vendor", wajib: true },
  { docId: "DOC-16", nama: "Hasil monitoring dan defect list", tahap: "Monitoring", pelaku: "Verifikator", wajib: true },
  { docId: "DOC-17", nama: "PPD (Permohonan Pencairan Dana)", tahap: "Pencairan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-18", nama: "Berita Acara Serah Terima 1 unit rumah", tahap: "Serah terima", pelaku: "Admin Wilayah, Vendor", wajib: true },
  { docId: "DOC-19", nama: "Bukti transfer BAZNAS ke rekening mustahik", tahap: "Pencairan", pelaku: "Admin Provinsi", wajib: true },
  { docId: "DOC-20", nama: "Formulir Standing Instruction (SI)", tahap: "Pencairan", pelaku: "Admin Wilayah", wajib: true },
  { docId: "DOC-21", nama: "Bukti transfer SI dari mustahik ke vendor", tahap: "Pencairan", pelaku: "Admin Wilayah", wajib: true },
];

export interface RlhCriterionDef {
  id: number;
  kriteria: string;
  yangDifoto: string;
  wajibSurvei: boolean;
  wajib50: boolean | "opsional";
  wajib100: boolean;
}

export const RLH_10_CRITERIA: RlhCriterionDef[] = [
  { id: 1, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Lokasi & lingkungan sekitar (bukan lahan berisiko tinggi)", wajibSurvei: true, wajib50: false, wajib100: false },
  { id: 2, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Pondasi dan sloof (galian, tulangan, pengecoran)", wajibSurvei: true, wajib50: true, wajib100: true },
  { id: 3, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Kolom, dinding, dan ringbalok", wajibSurvei: true, wajib50: true, wajib100: true },
  { id: 4, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Rangka dan penutup atap", wajibSurvei: true, wajib50: "opsional", wajib100: true },
  { id: 5, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Lantai", wajibSurvei: true, wajib50: false, wajib100: true },
  { id: 6, kriteria: "Ketahanan dan keselamatan", yangDifoto: "Instalasi listrik dan air", wajibSurvei: true, wajib50: false, wajib100: true },
  { id: 7, kriteria: "Kecukupan luas ruang", yangDifoto: "Ruang dalam (min. 7,2 m2/orang, tinggi 2,8 m)", wajibSurvei: true, wajib50: false, wajib100: true },
  { id: 8, kriteria: "Akses air minum layak", yangDifoto: "Sumber air (PDAM / sumur bor terlindung)", wajibSurvei: true, wajib50: false, wajib100: true },
  { id: 9, kriteria: "Akses sanitasi layak", yangDifoto: "Jamban leher angsa & tangki septik/IPAL", wajibSurvei: true, wajib50: true, wajib100: true },
  { id: 10, kriteria: "Pencahayaan dan penghawaan", yangDifoto: "Jendela & ventilasi (cahaya >= 10%, udara >= 5%)", wajibSurvei: true, wajib50: false, wajib100: true },
];
