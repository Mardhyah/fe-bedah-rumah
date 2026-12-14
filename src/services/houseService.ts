import { INITIAL_DATA_RUMAH } from "@/components/houseData";
import { ProgramItem } from "@/components/MapComponent";
import { INITIAL_9_DOCUMENTS } from "@/constants/documents";
import { STATUS_FLOW, WILAYAH_CODES } from "@/constants/statusFlow";
import { AuthSession } from "@/types/auth";
import {
  BedahRumahUnit,
  MapGroupStatus,
  StatusCode,
  UnitDocument,
} from "@/types/house";

export const UNITS_STORAGE_KEY = "baznas_bedah_rumah_units_v2";

function deriveStatusCode(status: MapGroupStatus, index: number): StatusCode {
  if (status === "Pengajuan") {
    const cycle: StatusCode[] = ["ST-01", "ST-02", "ST-03", "ST-04", "ST-05", "ST-06", "ST-08"];
    return cycle[index % cycle.length];
  }
  if (status === "Pengerjaan") {
    const cycle: StatusCode[] = ["ST-09", "ST-10", "ST-11"];
    return cycle[index % cycle.length];
  }
  if (status === "Rumah Terbangun") {
    return index % 2 === 0 ? "ST-12" : "ST-13";
  }
  return "ST-14";
}

function buildInitialDocs(statusKode: StatusCode): UnitDocument[] {
  const isVerified = !["ST-01", "ST-02", "ST-03"].includes(statusKode);
  return INITIAL_9_DOCUMENTS.map((doc) => ({
    docId: doc.docId,
    nama: doc.nama,
    tahap: doc.tahap,
    wajib: doc.wajib,
    fileName: statusKode === "ST-01" && doc.docId === "DOC-08" ? undefined : `${doc.docId.toLowerCase()}.pdf`,
    uploadedAt: statusKode === "ST-01" && doc.docId === "DOC-08" ? undefined : "2026-11-10",
    uploadedBy: "Admin Wilayah",
    statusVerifikasi: isVerified
      ? "Sesuai"
      : statusKode === "ST-03" && doc.docId === "DOC-05"
      ? "Tidak Sesuai"
      : "Menunggu",
    catatan:
      statusKode === "ST-03" && doc.docId === "DOC-05"
        ? "Scan surat legalitas tanah kurang jelas, mohon unggah ulang."
        : undefined,
  }));
}

function enrichProgramItem(item: ProgramItem, index: number): BedahRumahUnit {
  const statusKode = deriveStatusCode(item.status, index);
  const meta = STATUS_FLOW[statusKode];
  const kodeWil = WILAYAH_CODES[item.wilayah] || "DKI";
  const numPart = item.id.replace(/\D/g, "").padStart(4, "0");

  // Sebagian unit ditugaskan ke vendor demo VND-01 agar akun demo vendor memiliki data
  const hasVendor = !["ST-01", "ST-02", "ST-03"].includes(statusKode);
  const assignDemoVendor = hasVendor && (index % 3 === 0 || item.wilayah === "Jakarta Timur");

  const isOverSla = statusKode === "ST-02" && index % 4 === 0;
  const hasOpenDefect = statusKode === "ST-11";

  const alamatParts = item.alamat.split("RT");
  const cleanJalan = alamatParts[0].trim();
  const rtRw = alamatParts[1] ? `RT ${alamatParts[1].trim()}` : "RT 01/02";

  const suffix = String(index + 1).padStart(4, "0");

  return {
    id: item.id,
    nomorPengajuan: `BR-${kodeWil}-2026-${numPart}`,
    tahunAnggaran: 2026,
    tanggalPengajuan: "2026-11-10",
    nama: item.nama,
    nik: `317401150875${suffix}`,
    noKk: `317401100508${suffix}`,
    jenisKelamin: item.nama.includes("Ibu") ? "P" : "L",
    telepon: `08128800${suffix}`,
    jumlahTanggungan: (index % 4) + 2,
    statusTanah: index % 5 === 0 ? "Warisan" : "Milik Sendiri",
    alamat: item.alamat,
    rtRw,
    kelurahan: cleanJalan.split(" ").slice(-1)[0] || "Kelurahan",
    kecamatan: item.wilayah.replace("Jakarta ", "Kec. "),
    wilayah: item.wilayah,
    lat: item.lat,
    lng: item.lng,
    bankNama: "Bank DKI",
    bankNoRekening: `1012300${suffix}`,
    bankPemilik: item.nama.replace(/^Rumah\s+(Bpk\.|Ibu)\s+/i, ""),
    statusKode,
    status: item.status,
    biaya: item.biaya,
    vendorId: hasVendor ? (assignDemoVendor ? "VND-01" : "VND-02") : undefined,
    vendorNama: hasVendor
      ? assignDemoVendor
        ? "CV Karya Konstruksi Jaya"
        : "PT Bangun Amanah Sejahtera"
      : undefined,
    progresPersen: meta.progresDefault,
    slaHariTersisa: isOverSla ? -1 : meta.slaHariKerja ?? 0,
    isOverSla,
    hasOpenDefect,
    dokumen: buildInitialDocs(statusKode),
    riwayatPengembalian:
      statusKode === "ST-03"
        ? [
            {
              tanggal: "2026-11-12",
              verifikator: "Tim Verifikator Provinsi",
              catatan: "Dokumen legalitas tanah buram.",
              dokumenTidakSesuai: ["Surat Legalitas Tanah"],
            },
          ]
        : [],
    fotoRlh: [],
    defectList: hasOpenDefect
      ? [
          {
            id: `DEF-${item.id}-1`,
            kriteriaId: 9,
            deskripsi: "Saluran pembuangan tangki septik belum terpasang rapi.",
            status: "Terbuka",
            dibuatPada: "2026-11-19",
          },
        ]
      : [],
    auditTrail: [
      {
        id: `AUD-${item.id}-1`,
        waktu: "2026-11-10 09:30",
        pelaku: `Admin Wilayah ${item.wilayah}`,
        peran: "Admin Wilayah",
        aksi: "Input Pengajuan",
        detail: `Mendaftarkan unit ${item.id} (${item.nama})`,
      },
    ],
  };
}

