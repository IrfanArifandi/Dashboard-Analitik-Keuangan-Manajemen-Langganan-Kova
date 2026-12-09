import { BudgetLimits, Subscription, Transaction } from '../types/finance';
import { addDaysISO, getTodayISO, toISODate } from '../utils/finance';

function monthDayOffset(monthsAgo: number, dayOfMonth: number): string {
  const now = new Date();
  const targetYear = now.getFullYear();
  const targetMonth = now.getMonth() - monthsAgo;
  const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(dayOfMonth, maxDay);
  return toISODate(new Date(targetYear, targetMonth, clampedDay));
}

export function createDemoSeedData(): {
  transactions: Transaction[];
  subscriptions: Subscription[];
  budgetLimits: BudgetLimits;
} {
  const today = getTodayISO();

  const transactions: Transaction[] = [
    // Current month
    {
      id: 'tx_demo_01',
      title: 'Gaji Bulanan & Tunjangan',
      amount: 6500000,
      type: 'income',
      category: 'Gaji',
      date: monthDayOffset(0, 1),
      notes: 'Transfer payroll bulanan',
    },
    {
      id: 'tx_demo_02',
      title: 'Proyek Desain Landing Page',
      amount: 2400000,
      type: 'income',
      category: 'Freelance',
      date: addDaysISO(today, -3),
      notes: 'Termin pelunasan klien UMKM',
    },
    {
      id: 'tx_demo_03',
      title: 'Kos & Listrik Bulanan',
      amount: 1450000,
      type: 'expense',
      category: 'Tagihan',
      date: monthDayOffset(0, 2),
      notes: 'Sudah termasuk token listrik',
    },
    {
      id: 'tx_demo_04',
      title: 'Belanja Bahan Masak Mingguan',
      amount: 345000,
      type: 'expense',
      category: 'Makan',
      date: addDaysISO(today, -5),
    },
    {
      id: 'tx_demo_05',
      title: 'Makan Siang & Kopi Kerja',
      amount: 128000,
      type: 'expense',
      category: 'Makan',
      date: addDaysISO(today, -2),
    },
    {
      id: 'tx_demo_06',
      title: 'Top-up Kartu KRL & JakLingko',
      amount: 175000,
      type: 'expense',
      category: 'Transportasi',
      date: addDaysISO(today, -4),
    },
    {
      id: 'tx_demo_07',
      title: 'Ojek Online ke Kampus / Kantor',
      amount: 260000,
      type: 'expense',
      category: 'Transportasi',
      date: addDaysISO(today, -1),
    },
    {
      id: 'tx_demo_08',
      title: 'Spotify Family (Otomatis)',
      amount: 86000,
      type: 'expense',
      category: 'Langganan',
      date: addDaysISO(today, -6),
      isFromSubscription: true,
    },
    {
      id: 'tx_demo_09',
      title: 'Buku Referensi UI & Kursus Online',
      amount: 320000,
      type: 'expense',
      category: 'Pendidikan',
      date: addDaysISO(today, -4),
    },
    {
      id: 'tx_demo_10',
      title: 'Nonton Bioskop & Camilan Akhir Pekan',
      amount: 195000,
      type: 'expense',
      category: 'Hiburan',
      date: addDaysISO(today, -2),
    },
    {
      id: 'tx_demo_11',
      title: 'Peralatan Kerja & Mousepad',
      amount: 280000,
      type: 'expense',
      category: 'Belanja',
      date: today,
    },

    // Last month (1 month ago)
    {
      id: 'tx_demo_12',
      title: 'Gaji Bulanan',
      amount: 6500000,
      type: 'income',
      category: 'Gaji',
      date: monthDayOffset(1, 1),
    },
    {
      id: 'tx_demo_13',
      title: 'Audit UX Aplikasi Mobile',
      amount: 1750000,
      type: 'income',
      category: 'Freelance',
      date: monthDayOffset(1, 18),
    },
    {
      id: 'tx_demo_14',
      title: 'Kos & Listrik',
      amount: 1420000,
      type: 'expense',
      category: 'Tagihan',
      date: monthDayOffset(1, 3),
    },
    {
      id: 'tx_demo_15',
      title: 'Konsumsi Harian Bulan Lalu',
      amount: 1180000,
      type: 'expense',
      category: 'Makan',
      date: monthDayOffset(1, 15),
    },
    {
      id: 'tx_demo_16',
      title: 'Transportasi & Bensin',
      amount: 420000,
      type: 'expense',
      category: 'Transportasi',
      date: monthDayOffset(1, 19),
    },
    {
      id: 'tx_demo_17',
      title: 'Paket Langganan Digital',
      amount: 410000,
      type: 'expense',
      category: 'Langganan',
      date: monthDayOffset(1, 10),
      isFromSubscription: true,
    },

    // 2 months ago
    {
      id: 'tx_demo_18',
      title: 'Gaji Bulanan',
      amount: 6200000,
      type: 'income',
      category: 'Gaji',
      date: monthDayOffset(2, 1),
    },
    {
      id: 'tx_demo_19',
      title: 'Kos & Internet',
      amount: 1400000,
      type: 'expense',
      category: 'Tagihan',
      date: monthDayOffset(2, 2),
    },
    {
      id: 'tx_demo_20',
      title: 'Makan & Belanja Harian',
      amount: 1350000,
      type: 'expense',
      category: 'Makan',
      date: monthDayOffset(2, 16),
    },

    // 3 months ago
    {
      id: 'tx_demo_21',
      title: 'Gaji & Bonus Proyek',
      amount: 7100000,
      type: 'income',
      category: 'Gaji',
      date: monthDayOffset(3, 1),
    },
    {
      id: 'tx_demo_22',
      title: 'Pengeluaran Rutin & Kos',
      amount: 2950000,
      type: 'expense',
      category: 'Tagihan',
      date: monthDayOffset(3, 12),
    },
  ];

  const subscriptions: Subscription[] = [
    {
      id: 'sub_demo_01',
      name: 'Spotify Family',
      amount: 86000,
      billingCycle: 'monthly',
      nextBillingDate: addDaysISO(today, -1), // Lewat jatuh tempo (overdue)
      category: 'Langganan',
      status: 'active',
    },
    {
      id: 'sub_demo_02',
      name: 'Netflix Standard',
      amount: 120000,
      billingCycle: 'monthly',
      nextBillingDate: addDaysISO(today, 2), // H-2 (due soon)
      category: 'Hiburan',
      status: 'active',
    },
    {
      id: 'sub_demo_03',
      name: 'iCloud+ 200GB',
      amount: 49000,
      billingCycle: 'monthly',
      nextBillingDate: addDaysISO(today, 5), // Upcoming <= 7 days
      category: 'Langganan',
      status: 'active',
    },
    {
      id: 'sub_demo_04',
      name: 'Cloud Hosting & VPS',
      amount: 145000,
      billingCycle: 'monthly',
      nextBillingDate: addDaysISO(today, 14),
      category: 'Pendidikan',
      status: 'active',
    },
    {
      id: 'sub_demo_05',
      name: 'Domain .id & SSL Tahunan',
      amount: 360000,
      billingCycle: 'yearly', // 30.000 / bln
      nextBillingDate: addDaysISO(today, 45),
      category: 'Langganan',
      status: 'active',
    },
    {
      id: 'sub_demo_06',
      name: 'Katering Sehat Mingguan',
      amount: 125000,
      billingCycle: 'weekly',
      nextBillingDate: addDaysISO(today, 3), // H-3 (due soon)
      category: 'Makan',
      status: 'active',
    },
    {
      id: 'sub_demo_07',
      name: 'Gym Fitness Pass',
      amount: 275000,
      billingCycle: 'monthly',
      nextBillingDate: addDaysISO(today, 20),
      category: 'Hiburan',
      status: 'paused',
    },
  ];

  const budgetLimits: BudgetLimits = {
    Makan: 1200000,
    Transportasi: 500000, // 435k / 500k -> ~87% (amber warning!)
    Tagihan: 1600000, // 1.45M / 1.6M -> ~91% (red over-threshold!)
    Langganan: 500000,
    Hiburan: 400000,
    Pendidikan: 750000,
    Belanja: 600000,
    Lainnya: 300000,
  };

  return { transactions, subscriptions, budgetLimits };
}
