# Arsitektur & Panduan Implementasi — SI Bedah Rumah BAZNAS (BAZIS) DKI Jakarta

Dokumen ini menjadi panduan ringkas pengembangan frontend Next.js + TypeScript pada `fe-bedah-rumah` berdasarkan **`public/assets/BRD Sistem Informasi Bedah Rumah BAZNAS (BAZIS) Provinsi DKI Jakarta (2).pdf`** (v1.0).

---

## 1. Gambaran Besar Sistem

- **Nama Sistem**: Sistem Informasi Bedah Rumah (SI Bedah Rumah) BAZNAS (BAZIS) Provinsi DKI Jakarta
- **Cakupan Wilayah**: 5 Kota (`Jakarta Pusat`, `Jakarta Utara`, `Jakarta Barat`, `Jakarta Selatan`, `Jakarta Timur`) + 1 Kabupaten (`Kepulauan Seribu`)
- **Pagu Maksimal**: **Rp55.000.000** per unit rumah (`FR-03`, `FR-17`), dicairkan **1 kali per unit** (`FR-33`)
- **Di Luar Lingkup (v1.0)**: Transfer bank otomatis (sistem hanya mencatat PPD & bukti transfer), proses tender vendor, dan integrasi langsung ke sistem akuntansi eksternal.

### Alur Sederhana 1 Rumah (Dari Awal sampai Selesai)

```text
1. DAFTAR (Admin Wilayah)
   Tarik data SIMUS / input mustahik + tandai titik di peta + unggah 9 dokumen wajib
        │
        ▼
2. CEK DOKUMEN & SURVEI (Verifikator & Admin Wilayah)
   Verifikator cek 9 dokumen (jika kurang → kembalikan; jika lengkap → survei 10 foto RLH & tunjuk vendor)
        │
        ▼
3. RENCANA BIAYA & IZIN BANGUN (Vendor → Super Admin → Admin Provinsi)
   Vendor unggah RAB (≤ Rp55 jt) & desain → Super Admin setujui → Admin Provinsi terbitkan BA Persetujuan
        │
        ▼
4. BANGUN & CEK HASIL (Vendor ↔ Verifikator)
   Vendor unggah SPK + laporan progres 0% → 50% → 100% → Verifikator monitoring (jika ada defect → diperbaiki)
        │
        ▼
5. PENCAIRAN DANA (Admin Wilayah & Admin Provinsi)
   Rumah dinyatakan Layak → buat PPD → BAZNAS transfer ke rekening mustahik → serah terima & SI ke rekening Vendor
```

---

## 2. Peran Pengguna & Akun Uji Coba (`FR-04`, `FR-70`)

Sistem mendukung login dengan **username singkat** maupun **email lengkap** (`<username>@baznasbazisdki.id`).

| Peran | Cakupan Data | Tugas Utama | Username & Sandi |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Seluruh DKI | Setujui RAB/desain, verifikasi legalitas vendor, kelola akun, master data, target wilayah, matriks hak akses | `superadmin` / `superadminBR2026!` |
| **Admin Provinsi** | Seluruh DKI | Terbitkan BA Persetujuan Pembangunan, unggah bukti transfer BAZNAS ke rekening mustahik | `adminprovinsi` / `adminprovinsiBR2026!` |
| **Verifikator** | Seluruh DKI | Periksa 9 dokumen awal (Setuju/Kembalikan), monitoring lapangan, input *defect list* | `verifikator` / `verifikatorBR2026!` |
| **Admin Wilayah** | Wilayahnya saja | Input mustahik & 9 dokumen, tarik SIMUS, tunjuk vendor, input survei, buat PPD, BA Serah Terima, formulir & bukti SI | `adminwilayah` / `adminwilayahBR2026!` |
| **Pimpinan** | DKI / Wilayahnya | Memantau dashboard, peta, detail unit, & laporan (*read-only*, tanpa aksi persetujuan) | `pimpinan` / `pimpinanBR2026!` |
| **Vendor Pelaksana** | Unit yang ditugaskan | Lengkapi profil & legalitas, unggah RAB & desain, SPK, progres 0%/50%/100%, perbaikan *defect*, pantau pencairan | `vendor` / `vendorBR2026!` |

---

## 3. Siklus 14 Status (`ST-01` s.d. `ST-14`) & Warna Peta (`FR-61`)

