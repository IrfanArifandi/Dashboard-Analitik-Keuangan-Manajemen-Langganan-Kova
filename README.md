<div align="center">

# Kova — Dashboard Analitik Keuangan & Manajemen Langganan

Aplikasi web interaktif berbasis dasbor untuk mencatat arus kas harian (pemasukan & pengeluaran), melacak jadwal perpanjangan langganan rutin, memantau progres batas anggaran per kategori, serta mengelola cadangan data keuangan secara mandiri di browser.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0F3D3E?style=for-the-badge&logo=vercel&logoColor=white)](https://dashboard-analitik-keuangan-kova.vercel.app/)
![React](https://img.shields.io/badge/React-19-14B8A6?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**[Akses Live Demo](https://dashboard-analitik-keuangan-kova.vercel.app/)** · **[Fitur Utama](#fitur-utama)** · **[Tech Stack](#tech-stack)** · **[Instalasi Lokal](#menjalankan-secara-lokal)**

</div>

---

## Live Preview

### Tampilan Modul Aplikasi

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Manajemen Transaksi</strong><br />
      <sub>Pencarian real-time, filter multi-kriteria, rentang tanggal, dan pengurutan riwayat transaksi.</sub><br /><br />
      <img width="1366" height="640" alt="image" src="https://github.com/user-attachments/assets/9a5022b9-adb0-473a-b656-d950ddae735b" />
    </td>
    <td width="50%" valign="top">
      <strong>Tracker Langganan</strong><br />
      <sub>Pemantauan status jatuh tempo langganan aktif dengan aksi cepat pencatatan pembayaran otomatis.</sub><br /><br />
      <img width="1366" height="640" alt="image" src="https://github.com/user-attachments/assets/26ad03e0-3a3a-411e-a641-a38e27bed12d" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Analitik Arus Kas</strong><br />
      <sub>Evaluasi performa pemasukan terhadap pengeluaran berdasarkan periode yang dipilih.</sub><br /><br />
      <img width="1366" height="637" alt="image" src="https://github.com/user-attachments/assets/c492cf31-f801-4201-bd9f-7bb1e7410aee" />
    </td>
    <td width="50%" valign="top">
      <strong>Distribusi Kategori & Batas Anggaran</strong><br />
      <sub>Visualisasi proporsi pengeluaran (donut chart) dan indikator progres anggaran yang dapat diedit langsung.</sub><br /><br />
      <img width="1092" height="464" alt="image" src="https://github.com/user-attachments/assets/5cbe739b-b976-42f1-a7b8-c0d69e5dad65" />
    </td>
  </tr>
</table>

---

## Fitur Utama

- **Ringkasan Metrik Utama (KPI Cards)**
  - **Total Saldo Aktif**: Kalkulasi otomatis selisih pemasukan terhadap pengeluaran pada periode terpilih.
  - **Pengeluaran Bulan Ini**: Akumulasi pengeluaran bulan berjalan lengkap dengan rasio persentase terhadap pemasukan.
  - **Beban Langganan / Bulan**: Estimasi beban rutin bulanan dengan konversi otomatis paket tahunan (`÷ 12`) dan mingguan (`× 52 ÷ 12`).
  - **Tagihan 7 Hari ke Depan**: Peringatan jumlah dan nominal tagihan langganan yang segera jatuh tempo.
- **Manajemen Transaksi (CRUD, Filter Multi-Kriteria & Sorting)**
  - Tambah, ubah, dan hapus transaksi dengan validasi skema **React Hook Form + Zod** (nominal positif, judul, dan tanggal wajib valid).
  - **Quick Presets** pada modal transaksi untuk pencatatan pengeluaran harian dalam satu klik.
  - Pencarian real-time, filter berdasarkan tipe, kategori, rentang tanggal, periode bulan, serta pengurutan (terbaru, terlama, nominal terbesar/terkecil).
- **Tracker Langganan (Subscription Manager)**
  - Pengelolaan layanan **Aktif** dan **Nonaktif (Dijeda)** untuk siklus **Mingguan**, **Bulanan**, dan **Tahunan**.
  - Indikator status jatuh tempo otomatis: **Aman**, **Segera (H-3 / Hari Ini)**, dan **Lewat Jatuh Tempo**.
  - **Aksi Cepat "Tandai Sudah Dibayar"**: Memperbarui `nextBillingDate` ke siklus berikutnya sekaligus mencatat transaksi pengeluaran baru secara otomatis (`isFromSubscription: true`).
- **Visualisasi Data & Batas Anggaran (Recharts)**
  - **Grafik Tren Arus Kas**: Bar chart interaktif perbandingan pemasukan vs. pengeluaran dalam mode **Bulanan** maupun **Harian**.
  - **Distribusi Kategori Pengeluaran**: Donut chart persentase pengeluaran per kategori.
  - **Progres Anggaran Bulanan**: Progress bar dengan indikator warna dinamis (`< 75%` hijau, `75–90%` amber, `> 90%` merah) dan target batas nominal yang dapat disesuaikan langsung.
- **Manajemen Data & Preferensi Pengguna**
  - **Load Demo Data**: Mengisi dataset sampel realistis untuk eksplorasi fitur secara instan.
  - **Export CSV & Export/Import JSON** beserta fitur **Reset Data** dengan konfirmasi dua langkah.
  - **Mode Terang / Gelap (Light / Dark Mode)** dan **Dwibahasa (Indonesia / English)** yang tersimpan otomatis di `localStorage`.

---

## Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Core Framework** | React 19, TypeScript 5.8, Vite 6 |
| **Styling & Ikon** | Tailwind CSS v4, Lucide React |
| **Visualisasi Data** | Recharts |
| **Form & Validasi** | React Hook Form, Zod (`@hookform/resolvers`) |
| **Persistensi Data** | Browser `localStorage` |
| **Deployment** | Vercel |

---

## Deployment (Vercel)

Proyek ini sudah dideploy menggunakan preset **Vite** di Vercel:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Live URL:** [https://dashboard-analitik-keuangan-kova.vercel.app/](https://dashboard-analitik-keuangan-kova.vercel.app/)
