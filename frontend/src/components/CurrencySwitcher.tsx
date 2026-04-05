'use client';
import { useCurrencyStore } from '@/lib/currencyStore';

export default function CurrencySwitcher() {
  const { currencies, selected, setSelected } = useCurrencyStore();

  return (
    <select
      value={selected.code}
      onChange={(e) => {
        const c = currencies.find(c => c.code === e.target.value);
        if (c) setSelected(c);
      }}
      className="text-sm border border-stone-200 rounded-lg px-3 py-2 text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-forest-400 cursor-pointer"
    >
      {currencies.map(c => (
        <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
      ))}
    </select>
  );
}
