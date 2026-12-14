# Arsitektur & Blueprint Implementasi Frontend — SI Bedah Rumah BAZNAS (BAZIS) DKI Jakarta

Dokumen ini merangkum pemetaan kebutuhan dari **`public/assets/BRD Sistem Informasi Bedah Rumah BAZNAS (BAZIS) Provinsi DKI Jakarta (2).pdf`** (Versi 1.0, 28 halaman) ke dalam rancangan struktur kode frontend Next.js + TypeScript pada proyek `fe-bedah-rumah`.

---

## 1. Ringkasan Bisnis & Cakupan Sistem

- **Nama Sistem**: Sistem Informasi Bedah Rumah (SI Bedah Rumah) BAZNAS (BAZIS) Provinsi DKI Jakarta
- **Pemilik Bisnis**: Bidang Pemberdayaan, BAZNAS (BAZIS) Provinsi DKI Jakarta
- **Cakupan Wilayah**: 5 Kota Administrasi (`Jakarta Pusat`, `Jakarta Utara`, `Jakarta Barat`, `Jakarta Selatan`, `Jakarta Timur`) dan 1 Kabupaten (`Kepulauan Seribu`)
- **Pagu Bantuan Maksimal**: **Rp55.000.000** per unit rumah (`FR-03`, `FR-17`) — dicairkan **1 kali per unit**
- **Out of Scope (v1.0)**:
  - Proses transfer perbankan otomatis (sistem hanya mencatat PPD & bukti transfer)
  - Proses tender/pengadaan vendor (vendor didaftarkan oleh Super Admin)
  - Integrasi langsung ke sistem akuntansi/keuangan eksternal

---

## 2. Perbandingan Kondisi Kode Saat Ini vs Kebutuhan BRD

| Modul / File Saat Ini | Kondisi Saat Ini | Yang Perlu Ditambahkan / Disesuaikan (BRD) |
| :--- | :--- | :--- |
| **Peta Sebaran** (`src/app/page.tsx`, `src/components/MapComponent.tsx`, `src/components/MapPopup.ts`) | - 4 warna pin (`Pengajuan`, `Pengerjaan`, `Rumah Terbangun`, `Dibayarkan`)<br>- GeoJSON 42 kecamatan + arsir wilayah<br>- Popup ringkas & side-drawer | - **Marker Clustering** dengan angka jumlah unit (`FR-60`)<br>- **Bingkai merah** pada pin lewat SLA / ada *defect* terbuka (`FR-64`)<br>- Filter **Tahun Anggaran, Kecamatan, Kelurahan, Vendor** (`FR-63`)<br>- Pembatasan data sesuai cakupan peran |
| **Detail Unit** (`src/components/HouseDetailModal.tsx`) | Side-drawer ringkas berisi foto contoh, lokasi, pelaksana, progres %, RAB, pencairan, dan 3 riwayat | Halaman profil lengkap `/admin/pengajuan/[id]` (`FR-36`): data mustahik (NIK/rekening tersamar `NFR-03`), 21 dokumen, checklist 10 foto RLH, *defect list*, dan *audit trail* (`FR-35`) |
| **Login** (`src/app/login/page.tsx`) | 1 akun uji coba lokal (`admin` / `baznas2026`) | - 6 peran akun demo resmi BRD (`FR-70`)<br>- Penanda **"Mode Demo"** saat login demo (`FR-72`)<br>- Auto-logout 30 menit tidak aktif & kunci akun 5x gagal login (`NFR-02`)<br>- Opsi verifikasi OTP surel/WhatsApp (`FR-04`) |
| **Master Data & Store** (`src/components/houseData.ts`) | `ProgramItem` berisi 8 field (`id, nama, alamat, wilayah, status, lat, lng, biaya`) dengan pagu contoh Rp50 jt | Struktur entitas lengkap: Mustahik, Pengajuan (`ST-01`–`ST-14`), Vendor, Survei & Progres RLH, Monitoring/Defect, Pencairan (PPD, Transfer Provinsi, SI Bank), Target per Wilayah |
| **Dashboard Admin** (`src/app/admin/layout.tsx`, `page.tsx`, `verifikasi/page.tsx`) | Sidebar `#2B5748` dengan 2 menu (`Input Titik Rumah` dan halaman kosong `Verifikasi`) + `AdminMapPicker` | - Menu sidebar dinamis sesuai **Matriks Hak Akses** (`FR-66`, `FR-67`)<br>- Halaman ringkasan target vs realisasi, alur verifikasi 9 dokumen, persetujuan RAB/BA, pencairan, vendor, laporan Excel/PDF, dan pengaturan Super Admin |