> **Biar tidak tertukar:** **`ST-01`–`ST-14`** adalah status perjalanan berkas 1 unit rumah. **Tahap 1–4** di Bagian 6 adalah urutan kita membangun layar aplikasinya.

| Warna Peta | Kelompok Proses (BRD) | Kode | Arti Status | Pelaku Berikutnya |
| :---: | :--- | :---: | :--- | :--- |
| 🔵 **Biru** | Dalam pengajuan | `ST-01` | Draf | Admin Wilayah |
| 🔵 **Biru** | Dalam pengajuan | `ST-02` | Diajukan, menunggu verifikasi *(SLA 2 hari kerja)* | Verifikator |
| 🔵 **Biru** | Dalam pengajuan | `ST-03` | Dikembalikan ke wilayah | Admin Wilayah |
| 🔵 **Biru** | Dalam pengajuan | `ST-04` | Disetujui administrasi, menunggu survei | Admin Wilayah, Vendor |
| 🔵 **Biru** | Dalam pengajuan | `ST-05` | Penyusunan RAB dan desain | Vendor |
| 🔵 **Biru** | Dalam pengajuan | `ST-06` | Menunggu persetujuan RAB & desain *(SLA 2 hari kerja)* | Super Admin |
| 🔵 **Biru** | Dalam pengajuan | `ST-07` | Revisi RAB dan desain | Vendor |
| 🔵 **Biru** | Dalam pengajuan | `ST-08` | Disetujui pembangunan (BA terbit) | Vendor |
| 🟠 **Oranye** | Dalam pengerjaan | `ST-09` | Pelaksanaan pembangunan (SPK, 0% → 50% → 100%) | Vendor |
| 🟠 **Oranye** | Dalam pengerjaan | `ST-10` | Menunggu monitoring | Verifikator |
| 🟠 **Oranye** | Dalam pengerjaan | `ST-11` | Perbaikan *defect* *(SLA 7 hari kerja)* | Vendor |
| 🩷 **Pink** | Selesai dibangun, menunggu transfer | `ST-12` | Layak, menunggu PPD | Admin Wilayah |
| 🩷 **Pink** | Selesai dibangun, menunggu transfer | `ST-13` | Proses pencairan dan serah terima | Admin Wilayah, Admin Provinsi |
| 🟢 **Hijau** | Selesai seluruh proses | `ST-14` | Selesai, dana diterima vendor melalui SI | — |

- **Penanda Merah Peta (`FR-64`)**: Unit yang melewati batas waktu SLA (`ST-02`, `ST-06`, `ST-11`) atau memiliki *defect* terbuka diberi **bingkai merah** pada pin peta.

---

## 4. Kebutuhan Dokumen, Foto RLH, & Aturan Validasi

### A. 21 Dokumen Siklus Unit (`PDF/JPG/PNG`, maks 5 MB/file)
1. **Pengajuan Awal — 9 Dokumen (Admin Wilayah)**:
   `(1)` Fotokopi KTP, `(2)` Fotokopi KK, `(3)` SKTM, `(4)` Surat Keterangan Ahli Waris *(bila tanah/rumah warisan)*, `(5)` Surat Legalitas Tanah, `(6)` Surat Rekomendasi Kelurahan, `(7)` Surat Keterangan Tidak Sengketa, `(8)` Pakta Integritas, `(9)` Dokumentasi kondisi rumah terbaru *(min. 4 foto: depan, dalam, atap, sanitasi)*.
2. **Survei & Perencanaan**:
   `(10)` Hasil survei sebelum dibedah (Admin Wilayah), `(11)` RAB (Vendor), `(12)` Desain rumah (Vendor).
3. **Persetujuan & Pelaksanaan**:
   `(13)` BA Persetujuan Pembangunan (sistem & Admin Provinsi), `(14)` SPK vendor–mustahik (Vendor), `(15)` Laporan progres 0%, 50%, 100% berurutan (Vendor).
4. **Monitoring, Serah Terima, & Pencairan**:
   `(16)` Hasil monitoring & *defect list* (Verifikator), `(17)` PPD (Admin Wilayah), `(18)` BA Serah Terima 1 unit (Admin Wilayah & Vendor), `(19)` Bukti transfer BAZNAS ke rekening mustahik (Admin Provinsi), `(20)` Formulir *Standing Instruction* (SI) ditandatangani mustahik (Admin Wilayah), `(21)` Bukti transfer SI ke rekening vendor (Admin Wilayah).

