export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function parseNumericInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatRupee(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    return `₹${safe.toFixed(decimals)}`;
  }
}

export function formatNumber(val: number, decimals = 2): string {
  const safe = Number.isFinite(val) ? val : 0;
  return Number(safe.toFixed(decimals)).toLocaleString('en-IN');
}

export function calculateSimpleDiscount(
  originalPrice: number,
  discountPercent: number,
  taxPercent: number
) {
  const price = Math.max(0, originalPrice || 0);
  const discPct = clamp(discountPercent || 0, 0, 100);
  const taxPct = clamp(taxPercent || 0, 0, 100);

  const discountAmount = price * (discPct / 100);
  const priceAfterDiscount = price - discountAmount;
  const taxAmount = priceAfterDiscount * (taxPct / 100);
  const finalPrice = priceAfterDiscount + taxAmount;

  return {
    originalPrice: price,
    discountAmount,
    taxAmount,
    finalPrice,
    youSave: discountAmount,
  };
}

export function calculateGst(amount: number, gstPercent: number, isInclusive: boolean) {
  const amt = Math.max(0, amount || 0);
  const rate = clamp(gstPercent || 0, 0, 100);

  if (isInclusive) {
    const netAmount = amt / (1 + rate / 100);
    const totalTax = amt - netAmount;
    return {
      netAmount,
      totalTax,
      cgst: totalTax / 2,
      sgst: totalTax / 2,
      grossTotal: amt,
    };
  }

  const totalTax = amt * (rate / 100);
  return {
    netAmount: amt,
    totalTax,
    cgst: totalTax / 2,
    sgst: totalTax / 2,
    grossTotal: amt + totalTax,
  };
}

export function calculateEmi(
  principalAmount: number,
  annualInterestRate: number,
  tenureMonths: number
) {
  const principal = Math.max(0, principalAmount || 0);
  const annualRate = clamp(annualInterestRate || 0, 0, 100);
  const months = Math.max(0, Math.floor(tenureMonths || 0));

  if (principal <= 0 || months <= 0) {
    return {
      principal,
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: principal,
    };
  }

  let monthlyEmi = 0;
  if (annualRate === 0) {
    monthlyEmi = principal / months;
  } else {
    const r = annualRate / 12 / 100;
    const factor = Math.pow(1 + r, months);
    monthlyEmi = (principal * r * factor) / (factor - 1);
  }

  const totalPayable = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayable - principal);

  return {
    principal,
    monthlyEmi,
    totalInterest,
    totalPayable,
  };
}

