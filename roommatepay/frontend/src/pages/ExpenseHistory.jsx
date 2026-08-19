import { useEffect, useState } from 'react';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import ExpenseCard from '../components/ExpenseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { History } from 'lucide-react';
import { CATEGORIES } from '../lib/categories';

export default function ExpenseHistory() {
  const { activeGroupId } = useGroup();
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  async function load() {
    if (!activeGroupId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [exp, details] = await Promise.all([
        api.get(`/expenses/group/${activeGroupId}`),
        api.get(`/groups/${activeGroupId}`),
      ]);
      setExpenses(exp || []);
      setMembers(details?.members || []);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [activeGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  const memberMap = {};
  members.forEach((m) => { memberMap[m.profiles.id] = m.profiles.name; });

  const filtered = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);

  if (loading) return <LoadingSpinner full size="lg" />;

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Expense History</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">All expenses in your group</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filter === 'all' ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.value} onClick={() => setFilter(c.value)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filter === c.value ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>{c.label}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={History} title="No expenses found" description="No expenses match the selected filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((e) => (
            <ExpenseCard key={e.id} expense={e} payerName={memberMap[e.paidBy]} canManage={e.paidBy === user?.id} onDeleted={load} />
          ))}
        </div>
      )}
    </div>
  );
}
