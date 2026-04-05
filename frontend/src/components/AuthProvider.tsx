'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/authStore';
import { useCurrencyStore } from '@/lib/currencyStore';
import { currencyApi } from '@/lib/api';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const loadFromStorage = useAuthStore(s => s.loadFromStorage);
  const { setCurrencies, setRates } = useCurrencyStore();

  useEffect(() => {
    loadFromStorage();
    // Load currencies once on app start
    currencyApi.getAll().then(r => setCurrencies(r.data.currencies)).catch(() => {});
    currencyApi.getRates().then(r => setRates(r.data.rates)).catch(() => {});
  }, []);

  return <>{children}</>;
}