---

## 3. Rancangan Struktur Folder & Kode (`src/`)

Struktur kode dipisahkan per tanggung jawab agar modular dan mudah disambungkan ke REST API backend di tahap berikutnya:

```text
src/
├── types/                        # Definisi tipe data TypeScript sesuai entitas BRD
│   ├── auth.ts                   # 6 Role, Session, Matriks Hak Akses (I / S / L / -)
│   ├── house.ts                  # Mustahik, Pengajuan (ST-01..ST-14), RAB, SPK, PPD, SI
│   ├── vendor.ts                 # Company profile, PIC, Legalitas & masa berlaku
│   └── checklist.ts              # 9 Dokumen awal, 21 Dokumen siklus, 10 Kriteria RLH
│
├── constants/                    # Aturan bisnis & data referensi statis BRD
│   ├── statusFlow.ts             # Pemetaan ST-01..ST-14 -> 4 kelompok warna peta & aturan SLA
│   ├── documents.ts              # Daftar 21 jenis dokumen & 10 kriteria foto RLH (2025)
│   ├── accessMatrix.ts           # Pengaturan awal matriks hak akses (Bagian 8 BRD)
│   └── demoAccounts.ts           # 6 akun demo resmi untuk mode UAT/Demo (FR-70)
│
├── services/                     # Lapisan data (awal: localStorage/mock; nanti: fetch API backend)
│   ├── authService.ts            # Login, cek hak akses (I/S/L/-), timeout 30m, lock 5x gagal
│   ├── houseService.ts           # CRUD pengajuan, cek duplikat NIK/KK, validasi pagu 55jt, nomor BA
│   ├── vendorService.ts          # CRUD profil vendor, PIC, legalitas, & pengingat 30 hari
│   └── notificationService.ts    # Pemicu notifikasi N1 - N17 & pengingat SLA
│
├── components/
│   ├── layout/
│   │   ├── PublicNavbar.tsx      # Navbar halaman peta publik
│   │   └── AdminShell.tsx        # Sidebar #2B5748 + Topbar + penanda Mode Demo + Lonceng Notifikasi
│   ├── map/
│   │   ├── MapComponent.tsx      # Peta utama + Cluster + GeoJSON 42 kec + bingkai merah SLA/defect
│   │   ├── MapPopup.ts           # Popup ringkas titik rumah (tanpa NIK & rekening)
│   │   └── AdminMapPicker.tsx    # Peta pemilih koordinat (FR-65)
│   ├── houses/
│   │   ├── HouseDetailModal.tsx  # Side-drawer ringkas dari peta
│   │   ├── MustahikForm.tsx      # Form data mustahik + 9 dokumen wajib + cek duplikat NIK/KK
│   │   ├── SurveyProgressForm.tsx# Form checklist 10 foto RLH (Survei, 0%, 50%, 100%) + GPS
│   │   ├── MonitoringDefect.tsx  # Form monitoring Verifikator & tindak lanjut defect oleh Vendor
│   │   └── DisbursementPanel.tsx # Pembuatan PPD, bukti transfer provinsi, & Standing Instruction (SI)
│   └── common/                   # Komponen UI kecil (Badge ST-01..14, Masking NIK/Rekening, SLA timer)
│
└── app/
    ├── page.tsx                  # Peta Sebaran & Ringkasan Wilayah (juga mode read-only Pimpinan)
    ├── login/page.tsx            # Halaman Login 6 peran + pengisian cepat akun demo UAT
    └── admin/
        ├── layout.tsx            # Auth guard + AdminShell (menu mengikuti hak akses peran)
        ├── page.tsx              # Dashboard Ringkasan (Target vs Realisasi, durasi, unit lewat SLA)
        ├── pengajuan/
        │   ├── page.tsx          # Daftar & Input Pengajuan + Peta Koordinat (Admin Wilayah)
        │   └── [id]/page.tsx     # Halaman Profil Lengkap Unit Rumah (FR-36)
        ├── verifikasi/page.tsx   # Verifikasi 9 Dokumen & Monitoring Lapangan/Defect (Verifikator)
        ├── rab-persetujuan/page.tsx # Persetujuan RAB/Desain (Super Admin) & BA (Admin Provinsi)
        ├── pencairan/page.tsx    # PPD, Transfer BAZNAS ke Mustahik, & SI ke Vendor
        ├── vendor/page.tsx       # Profil, Legalitas, & Verifikasi Vendor
        ├── laporan/page.tsx      # Unduhan 6 jenis laporan (Excel & PDF)
        └── pengaturan/           # Khusus Super Admin
            ├── akun/page.tsx     # Manajemen 6 peran akun & ikatan wilayah/vendor
            ├── master-data/page.tsx # Master wilayah, kecamatan, kelurahan, target tahunan, pagu
            └── hak-akses/page.tsx   # Matriks Checklist Hak Akses I/S/L + Audit Trail perubahan
```

