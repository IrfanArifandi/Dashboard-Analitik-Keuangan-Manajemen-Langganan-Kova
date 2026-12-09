# Kova — Dashboard Analitik Keuangan & Manajemen Langganan

Aplikasi web interaktif berbasis dasbor untuk mencatat arus kas harian (pemasukan & pengeluaran), melacak jadwal perpanjangan langganan rutin (mingguan, bulanan, tahunan), memantau progres batas anggaran per kategori, serta mengekspor/mengimpor data keuangan secara mandiri di browser.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0F3D3E?style=for-the-badge&logo=vercel&logoColor=white)](https://dashboard-analitik-keuangan-kova.vercel.app/)
![React](https://img.shields.io/badge/React-19-14B8A6?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

## Live Preview

Akses aplikasi langsung di: **[https://dashboard-analitik-keuangan-kova.vercel.app/](https://dashboard-analitik-keuangan-kova.vercel.app/)**

![Preview Dashboard Kova](<img width="1366" height="639" alt="image" src="https://github.com/user-attachments/assets/198ded5d-7df6-4c1c-889d-57160db9bbc6" />
)

## Fitur Utama

- **Ringkasan Metrik Utama (KPI Cards)**
  - **Total Saldo Aktif**: Selisih otomatis pemasukan dikurangi pengeluaran pada periode terpilih.
  - **Pengeluaran Bulan Ini**: Akumulasi pengeluaran bulan berjalan beserta rasio terhadap pemasukan.
  - **Beban Langganan / Bulan**: Total beban langganan aktif per bulan dengan konversi otomatis paket tahunan (`÷ 12`) dan mingguan (`× 52 ÷ 12`).
  - **Tagihan 7 Hari ke Depan**: Indikator jumlah dan total tagihan yang segera jatuh tempo.
- **Manajemen Transaksi (CRUD, Pencarian & Filter Multi-Kriteria, Sorting)**
  - Tambah, ubah, dan hapus transaksi dengan validasi form **React Hook Form + Zod** (nominal wajib positif, judul & tanggal wajib valid).
  - **Quick Presets** di modal tambah transaksi untuk pencatatan cepat 1-klik.
  - Pencarian real-time, filter tipe, kategori, rentang tanggal, periode bulan, dan pengurutan (terbaru, terlama, nominal terbesar/terkecil).
- **Tracker Langganan (Subscription Manager)**
  - Mengelola layanan **Aktif** dan **Nonaktif (Dijeda)** untuk siklus **Mingguan**, **Bulanan**, dan **Tahunan**.
  - Indikator visual status jatuh tempo: **Aman**, **Segera (H-3 / Hari Ini)**, dan **Lewat Jatuh Tempo**.
  - **Aksi Cepat "Tandai Sudah Dibayar"**: Memperbarui `nextBillingDate` ke siklus berikutnya sekaligus mencatat transaksi pengeluaran otomatis (`isFromSubscription: true`).
- **Visualisasi Data & Batas Anggaran (Recharts)**
  - **Grafik Tren Arus Kas**: Bar chart interaktif perbandingan pemasukan vs. pengeluaran (mode Bulanan dan Harian).
  - **Distribusi Kategori Pengeluaran**: Donut chart persentase pengeluaran per kategori.
  - **Progres Anggaran Bulanan**: Progress bar dengan indikator warna (`< 75%` hijau, `75–90%` amber, `> 90%` merah) dan batas nominal yang dapat diedit langsung oleh pengguna.
- **Manajemen Data & Utilitas**
  - **Load Demo Data**: Mengisi dataset sampel realistis dalam satu klik.
  - **Export CSV & Export/Import JSON** serta fitur **Reset Data** dengan konfirmasi dua langkah.
  - **Mode Terang / Gelap (Light / Dark Mode)** dan **Dwibahasa (Indonesia / English)** yang tersimpan otomatis di `localStorage`.

## Tech Stack

- **Front-End**: React 19, TypeScript, Vite
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Visualisasi Grafik**: Recharts
- **Form & Validasi**: React Hook Form + Zod (`@hookform/resolvers`)
- **Penyimpanan Lokal**: Browser `localStorage`

## Struktur Proyek

```text
├── docs/
│   └── preview.png                   # Screenshot preview dashboard untuk README
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── App.tsx                       # Shell aplikasi, navigasi tab, state period, & toast
    ├── index.css                     # Token tema Light/Dark, tipografi Manrope, & utilitas global
    ├── main.tsx
    ├── components/
    │   ├── CashFlowChart.tsx         # Grafik tren arus kas (Bulanan / Harian)
    │   ├── CategoryCharts.tsx        # Donut distribusi kategori & batas anggaran editable
    │   ├── DataUtilitiesModal.tsx    # Export CSV/JSON, Import JSON, Load Demo, & Reset
    │   ├── KpiCards.tsx              # 4 kartu metrik utama (KPI)
    │   ├── QuickStartBanner.tsx      # Empty state onboarding & banner mode demo
    │   ├── Sidebar.tsx               # Navigasi rail desktop & tab bar mobile responsif
    │   ├── SubscriptionModal.tsx     # Form tambah/ubah langganan (React Hook Form + Zod)
    │   ├── SubscriptionsSection.tsx  # Daftar langganan & aksi "Tandai Sudah Dibayar"
    │   ├── TransactionModal.tsx      # Form transaksi + quick presets
    │   └── TransactionsSection.tsx   # Tabel/kartu transaksi, pencarian, filter & sortir
    ├── data/
    │   ├── categories.ts             # Definisi kategori, warna, label ID/EN, & batas default
    │   └── demoData.ts               # Generator data demo realistis
    ├── hooks/
    │   └── useFinanceStore.ts        # Manajemen state terpusat & persistensi LocalStorage
    ├── i18n/
    │   └── translations.ts           # Kamus dwibahasa Indonesia (id) & English (en)
    ├── types/
    │   └── finance.ts                # Interface TypeScript (Transaction, Subscription, dll.)
    └── utils/
        ├── finance.ts                # Format IDR, kalkulasi siklus tanggal, & ekspor CSV
        └── schemas.ts                # Skema validasi Zod untuk form & import JSON
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
npm run preview
```

## Deployment (Vercel)

Proyek ini sudah dideploy menggunakan preset **Vite** di Vercel:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Live URL:** [https://dashboard-analitik-keuangan-kova.vercel.app/](https://dashboard-analitik-keuangan-kova.vercel.app/)