export function calculateSip(
  monthlySip: number,
  expectedAnnualReturn: number,
  years: number
) {
  const p = Math.max(0, monthlySip || 0);
  const rate = clamp(expectedAnnualReturn || 0, 0, 100);
  const yrs = clamp(years || 0, 0, 60);
  const months = Math.round(yrs * 12);

  if (p <= 0 || months <= 0) {
    return { invested: 0, returns: 0, maturity: 0 };
  }

  const invested = p * months;
  if (rate === 0) {
    return { invested, returns: 0, maturity: invested };
  }

  const r = rate / 12 / 100;
  const maturity = p * (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
  const returns = Math.max(0, maturity - invested);
  return { invested, returns, maturity };
}

export function calculateProfitLoss(costPrice: number, sellingPrice: number) {
  const cost = Math.max(0, costPrice || 0);
  const sell = Math.max(0, sellingPrice || 0);
  const diff = sell - cost;
  const isProfit = diff >= 0;
  const amount = Math.abs(diff);
  const percent = cost > 0 ? (amount / cost) * 100 : 0;

  return {
    cost,
    sell,
    diff,
    amount,
    percent,
    isProfit,
    hasValues: cost > 0 || sell > 0,
  };
}

export function parseDateDMY(raw: string): Date | null {
  const match = raw.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2200) {
    return null;
  }
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function formatDateInputMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

const MAX_DAYS_BY_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Validates a DD/MM/YYYY date input string, catching impossible days/months/years
 * immediately while typing and incomplete inputs when showIncompleteError is true.
 */
export function validateDateDMYInput(
  raw: string,
  showIncompleteError = false
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const parts = trimmed.split('/');
  if (parts.length > 3) return 'Invalid Date';

  const [dayStr = '', monthStr, yearStr] = parts;

  if (!/^\d*$/.test(dayStr)) return 'Invalid Date';
  if (dayStr.length === 1) {
    if (parseInt(dayStr, 10) > 3) {
      return 'Invalid Date (days must be 01–31)';
    }
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  const day = parseInt(dayStr, 10);
  if (day < 1 || day > 31) {
    return 'Invalid Date (days must be 01–31)';
  }

  if (monthStr === undefined) {
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  if (!/^\d*$/.test(monthStr)) return 'Invalid Date';
  if (monthStr.length === 0) {
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  if (monthStr.length === 1) {
    if (parseInt(monthStr, 10) > 1) {
      return 'Invalid Date (month must be 01–12)';
    }
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  const month = parseInt(monthStr, 10);
  if (month < 1 || month > 12) {
    return 'Invalid Date (month must be 01–12)';
  }
  const maxDaysForMonth = MAX_DAYS_BY_MONTH[month - 1];
  if (day > maxDaysForMonth) {
    return `Invalid Date (only ${maxDaysForMonth} days in month ${monthStr})`;
  }

  if (yearStr === undefined) {
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  if (!/^\d*$/.test(yearStr)) return 'Invalid Date';
  if (yearStr.length === 0) {
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }
  if (yearStr.length < 4) {
    const minPossible = parseInt(yearStr.padEnd(4, '0'), 10);
    const maxPossible = parseInt(yearStr.padEnd(4, '9'), 10);
    if (maxPossible < 1900 || minPossible > 2200) {
      return 'Invalid Date (year must be 1900–2200)';
    }
    return showIncompleteError ? 'Invalid Date (use DD/MM/YYYY)' : null;
  }

  const year = parseInt(yearStr, 10);
  if (year < 1900 || year > 2200) {
    return 'Invalid Date (year must be 1900–2200)';
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day > daysInMonth) {
    return `Invalid Date (only ${daysInMonth} days in ${monthStr}/${yearStr})`;
  }

  return parseDateDMY(trimmed) ? null : 'Invalid Date';
}

export function calculateAgeDetails(dob: Date, asOf: Date) {
  const start = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
  const end = new Date(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());
  if (start > end) {
    return null;
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    const prevMonthEnd = new Date(end.getFullYear(), end.getMonth(), 0);
    days += prevMonthEnd.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const totalDays = Math.round((end.getTime() - start.getTime()) / msPerDay);

  let nextBday = new Date(end.getFullYear(), start.getMonth(), start.getDate());
  if (nextBday < end) {
    nextBday = new Date(end.getFullYear() + 1, start.getMonth(), start.getDate());
  }
  const nextBirthdayDays = Math.round((nextBday.getTime() - end.getTime()) / msPerDay);

  return { years, months, days, totalDays, nextBirthdayDays };
}

export function calculateLightBill(
  oldReading: number,
  newReading: number,
  ratePerUnit: number,
  fixedCharge: number,
  taxPercent: number
) {
  const oldR = Math.max(0, oldReading || 0);
  const newR = Math.max(0, newReading || 0);
  const unitsUsed = Math.max(0, newR - oldR);
  const rate = Math.max(0, ratePerUnit || 0);
  const fixed = Math.max(0, fixedCharge || 0);
  const taxPct = clamp(taxPercent || 0, 0, 100);

  const energyCharge = unitsUsed * rate;
  const taxAmount = energyCharge * (taxPct / 100);
  const totalBill = energyCharge + fixed + taxAmount;

  return {
    unitsUsed,
    energyCharge,
    fixedCharge: fixed,
    taxAmount,
    totalBill,
  };
}

export type EqualTipMode = 'total_amount' | 'per_person_amount';

export function calculateEqualBillTip(
  billAmount: number,
  tipInput: number,
  peopleCount: number,
  tipMode: EqualTipMode = 'total_amount'
) {
  const bill = Math.max(0, billAmount || 0);
  const people = Math.max(1, Math.floor(peopleCount || 1));

  let totalTip = 0;
  if (tipMode === 'per_person_amount') {
    const perPersonTip = Math.max(0, tipInput || 0);
    totalTip = perPersonTip * people;
  } else {
    totalTip = Math.max(0, tipInput || 0);
  }

  const tipPerPerson = totalTip / people;
  const total = bill + totalTip;
  const perPerson = total / people;
  return { bill, totalTip, tipPerPerson, total, perPerson, people };
}

export interface SplitParticipant {
  id: string;
  name: string;
  paid: number;
}

export interface SplitTransfer {
  from: string;
  to: string;
  amount: number;
}

export function calculateWhoPaysWhom(
  totalBillInput: number,
  participants: SplitParticipant[]
) {
  const count = participants.length;
  const totalPaid = participants.reduce((acc, p) => acc + Math.max(0, p.paid || 0), 0);
  const bill = totalBillInput > 0 ? totalBillInput : totalPaid;

  if (count === 0 || bill <= 0) {
    return {
      bill: 0,
      totalPaid,
      eachShare: 0,
      transfers: [] as SplitTransfer[],
      receivers: [] as { name: string; amount: number }[],
    };
  }

  const eachShare = bill / count;
  const debtors: { name: string; amount: number }[] = [];
  const creditors: { name: string; amount: number }[] = [];

  participants.forEach((p, idx) => {
    const label = p.name.trim() || `Person ${idx + 1}`;
    const bal = Math.max(0, p.paid || 0) - eachShare;
    if (bal < -0.01) {
      debtors.push({ name: label, amount: Math.abs(bal) });
    } else if (bal > 0.01) {
      creditors.push({ name: label, amount: bal });
    }
  });

  const receivers = creditors.map((c) => ({ name: c.name, amount: c.amount }));
  const transfers: SplitTransfer[] = [];

  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.01) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: pay,
      });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.01) i += 1;
    if (creditors[j].amount < 0.01) j += 1;
  }

  return {
    bill,
    totalPaid,
    eachShare,
    transfers,
    receivers,
  };
}