### B. 10 Kriteria Foto Rumah Layak Huni (Buku Saku RLH 2025)
Setiap foto wajib memuat **tanggal, jam, dan koordinat GPS** (`FR-51`, `NFR-04`):
1. Lokasi & lingkungan sekitar bukan lahan berisiko tinggi *(Survei)*
2. Pondasi & sloof *(Survei, 50%, 100%)*
3. Kolom, dinding, & ringbalok *(Survei, 50%, 100%)*
4. Rangka & penutup atap *(Survei, 50% opsional, 100%)*
5. Lantai *(Survei, 100%)*
6. Instalasi listrik & air *(Survei, 100%)*
7. Ruang dalam ($\ge 7{,}2\text{ m}^2$/orang, ideal $9\text{ m}^2$, tinggi $\pm 2{,}8\text{ m}$) *(Survei, 100%)*
8. Sumber air minum layak *(Survei, 100%)*
9. Akses sanitasi layak: jamban leher angsa & tangki septik *(Survei, 50% sebelum ditutup, 100%)*
10. Jendela & ventilasi: bukaan cahaya $\ge 10\%$, udara $\ge 5\%$ *(Survei, 100%)*

### C. Aturan Validasi Penting
- **Anti Duplikasi (`FR-08`)**: Cek NIK & No. KK terhadap seluruh data se-DKI.
- **Batas Pagu (`FR-17`)**: Tolak RAB $>$ **Rp55.000.000**; beri peringatan bila melampaui target/alokasi wilayah (`FR-47`).
- **Nomor Otomatis BA (`FR-19`)**: Format `Nomor/BR/Kode Wilayah/Bulan Romawi/Tahun` (contoh: `001/BR/JP/XI/2026`), reset `001` tiap tahun per wilayah (`JP`, `JU`, `JB`, `JS`, `JT`, `KS`).
- **Syarat Pencairan (`FR-28`, `FR-32`, `FR-33`, `FR-59`)**: PPD hanya terbit bila status monitoring **Layak** (1x per unit); transfer provinsi ke mustahik dilakukan setelah PPD tanpa menunggu serah terima; sistem mencocokkan nominal **RAB = transfer mustahik = transfer SI** dan rekening tujuan vendor terverifikasi.
- **Pelindungan Data (`NFR-03`)**: NIK, No. KK, dan nomor rekening disamarkan di daftar dan tidak tampil di popup peta publik.

---

## 5. Status File di `src/` Saat Ini

Keterangan: `✅ Sudah berjalan` · `🟨 Masih kerangka/stub` · `⬜ Belum dibuat`

```text
src/
├── types/
│   ├── auth.ts                     ✅ Tipe peran, sesi, dan matriks hak akses
│   └── house.ts                    ✅ Tipe unit, dokumen, foto RLH, defect, audit trail
├── constants/
│   ├── accessMatrix.ts             ✅ Aturan hak akses awal 6 peran (I / S / L / -)
│   ├── demoAccounts.ts             ✅ 6 akun uji coba sesuai BRD
│   ├── documents.ts                ✅ Daftar 9 dokumen awal, 21 dokumen siklus, 10 kriteria RLH
│   ├── statusFlow.ts               ✅ ST-01..ST-14, target 2026, pagu Rp55 jt, warna peta
│   └── vendors.ts                  ✅ Daftar vendor terverifikasi untuk penugasan survei
├── services/
│   ├── authService.ts              ✅ Login, cek akses, timeout 30 menit, lock 5x salah
│   ├── houseService.ts             ✅ CRUD unit lokal (localStorage), cek duplikat NIK/KK, masking
│   └── simusService.ts             ✅ Data simulasi & pencarian mustahik SIMUS
├── components/
│   ├── MapComponent.tsx            ✅ Peta publik (perlu upgrade cluster, SLA, & filter lanjutan)
│   ├── MapPopup.ts                 ✅ Popup peta publik
│   ├── HouseDetailModal.tsx        ✅ Side-drawer ringkas + tautan Lihat Detail unit
│   ├── AdminMapPicker.tsx          ✅ Pemilih titik koordinat admin
│   └── houseData.ts                ✅ 60 data titik awal se-DKI Jakarta
└── app/
    ├── page.tsx                    ✅ Halaman Peta Sebaran publik
    ├── login/page.tsx              ✅ Halaman Login 6 peran
    └── admin/
        ├── layout.tsx              ✅ Sidebar dinamis sesuai peran + topbar
        ├── page.tsx                ✅ Dashboard ringkasan target vs realisasi
        ├── pengajuan/
        │   ├── page.tsx            ✅ Input/edit titik peta, Ambil Data SIMUS, & checklist 9 dokumen
        │   └── [id]/page.tsx       ✅ Profil lengkap 1 unit rumah (21 dokumen, survei 10 foto RLH, audit trail)
        ├── verifikasi/page.tsx     ✅ Verifikasi 9 dokumen (Sesuai / Kembalikan ST-03 / Setujui ST-04)
        ├── rab-persetujuan/page.tsx🟨 Unggah RAB/desain, persetujuan, & BA Persetujuan Pembangunan
        ├── pencairan/page.tsx      🟨 PPD, bukti transfer ke mustahik, BA Serah Terima, & SI
        ├── vendor/page.tsx         🟨 Profil, PIC, legalitas vendor, & pengingat kedaluwarsa
        ├── laporan/page.tsx        🟨 Unduhan Excel & PDF (6 jenis laporan)
        └── pengaturan/page.tsx     🟨 Kelola akun, master data target, & checklist hak akses
```

