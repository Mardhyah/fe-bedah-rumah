export interface SimusMustahikRecord {
  simusId: string;
  nik: string;
  noKk: string;
  nama: string;
  jenisKelamin: "L" | "P";
  telepon: string;
  jumlahTanggungan: number;
  alamat: string;
  rtRw: string;
  kelurahan: string;
  kecamatan: string;
  wilayah: string;
  bankNama: string;
  bankNoRekening: string;
  bankPemilik: string;
}

// Data contoh simulasi API SIMUS (Sistem Informasi Mustahik) BAZNAS DKI
const MOCK_SIMUS_DATA: SimusMustahikRecord[] = [
  {
    simusId: "SIMUS-2026-0812",
    nik: "3175031204780004",
    noKk: "3175030902090012",
    nama: "Rumah Bpk. Sutrisno",
    jenisKelamin: "L",
    telepon: "081311223344",
    jumlahTanggungan: 4,
    alamat: "Jl. Raya Bekasi Timur Km 17 RT 04/03",
    rtRw: "RT 04/03",
    kelurahan: "Jatinegara Kaum",
    kecamatan: "Pulogadung",
    wilayah: "Jakarta Timur",
    bankNama: "Bank DKI",
    bankNoRekening: "10123998811",
    bankPemilik: "Sutrisno",
  },
  {
    simusId: "SIMUS-2026-0945",
    nik: "3174045208810002",
    noKk: "3174041506110008",
    nama: "Rumah Ibu Mariati",
    jenisKelamin: "P",
    telepon: "085699887766",
    jumlahTanggungan: 3,
    alamat: "Jl. Kemang Utara VII RT 02/04",
    rtRw: "RT 02/04",
    kelurahan: "Bangka",
    kecamatan: "Mampang Prapatan",
    wilayah: "Jakarta Selatan",
    bankNama: "Bank DKI",
    bankNoRekening: "10124556677",
    bankPemilik: "Mariati",
  },
  {
    simusId: "SIMUS-2026-1021",
    nik: "3173061905720007",
    noKk: "3173062201070019",
    nama: "Rumah Bpk. Dedi Kurniawan",
    jenisKelamin: "L",
    telepon: "081277665544",
    jumlahTanggungan: 5,
    alamat: "Jl. Peta Selatan Gang Masjid RT 06/01",
    rtRw: "RT 06/01",
    kelurahan: "Kalideres",
    kecamatan: "Kalideres",
    wilayah: "Jakarta Barat",
    bankNama: "Bank DKI",
    bankNoRekening: "10125667788",
    bankPemilik: "Dedi Kurniawan",
  },
];

export function lookupSimusByQuery(query: string): SimusMustahikRecord | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    MOCK_SIMUS_DATA.find(
      (r) =>
        r.nik.toLowerCase() === q ||
        r.simusId.toLowerCase() === q ||
        r.nama.toLowerCase().includes(q)
    ) || null
  );
}

export function listSampleSimusRecords(): SimusMustahikRecord[] {
  return MOCK_SIMUS_DATA;
}