---

## 4. Peran Pengguna, Cakupan Data, & Akun Demo

| Peran | Cakupan Data | Tanggung Jawab Utama | Username Singkat & Sandi (`FR-04` / `FR-70`) |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Seluruh DKI | Setujui RAB/desain, verifikasi legalitas vendor, kelola akun, master data, target wilayah, matriks hak akses | `superadmin` / `superadminBR2026!` |
| **Admin Provinsi** | Seluruh DKI | Terbitkan & tandatangani BA Persetujuan Pembangunan, unggah bukti transfer BAZNAS ke mustahik | `adminprovinsi` / `adminprovinsiBR2026!` |
| **Verifikator** | Seluruh DKI | Verifikasi 9 dokumen awal (Setuju/Kembalikan), monitoring lapangan, & input *defect list* | `verifikator` / `verifikatorBR2026!` |
| **Admin Wilayah** | Wilayahnya sendiri | Input mustahik & 9 dokumen, tugaskan vendor, input survei, buat PPD, unggah BA Serah Terima, formulir & bukti SI | `adminwilayah` / `adminwilayahBR2026!` |
| **Pimpinan** | Provinsi: DKI / Wilayah: wilayahnya | Melihat dashboard, detail pengajuan, & laporan (*read-only*, tanpa aksi persetujuan) | `pimpinan` / `pimpinanBR2026!` |
| **Vendor Pelaksana** | Unit yang ditugaskan | Lengkapi profil & legalitas, unggah RAB ($\le$ Rp55 jt), desain, SPK, progres 0%/50%/100%, perbaikan *defect*, cek pencairan | `vendor` / `vendorBR2026!` |

> **Catatan Login:** Sistem login mendukung **username singkat** (seperti pada tabel di atas) maupun **format email lengkap BRD** (`<username>@baznasbazisdki.id`) sebagai alias agar tetap kompatibel saat UAT. Untuk Admin Wilayah spesifik per kota nantinya dapat menggunakan akun terikat wilayah (misal `jakpus`, `jakut`, `jakbar`, `jaksel`, `jaktim`, `kepseribu`).

---

## 5. Siklus 14 Status (`ST-01` s.d. `ST-14`), Peta, & SLA

| Kode | Status | Langkah | Pelaku Tindakan Berikutnya | Kelompok Peta (`FR-61`) |
| :--- | :--- | :---: | :--- | :--- |
| `ST-01` | Draf | 1 | Admin Wilayah | Biru (*Dalam pengajuan*) |
| `ST-02` | Diajukan, menunggu verifikasi | 2 | Verifikator | Biru (*Dalam pengajuan*) |
| `ST-03` | Dikembalikan ke wilayah | 2 | Admin Wilayah | Biru (*Dalam pengajuan*) |
| `ST-04` | Disetujui administrasi, menunggu survei | 3 | Admin Wilayah, Vendor | Biru (*Dalam pengajuan*) |
| `ST-05` | Penyusunan RAB dan desain | 4 | Vendor | Biru (*Dalam pengajuan*) |
| `ST-06` | Menunggu persetujuan RAB dan desain | 5 | Super Admin | Biru (*Dalam pengajuan*) |
| `ST-07` | Revisi RAB dan desain | 4 | Vendor | Biru (*Dalam pengajuan*) |
| `ST-08` | Disetujui pembangunan (BA terbit) | 6 | Vendor | Biru (*Dalam pengajuan*) |
| `ST-09` | Pelaksanaan pembangunan | 7–8 | Vendor | Oranye (*Dalam pengerjaan*) |
| `ST-10` | Menunggu monitoring | 9–10 | Verifikator | Oranye (*Dalam pengerjaan*) |
| `ST-11` | Perbaikan defect | 10 | Vendor | Oranye (*Dalam pengerjaan*) |
| `ST-12` | Layak, menunggu PPD | 11 | Admin Wilayah | Pink (*Selesai dibangun, menunggu transfer*) |
| `ST-13` | Proses pencairan dan serah terima | 11–13 | Admin Wilayah, Admin Provinsi | Pink (*Selesai dibangun, menunggu transfer*) |
| `ST-14` | Selesai, dana diterima vendor melalui SI | 14 | — | Hijau (*Selesai seluruh proses*) |