export const INITIAL_UNITS: BedahRumahUnit[] = INITIAL_DATA_RUMAH.map(enrichProgramItem);

export function loadUnits(): BedahRumahUnit[] {
  if (typeof window === "undefined") return INITIAL_UNITS;
  try {
    const raw = window.localStorage.getItem(UNITS_STORAGE_KEY);
    if (!raw) return INITIAL_UNITS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_UNITS;
  } catch {
    return INITIAL_UNITS;
  }
}

export function saveUnits(units: BedahRumahUnit[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UNITS_STORAGE_KEY, JSON.stringify(units));
  } catch (err) {
    console.warn("Gagal menyimpan data unit:", err);
  }
}

export function resetUnitsToInitial(): BedahRumahUnit[] {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(UNITS_STORAGE_KEY);
  }
  return INITIAL_UNITS;
}

/** Membatasi cakupan unit sesuai peran (FR-02): Admin Wilayah -> wilayahnya; Vendor -> unit ditugaskan */
export function filterUnitsForSession(
  units: BedahRumahUnit[],
  session: AuthSession | null
): BedahRumahUnit[] {
  if (!session) return units;
  if (session.role === "adminwilayah" && session.wilayah) {
    return units.filter((u) => u.wilayah === session.wilayah);
  }
  if (session.role === "vendor" && session.vendorId) {
    return units.filter((u) => u.vendorId === session.vendorId);
  }
  return units;
}

/** Menyamarkan sebagian NIK / No. KK / Rekening sesuai NFR-03 & UU PDP */
export function maskSensitiveNumber(value: string): string {
  const clean = value.trim();
  if (clean.length <= 6) return "******";
  const prefix = clean.slice(0, 4);
  const suffix = clean.slice(-4);
  return `${prefix}******${suffix}`;
}

/** Mengecek duplikasi NIK atau No. KK se-DKI (FR-08) */
export function checkDuplicateNikOrKk(
  units: BedahRumahUnit[],
  nik: string,
  noKk: string,
  excludeId?: string
): BedahRumahUnit | undefined {
  const cleanNik = nik.trim();
  const cleanKk = noKk.trim();
  return units.find(
    (u) =>
      u.id !== excludeId &&
      ((cleanNik && u.nik === cleanNik) || (cleanKk && u.noKk === cleanKk))
  );
}

export function generateNextUnitId(units: BedahRumahUnit[]): string {
  const maxNum = units.reduce((max, u) => {
    const match = u.id.match(/BDR-(\d+)/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return num > max ? num : max;
  }, 0);
  return `BDR-${String(maxNum + 1).padStart(2, "0")}`;
}

export function toProgramItem(unit: BedahRumahUnit): ProgramItem {
  return {
    id: unit.id,
    nama: unit.nama,
    alamat: unit.alamat,
    wilayah: unit.wilayah,
    status: unit.status,
    lat: unit.lat,
    lng: unit.lng,
    biaya: unit.biaya,
  };
}
