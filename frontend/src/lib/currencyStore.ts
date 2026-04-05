import { create } from 'zustand';
import { Currency } from '@/types';

interface CurrencyState {
  currencies: Currency[];
  selected: Currency;
  rates: Record<string, number>;
  setCurrencies: (c: Currency[]) => void;
  setSelected: (c: Currency) => void;
  setRates: (r: Record<string, number>) => void;
  convert: (amountINR: number) => string;
}

const DEFAULT: Currency = { code: 'INR', name: 'Indian Rupee', symbol: '₹', exchange_rate: 1 };

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currencies: [DEFAULT],
  selected: DEFAULT,
  rates: { INR: 1 },

  setCurrencies: (currencies) => set({ currencies }),
  setSelected: (selected) => set({ selected }),
  setRates: (rates) => set({ rates }),

  convert: (amountINR: number) => {
    const { selected, rates } = get();
    const rate = rates[selected.code] ?? selected.exchange_rate;
    const converted = (amountINR * rate).toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return `${selected.symbol}${converted}`;
  },
}));
