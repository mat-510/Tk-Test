
import { Voucher, VoucherType } from './types';

export const generateID = () => crypto.randomUUID().split('-')[0];

export const generateReferralCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'TK-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const safeFloat = (val: any): number => {
  const num = parseFloat(val);
  return isNaN(num) ? 0 : num;
};

export const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);

export const getFinancialYearDates = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const startYear = month >= 3 ? year : year - 1;
  return {
    start: `${startYear}-04-01`,
    end: today.toISOString().split('T')[0]
  };
};

export const getPreviousFinancialYearDates = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const currentFYStartYear = month >= 3 ? year : year - 1;
  const pyStartYear = currentFYStartYear - 1;
  return {
    start: `${pyStartYear}-04-01`,
    end: `${currentFYStartYear}-03-31`
  };
};

export const getFinancialYearLabel = (dateStr: string) => {
  const date = new Date(dateStr);
  const month = date.getMonth();
  const year = date.getFullYear();
  if (month >= 3) return `${year}-${(year + 1).toString().slice(-2)}`;
  else return `${year - 1}-${year.toString().slice(-2)}`;
};

export const generateRefNo = (type: VoucherType, dateStr: string, vouchers: Voucher[]) => {
  const fy = getFinancialYearLabel(dateStr);
  let prefix = '';
  if (type === VoucherType.TRADE) prefix = `TRD/${fy}/`;
  else if (type === VoucherType.FUND) prefix = `FND/${fy}/`;
  else if (type === VoucherType.EXPENSE) prefix = `EXP/${fy}/`;

  // Find the first available gap instead of Max + 1
  let nextNum = 1;
  while (true) {
    const candidate = `${prefix}${String(nextNum).padStart(3, '0')}`;
    if (!vouchers.some(v => v.refNo === candidate)) {
      return candidate;
    }
    nextNum++;
  }
};

export const getMonthName = (dateStr: string) =>
  new Date(dateStr).toLocaleString('default', { month: 'long', year: 'numeric' });

export const getAvailableFinancialYears = (vouchers: Voucher[]) => {
  const years = new Set<string>();
  vouchers.forEach(v => {
    years.add(getFinancialYearLabel(v.date));
  });
  years.add(getFinancialYearLabel(new Date().toISOString()));
  return Array.from(years).sort().reverse();
};

export const getLocalISODate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - (offset * 60 * 1000));
  return localDate.toISOString().split('T')[0];
};

export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};
