export type ThemeMode = 'dark' | 'light';

export type MainTab =
  | 'home'
  | 'discount'
  | 'gst'
  | 'emi'
  | 'sip'
  | 'profit_loss'
  | 'age'
  | 'light_bill'
  | 'bill_split'
  | 'history'
  | 'about';

export type ModuleCategory =
  | 'All'
  | 'Shopping & Tax'
  | 'Finance & Loan'
  | 'Daily & Health';

export type HistoryCategory =
  | 'Discount'
  | 'GST'
  | 'EMI'
  | 'SIP'
  | 'Profit/Loss'
  | 'Age'
  | 'Light Bill'
  | 'Bill Split';

export interface BillSplitPersonData {
  id: string;
  name: string;
  paidStr: string;
}

export type SavedModulePayload =
  | {
    tab: 'discount';
    priceStr: string;
    discountStr: string;
    taxStr: string;
  }
  | {
    tab: 'gst';
    amountStr: string;
    gstRateStr: string;
    isInclusive: boolean;
  }
  | {
    tab: 'emi';
    amountStr: string;
    rateStr: string;
    monthsStr: string;
  }
  | {
    tab: 'sip';
    monthlyStr: string;
    rateStr: string;
    yearsStr: string;
  }
  | {
    tab: 'profit_loss';
    costStr: string;
    sellStr: string;
  }
  | {
    tab: 'age';
    dobStr: string;
    asOfStr: string;
  }
  | {
    tab: 'light_bill';
    oldStr: string;
    newStr: string;
    rateStr: string;
    fixedStr: string;
    taxStr: string;
  }
  | {
    tab: 'bill_split';
    mode: 'who_pays' | 'equal_tip';
    totalBillStr: string;
    people: BillSplitPersonData[];
    eqBillStr: string;
    tipInputStr: string;
    tipMode: 'total_amount' | 'per_person_amount';
    eqPeopleStr: string;
  };

export interface HistoryEntry {
  id: string;
  type: HistoryCategory;
  title: string;
  subtitle: string;
  finalValue: string;
  createdAt: number;
  editData?: SavedModulePayload;
}

export interface ModuleScreenProps {
  theme: import('../theme/theme').ThemePalette;
  onSaveHistory: (entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => void;
  onUpdateHistory: (
    id: string,
    entry: Omit<HistoryEntry, 'id' | 'createdAt'>
  ) => void;
  editingEntry: HistoryEntry | null;
  onClearEditing: () => void;
}
