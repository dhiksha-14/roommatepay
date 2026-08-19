import { useCurrency } from '../context/CurrencyContext';

export default function BalanceCard({ title, amount, variant }) {
  const { formatCurrency } = useCurrency();
  const color = variant === 'owe' ? 'text-red-500' : variant === 'owed' ? 'text-green-500' : 'text-gray-800 dark:text-gray-100';
  return (
    <div className="card space-y-1">
      <p className="text-xs text-gray-400 font-medium">{title}</p>
      <p className={`text-xl font-bold ${color}`}>{formatCurrency(amount)}</p>
    </div>
  );
}
