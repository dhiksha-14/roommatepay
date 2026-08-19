import { createContext, useContext, useState } from 'react';

export const COUNTRIES = [
  { code: 'IN', name: 'India', symbol: '₹', currency: 'INR' },
  { code: 'US', name: 'United States', symbol: '$', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', symbol: '£', currency: 'GBP' },
  { code: 'EU', name: 'Europe', symbol: '€', currency: 'EUR' },
  { code: 'AU', name: 'Australia', symbol: 'A$', currency: 'AUD' },
  { code: 'CA', name: 'Canada', symbol: 'C$', currency: 'CAD' },
  { code: 'SG', name: 'Singapore', symbol: 'S$', currency: 'SGD' },
  { code: 'AE', name: 'UAE', symbol: 'AED', currency: 'AED' },
];

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const saved = localStorage.getItem('rmp_country');
  const initial = COUNTRIES.find((c) => c.code === saved) || COUNTRIES[0];
  const [country, setCountry] = useState(initial);

  function selectCountry(code) {
    const found = COUNTRIES.find((c) => c.code === code);
    if (found) { setCountry(found); localStorage.setItem('rmp_country', code); }
  }

  function formatCurrency(amount) {
    return `${country.symbol}${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return <CurrencyContext.Provider value={{ country, selectCountry, formatCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
