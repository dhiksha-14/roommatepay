import { useState } from 'react';
import { Trash2, Edit2 } from 'lucide-react';
import { getCategoryMeta } from '../lib/categories';
import { useCurrency } from '../context/CurrencyContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ExpenseCard({ expense, payerName, canManage, onDeleted }) {
  const { formatCurrency } = useCurrency();
  const meta = getCategoryMeta(expense.category);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm('Delete this expense?')) return;
    setDeleting(true);
    try {
      await api.delete(`/expenses/${expense.id}`);
      toast.success('Expense deleted');
      onDeleted?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="card flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="rounded-lg p-2 shrink-0" style={{ backgroundColor: `${meta.color}1A` }}>
          <meta.icon className="w-4 h-4" style={{ color: meta.color }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{expense.title}</p>
          <p className="text-xs text-gray-400">{payerName} · {new Date(expense.date).toLocaleDateString()}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{formatCurrency(expense.amount)}</span>
        {canManage && (
          <button onClick={handleDelete} disabled={deleting} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-400 transition-all">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
