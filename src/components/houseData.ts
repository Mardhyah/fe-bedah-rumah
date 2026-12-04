import { ProgramItem } from "./MapComponent";

export const INITIAL_DATA_RUMAH: ProgramItem[] = [
  // 1. Jakarta Pusat (10 Rumah)
  { id: "BDR-01", nama: "Rumah Bpk. Syarifuddin", alamat: "Jl. Kebon Sirih Barat RT 02/01", wilayah: "Jakarta Pusat", status: "Dibayarkan", lat: -6.1835, lng: 106.8315, biaya: 50000000 },
  { id: "BDR-02", nama: "Rumah Ibu Nurhayati", alamat: "Jl. Kebon Kacang RT 05/03", wilayah: "Jakarta Pusat", status: "Rumah Terbangun", lat: -6.1952, lng: 106.8152, biaya: 50000000 },
  { id: "BDR-03", nama: "Rumah Bpk. Rustam", alamat: "Johar Baru Utara RT 01/04", wilayah: "Jakarta Pusat", status: "Dibayarkan", lat: -6.1851, lng: 106.8524, biaya: 50000000 },
  { id: "BDR-04", nama: "Rumah Ibu Mulyani", alamat: "Cempaka Putih Timur RT 03/06", wilayah: "Jakarta Pusat", status: "Pengerjaan", lat: -6.1772, lng: 106.8685, biaya: 50000000 },
  { id: "BDR-05", nama: "Rumah Bpk. Syafi'i", alamat: "Kemayoran Gempol RT 04/02", wilayah: "Jakarta Pusat", status: "Pengajuan", lat: -6.1625, lng: 106.8552, biaya: 50000000 },
  { id: "BDR-06", nama: "Rumah Ibu Rodiah", alamat: "Serdang RT 07/03", wilayah: "Jakarta Pusat", status: "Pengajuan", lat: -6.1585, lng: 106.8642, biaya: 50000000 },
  { id: "BDR-07", nama: "Rumah Bpk. Ahmad Dahlan", alamat: "Petamburan II RT 02/04", wilayah: "Jakarta Pusat", status: "Pengerjaan", lat: -6.1915, lng: 106.8045, biaya: 50000000 },
  { id: "BDR-08", nama: "Rumah Bpk. Zulkifli", alamat: "Kampung Bali RT 01/01", wilayah: "Jakarta Pusat", status: "Dibayarkan", lat: -6.1885, lng: 106.8195, biaya: 50000000 },
  { id: "BDR-09", nama: "Rumah Ibu Khadijah", alamat: "Galur RT 06/02", wilayah: "Jakarta Pusat", status: "Rumah Terbangun", lat: -6.1745, lng: 106.8512, biaya: 50000000 },
  { id: "BDR-10", nama: "Rumah Bpk. Anwar", alamat: "Kwitang RT 03/05", wilayah: "Jakarta Pusat", status: "Pengajuan", lat: -6.1812, lng: 106.8415, biaya: 50000000 },

  // 2. Jakarta Utara (14 Rumah)
  { id: "BDR-11", nama: "Rumah Bpk. Slamet Riyadi", alamat: "Cilincing Barat RT 04/05", wilayah: "Jakarta Utara", status: "Dibayarkan", lat: -6.1152, lng: 106.9285, biaya: 50000000 },
  { id: "BDR-12", nama: "Rumah Ibu Aminah", alamat: "Kalibaru Timur RT 02/07", wilayah: "Jakarta Utara", status: "Dibayarkan", lat: -6.1082, lng: 106.9395, biaya: 50000000 },
  { id: "BDR-13", nama: "Rumah Bpk. Kartolo", alamat: "Muara Angke RT 06/02", wilayah: "Jakarta Utara", status: "Rumah Terbangun", lat: -6.1185, lng: 106.7752, biaya: 50000000 },
  { id: "BDR-14", nama: "Rumah Bpk. Arifin", alamat: "Pademangan Barat RT 03/06", wilayah: "Jakarta Utara", status: "Pengerjaan", lat: -6.1385, lng: 106.8385, biaya: 50000000 },
  { id: "BDR-15", nama: "Rumah Ibu Sunarti", alamat: "Lagoa RT 01/04", wilayah: "Jakarta Utara", status: "Pengajuan", lat: -6.1245, lng: 106.9052, biaya: 50000000 },
  { id: "BDR-16", nama: "Rumah Bpk. Marwan", alamat: "Tugu Selatan RT 05/01", wilayah: "Jakarta Utara", status: "Dibayarkan", lat: -6.1352, lng: 106.9185, biaya: 50000000 },
  { id: "BDR-17", nama: "Rumah Bpk. Badrun", alamat: "Semper Barat RT 07/03", wilayah: "Jakarta Utara", status: "Pengajuan", lat: -6.1285, lng: 106.9285, biaya: 50000000 },
  { id: "BDR-18", nama: "Rumah Ibu Ningsih", alamat: "Marunda Pulo RT 02/07", wilayah: "Jakarta Utara", status: "Pengajuan", lat: -6.1025, lng: 106.9652, biaya: 50000000 },
  { id: "BDR-19", nama: "Rumah Bpk. Sukardi", alamat: "Kamal Muara RT 01/01", wilayah: "Jakarta Utara", status: "Pengerjaan", lat: -6.1052, lng: 106.7215, biaya: 50000000 },
  { id: "BDR-20", nama: "Rumah Bpk. Haryono", alamat: "Rorotan RT 04/05", wilayah: "Jakarta Utara", status: "Dibayarkan", lat: -6.1452, lng: 106.9552, biaya: 50000000 },
  { id: "BDR-21", nama: "Rumah Ibu Marsiti", alamat: "Kebon Bawang RT 06/02", wilayah: "Jakarta Utara", status: "Rumah Terbangun", lat: -6.1252, lng: 106.8852, biaya: 50000000 },
  { id: "BDR-22", nama: "Rumah Bpk. Tarsono", alamat: "Sunter Agung RT 03/08", wilayah: "Jakarta Utara", status: "Pengajuan", lat: -6.1415, lng: 106.8652, biaya: 50000000 },
  { id: "BDR-23", nama: "Rumah Ibu Fatimah", alamat: "Warakas RT 02/03", wilayah: "Jakarta Utara", status: "Pengerjaan", lat: -6.1282, lng: 106.8785, biaya: 50000000 },
  { id: "BDR-24", nama: "Rumah Bpk. Basuki", alamat: "Sukapura RT 01/06", wilayah: "Jakarta Utara", status: "Dibayarkan", lat: -6.1425, lng: 106.9285, biaya: 50000000 },

  // 3. Jakarta Barat (12 Rumah)
  { id: "BDR-25", nama: "Rumah Ibu Ratna", alamat: "Cengkareng Barat RT 07/02", wilayah: "Jakarta Barat", status: "Pengajuan", lat: -6.1485, lng: 106.7215, biaya: 50000000 },
  { id: "BDR-26", nama: "Rumah Bpk. Marzuki", alamat: "Kalideres RT 03/04", wilayah: "Jakarta Barat", status: "Pengerjaan", lat: -6.1552, lng: 106.7025, biaya: 50000000 },
  { id: "BDR-27", nama: "Rumah Bpk. Tohir", alamat: "Tambora RT 01/05", wilayah: "Jakarta Barat", status: "Dibayarkan", lat: -6.1465, lng: 106.8042, biaya: 50000000 },
  { id: "BDR-28", nama: "Rumah Ibu Warsih", alamat: "Kebon Jeruk RT 04/01", wilayah: "Jakarta Barat", status: "Rumah Terbangun", lat: -6.1925, lng: 106.7685, biaya: 50000000 },
  { id: "BDR-29", nama: "Rumah Bpk. Ridwan", alamat: "Kapuk RT 05/03", wilayah: "Jakarta Barat", status: "Dibayarkan", lat: -6.1385, lng: 106.7452, biaya: 50000000 },
  { id: "BDR-30", nama: "Rumah Ibu Sumiati", alamat: "Kedaung Kali Angke RT 02/06", wilayah: "Jakarta Barat", status: "Pengajuan", lat: -6.1525, lng: 106.7552, biaya: 50000000 },
  { id: "BDR-31", nama: "Rumah Bpk. Darmaji", alamat: "Rawa Buaya RT 08/01", wilayah: "Jakarta Barat", status: "Pengerjaan", lat: -6.1685, lng: 106.7325, biaya: 50000000 },
  { id: "BDR-32", nama: "Rumah Bpk. Mursid", alamat: "Duri Kosambi RT 03/05", wilayah: "Jakarta Barat", status: "Pengajuan", lat: -6.1752, lng: 106.7152, biaya: 50000000 },
  { id: "BDR-33", nama: "Rumah Ibu Jamilah", alamat: "Meruya Selatan RT 04/02", wilayah: "Jakarta Barat", status: "Dibayarkan", lat: -6.2152, lng: 106.7385, biaya: 50000000 },
  { id: "BDR-34", nama: "Rumah Bpk. Kosim", alamat: "Joglo RT 01/08", wilayah: "Jakarta Barat", status: "Pengerjaan", lat: -6.2225, lng: 106.7425, biaya: 50000000 },
  { id: "BDR-35", nama: "Rumah Bpk. Taufik", alamat: "Grogol RT 02/04", wilayah: "Jakarta Barat", status: "Rumah Terbangun", lat: -6.1652, lng: 106.7852, biaya: 50000000 },
  { id: "BDR-36", nama: "Rumah Ibu Kartini", alamat: "Palmerah RT 05/01", wilayah: "Jakarta Barat", status: "Dibayarkan", lat: -6.1952, lng: 106.7925, biaya: 50000000 },

  // 4. Jakarta Selatan (11 Rumah)
  { id: "BDR-37", nama: "Rumah Bpk. Sobirin", alamat: "Pasar Minggu RT 02/08", wilayah: "Jakarta Selatan", status: "Pengajuan", lat: -6.2845, lng: 106.8425, biaya: 50000000 },
  { id: "BDR-38", nama: "Rumah Bpk. Jaelani", alamat: "Jagakarsa RT 05/02", wilayah: "Jakarta Selatan", status: "Pengerjaan", lat: -6.3285, lng: 106.8285, biaya: 50000000 },
  { id: "BDR-39", nama: "Rumah Ibu Halimah", alamat: "Mampang Prapatan RT 01/03", wilayah: "Jakarta Selatan", status: "Rumah Terbangun", lat: -6.2485, lng: 106.8285, biaya: 50000000 },
  { id: "BDR-40", nama: "Rumah Bpk. Subur", alamat: "Srengseng Sawah RT 06/07", wilayah: "Jakarta Selatan", status: "Dibayarkan", lat: -6.3512, lng: 106.8325, biaya: 50000000 },
  { id: "BDR-41", nama: "Rumah Ibu Kokom", alamat: "Lenteng Agung RT 03/04", wilayah: "Jakarta Selatan", status: "Dibayarkan", lat: -6.3152, lng: 106.8352, biaya: 50000000 },
  { id: "BDR-42", nama: "Rumah Bpk. Mansyur", alamat: "Pancoran Buntu RT 04/01", wilayah: "Jakarta Selatan", status: "Pengajuan", lat: -6.2512, lng: 106.8452, biaya: 50000000 },
  { id: "BDR-43", nama: "Rumah Bpk. Suhendra", alamat: "Tebet Barat RT 02/05", wilayah: "Jakarta Selatan", status: "Pengerjaan", lat: -6.2352, lng: 106.8512, biaya: 50000000 },
  { id: "BDR-44", nama: "Rumah Ibu Rohani", alamat: "Pesanggrahan RT 01/06", wilayah: "Jakarta Selatan", status: "Pengajuan", lat: -6.2552, lng: 106.7625, biaya: 50000000 },
  { id: "BDR-45", nama: "Rumah Bpk. Rohmat", alamat: "Bintaro RT 07/02", wilayah: "Jakarta Selatan", status: "Dibayarkan", lat: -6.2752, lng: 106.7685, biaya: 50000000 },
  { id: "BDR-46", nama: "Rumah Ibu Sa'adah", alamat: "Cilandak Barat RT 03/02", wilayah: "Jakarta Selatan", status: "Rumah Terbangun", lat: -6.2952, lng: 106.7952, biaya: 50000000 },
  { id: "BDR-47", nama: "Rumah Bpk. Samsul", alamat: "Kebayoran Lama Utara RT 05/01", wilayah: "Jakarta Selatan", status: "Dibayarkan", lat: -6.2385, lng: 106.7785, biaya: 50000000 },

  // 5. Jakarta Timur (11 Rumah)
  { id: "BDR-48", nama: "Rumah Bpk. Sulaeman", alamat: "Cakung Barat RT 03/05", wilayah: "Jakarta Timur", status: "Pengajuan", lat: -6.1852, lng: 106.9425, biaya: 50000000 },
  { id: "BDR-49", nama: "Rumah Ibu Komariah", alamat: "Pulogebang RT 06/04", wilayah: "Jakarta Timur", status: "Pengajuan", lat: -6.2125, lng: 106.9525, biaya: 50000000 },
  { id: "BDR-50", nama: "Rumah Bpk. Wardoyo", alamat: "Duren Sawit RT 02/01", wilayah: "Jakarta Timur", status: "Pengerjaan", lat: -6.2315, lng: 106.9152, biaya: 50000000 },
  { id: "BDR-51", nama: "Rumah Bpk. Hendra", alamat: "Cipinang Besar RT 04/06", wilayah: "Jakarta Timur", status: "Dibayarkan", lat: -6.2285, lng: 106.8725, biaya: 50000000 },
  { id: "BDR-52", nama: "Rumah Ibu Romlah", alamat: "Ciracas RT 05/02", wilayah: "Jakarta Timur", status: "Dibayarkan", lat: -6.3252, lng: 106.8785, biaya: 50000000 },
  { id: "BDR-53", nama: "Rumah Bpk. Suryadi", alamat: "Pondok Ranggon RT 01/03", wilayah: "Jakarta Timur", status: "Pengajuan", lat: -6.3452, lng: 106.9125, biaya: 50000000 },
  { id: "BDR-54", nama: "Rumah Ibu Yayah", alamat: "Cipayung RT 04/04", wilayah: "Jakarta Timur", status: "Pengerjaan", lat: -6.3185, lng: 106.9052, biaya: 50000000 },
  { id: "BDR-55", nama: "Rumah Bpk. Munir", alamat: "Kramat Jati RT 02/08", wilayah: "Jakarta Timur", status: "Rumah Terbangun", lat: -6.2715, lng: 106.8685, biaya: 50000000 },
  { id: "BDR-56", nama: "Rumah Ibu Masitoh", alamat: "Makasar RT 03/01", wilayah: "Jakarta Timur", status: "Dibayarkan", lat: -6.2785, lng: 106.8852, biaya: 50000000 },
  { id: "BDR-57", nama: "Rumah Bpk. Salim", alamat: "Kampung Melayu RT 05/02", wilayah: "Jakarta Timur", status: "Pengajuan", lat: -6.2252, lng: 106.8625, biaya: 50000000 },
  { id: "BDR-58", nama: "Rumah Ibu Rukayah", alamat: "Matraman RT 01/05", wilayah: "Jakarta Timur", status: "Dibayarkan", lat: -6.2052, lng: 106.8625, biaya: 50000000 },

  // 6. Kepulauan Seribu (2 Rumah)
  { id: "BDR-59", nama: "Rumah Bpk. Bahtiar", alamat: "Pulau Panggang RT 02/01", wilayah: "Kepulauan Seribu", status: "Dibayarkan", lat: -5.7425, lng: 106.6025, biaya: 50000000 },
  { id: "BDR-60", nama: "Rumah Ibu Nurbaeti", alamat: "Pulau Kelapa RT 01/03", wilayah: "Kepulauan Seribu", status: "Rumah Terbangun", lat: -5.6525, lng: 106.5652, biaya: 50000000 },
];

export const LIST_WILAYAH = [
  "Jakarta Pusat",
  "Jakarta Utara",
  "Jakarta Barat",
  "Jakarta Selatan",
  "Jakarta Timur",
  "Kepulauan Seribu",
];

export const DATA_STORAGE_KEY = "baznas_bedah_rumah_items";

export function loadHouses(): ProgramItem[] {
  if (typeof window === "undefined") return INITIAL_DATA_RUMAH;
  try {
    const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return INITIAL_DATA_RUMAH;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DATA_RUMAH;
  } catch {
    return INITIAL_DATA_RUMAH;
  }
}

export function saveHouses(items: ProgramItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn("Gagal menyimpan data:", err);
  }
}

export function generateNextHouseId(items: ProgramItem[]): string {
  const maxNum = items.reduce((max, item) => {
    const match = item.id.match(/BDR-(\d+)/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return num > max ? num : max;
  }, 0);
  return `BDR-${String(maxNum + 1).padStart(2, "0")}`;
}