### Aturan SLA (`FR-54` – `FR-56`)
- **Verifikasi dokumen**: maksimal **2 hari kerja**
- **Persetujuan RAB dan desain**: maksimal **2 hari kerja**
- **Perbaikan defect**: maksimal **7 hari kerja**
- Pengingat dikirim **H-1** dan saat SLA terlewati (`N16`). Unit yang melewati SLA atau masih memiliki *defect* terbuka ditandai **bingkai merah** pada peta (`FR-64`).

---

## 6. Checklist 21 Dokumen & 10 Kriteria Foto Rumah Layak Huni (RLH)

### A. 21 Dokumen Siklus Unit Rumah (Format PDF/JPG/PNG, maks 5 MB/file)
1. **Tahap Pengajuan (9 dokumen oleh Admin Wilayah)**: Fotokopi KTP, Fotokopi KK, SKTM, Surat Keterangan Ahli Waris *(wajib bila tanah/rumah warisan)*, Surat Legalitas Tanah, Surat Rekomendasi Kelurahan, Surat Keterangan Tidak Sengketa, Pakta Integritas, Dokumentasi kondisi rumah terbaru (minimal 4 foto: depan, dalam, atap, sanitasi).
2. **Tahap Survei & Perencanaan**: (10) Hasil survei sebelum dibedah (Admin Wilayah), (11) RAB (Vendor), (12) Desain rumah (Vendor).
3. **Tahap Persetujuan & Pelaksanaan**: (13) BA Persetujuan Pembangunan (sistem & Admin Provinsi), (14) SPK vendor dengan mustahik (Vendor), (15) Laporan progres 0%, 50%, 100% berurutan (Vendor).
4. **Tahap Monitoring, Serah Terima, & Pencairan**: (16) Hasil monitoring & *defect list* (Verifikator), (17) PPD (Admin Wilayah), (18) BA Serah Terima 1 unit rumah (Admin Wilayah & Vendor), (19) Bukti transfer BAZNAS ke rekening mustahik (Admin Provinsi), (20) Formulir *Standing Instruction* (SI) ditandatangani mustahik (Admin Wilayah), (21) Bukti transfer SI dari rekening mustahik ke rekening vendor (Admin Wilayah).

### B. 10 Item Foto Checklist Rumah Layak Huni (Buku Saku RLH 2025)
Setiap foto wajib memuat metadata **tanggal, jam, dan koordinat GPS** (`FR-51`, `NFR-04`):
1. Lokasi & lingkungan sekitar bukan lahan berisiko tinggi *(Survei)*
2. Pondasi & sloof *(Survei, 50%, 100%)*
3. Kolom, dinding, & ringbalok *(Survei, 50%, 100%)*
4. Rangka & penutup atap *(Survei, 50% bila sudah dikerjakan, 100%)*
5. Lantai *(Survei, 100%)*
6. Instalasi listrik & air *(Survei, 100%)*
7. Ruang dalam rumah, luas lantai $\ge 7{,}2\text{ m}^2$/orang (ideal $9\text{ m}^2$), tinggi langit-langit $\pm 2{,}8\text{ m}$ *(Survei, 100%)*
8. Sumber air minum layak *(Survei, 100%)*
9. Akses sanitasi layak: jamban leher angsa & tangki septik *(Survei, 50% sebelum tangki septik ditutup, 100%)*
10. Jendela & ventilasi: bukaan cahaya $\ge 10\%$, penghawaan $\ge 5\%$ luas lantai *(Survei, 100%)*