---

## 6. Urutan Pengerjaan Praktis (Dari Depan ke Belakang)

Agar alur aplikasi langsung menyambung setiap kali satu tahap selesai, pengerjaan dibagi menjadi **4 tahap praktis**:

1. **Tahap 1 — Fondasi, Login, & Peta Awal** *(✅ Selesai)*
   - Struktur `types/`, `constants/`, `services/`, halaman `/login` 6 peran, sidebar dinamis `/admin/layout.tsx`, dashboard ringkas `/admin`, serta input titik peta & **Ambil Data SIMUS** di `/admin/pengajuan`.
2. **Tahap 2 — Gerbang Depan: 9 Dokumen, Verifikasi, Survei RLH, & Detail Unit** *(✅ Selesai — `ST-01` s.d. `ST-04`)*
   - `/admin/pengajuan`: checklist & unggah **9 dokumen wajib**, simpan draf (`ST-01`) vs ajukan (`ST-02`), serta tombol Detail unit.
   - `/admin/verifikasi`: pemeriksaan 9 dokumen oleh Verifikator (`Sesuai` → `ST-04` atau `Kembalikan` → `ST-03` dengan catatan).
   - `/admin/pengajuan/[id]`: profil lengkap 1 unit (identitas tersamar `NFR-03`, status 21 dokumen, form penugasan vendor + **Survei 10 foto RLH** (`ST-04` → `ST-05`), *defect list*, dan *audit trail*).
3. **Tahap 3 — Pembangunan, Monitoring, & Pencairan Dana** *(⬅️ Posisi Saat Ini — `ST-05` s.d. `ST-14`)*
   - Isi `/admin/rab-persetujuan`: unggah RAB ($\le$ Rp55 jt) & desain oleh Vendor (`ST-05`–`ST-06`), persetujuan/revisi Super Admin (`ST-07`), serta penerbitan nomor otomatis & PDF BA Persetujuan (`ST-08`).
   - Modul pelaksanaan & monitoring: unggah SPK, laporan progres berurutan **0% → 50% → 100%** (`ST-09`), monitoring Verifikator & perbaikan *defect list* (`ST-10`–`ST-11`).
   - Isi `/admin/pencairan`: buat PPD (`ST-12`), unggah bukti transfer BAZNAS ke mustahik, BA Serah Terima, formulir & bukti transfer SI ke vendor dengan pencocokan nominal otomatis (`ST-13`–`ST-14`).
4. **Tahap 4 — Poles Peta Utama, Vendor, Notifikasi, & Laporan**
   - Upgrade `/` & `MapComponent.tsx`: *marker clustering*, bingkai merah lewat SLA/*defect*, ikon & label sesuai BRD, serta filter **Tahun Anggaran, Kecamatan, Kelurahan, & Vendor**.
   - Isi `/admin/vendor`, `/admin/pengaturan` (akun, master data, target wilayah, matriks checklist hak akses), `/admin/laporan` (ekspor Excel/PDF 6 laporan), dan lonceng notifikasi (`N1`–`N17`).