---

## 7. Aturan Validasi & Keamanan Kritis

- **Deteksi Duplikasi**: Cek NIK & No. KK terhadap seluruh data se-DKI termasuk penerima tahun sebelumnya (`FR-08`).
- **Validasi Pagu**: Sistem menolak RAB yang melebihi **Rp55.000.000** (`FR-17`) dan memberi peringatan bila melebihi target/alokasi wilayah (`FR-47`).
- **Penomoran Otomatis BA Persetujuan**: `Nomor/BR/Kode Wilayah/Bulan Romawi/Tahun` (contoh: `001/BR/JP/XI/2026`; kode wilayah: `JP`, `JU`, `JB`, `JS`, `JT`, `KS`) mulai dari `001` tiap tahun per wilayah (`FR-19`).
- **Syarat Pencairan & Pencocokan Nominal**:
  - PPD hanya bisa dibuat jika hasil monitoring berstatus **Layak** (`FR-28`) dan hanya **1 kali** per unit (`FR-33`).
  - Transfer provinsi ke rekening mustahik dilakukan setelah PPD dibuat **tanpa menunggu serah terima** (`FR-32`).
  - Sistem mencocokkan nilai RAB = nominal transfer BAZNAS ke mustahik = nominal SI ke vendor, serta memastikan rekening tujuan SI sama dengan rekening vendor terverifikasi (`FR-59`).
- **Perlindungan Data Pribadi (`NFR-03` / UU No. 27 Tahun 2022)**: NIK dan nomor rekening mustahik disamarkan sebagian di daftar dan tidak ditampilkan pada popup peta.
- **Proteksi Matriks Hak Akses (`FR-68`, `FR-69`)**: Hak akses Super Admin pada menu Pengaturan Hak Akses dan Kelola Akun tidak dapat dihapus, dan akun Super Admin utama tidak dapat dihapus/dinonaktifkan.

---

## 8. Peta Jalan Implementasi Bertahap

1. **Fase 1 — Fondasi Data, Multi-Role Login, & Sidebar Dinamis**
   - Membuat `types/`, `constants/` (`ST-01`..`ST-14`, 6 akun demo, matriks hak akses awal), dan `services/`.
   - Memperbarui `/login` untuk 6 peran + penanda `"Mode Demo"`, serta menyesuaikan `AdminShell` agar menu sidebar mengikuti hak akses peran.
2. **Fase 2 — Upgrade Peta Utama & Halaman Profil Unit (`FR-36`)**
   - Menambahkan *marker clustering*, bingkai merah SLA/defect, dan filter lanjutan (tahun, kecamatan, kelurahan, vendor) di peta utama.
   - Membangun `/admin/pengajuan/[id]` lengkap dengan 21 dokumen, checklist foto RLH, riwayat proses, dan *audit trail*.
3. **Fase 3 — Pengajuan Wilayah, Verifikasi Dokumen, & Survei RLH**
   - Melengkapi form mustahik (cek duplikat NIK/KK, 9 dokumen wajib, simpan draf, penugasan vendor terverifikasi).
   - Mengisi `/admin/verifikasi` untuk pemeriksaan dokumen (Sesuai / Tidak Sesuai + catatan pengembalian) serta input hasil survei 10 poin RLH.
4. **Fase 4 — Perencanaan RAB/BA, Progres 0%/50%/100%, Monitoring Defect, & Pencairan**
   - Modul Vendor (RAB $\le$ Rp55 jt, desain, SPK, progres berurutan 0% $\rightarrow$ 50% $\rightarrow$ 100%, perbaikan defect).
   - Modul Super Admin & Admin Provinsi (persetujuan RAB, generate nomor & PDF BA Persetujuan, bukti transfer ke mustahik).
   - Modul Verifikator (monitoring lapangan & *defect list*) dan Admin Wilayah (PPD, BA Serah Terima, formulir & bukti SI).
5. **Fase 5 — Pengaturan Super Admin, Notifikasi (`N1`–`N17`), & Laporan Excel/PDF**
   - Halaman Kelola Akun, Master Data & Target Wilayah, Matriks Checklist Hak Akses, lonceng notifikasi, dan export 6 laporan.
