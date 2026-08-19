import { useEffect, useState } from 'react';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Scale, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Balances() {
  const { activeGroupId } = useGroup();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const [balances, setBalances] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settling, setSettling] = useState(null);

  async function load() {
    if (!activeGroupId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [bal, sum] = await Promise.all([
        api.get(`/balances/group/${activeGroupId}`),
        api.get(`/balances/group/${activeGroupId}/me`),
      ]);
      setBalances(bal?.simplifiedDebts || []);
      setSummary(sum);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [activeGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSettle(toUserId) {
    setSettling(toUserId);
    try {
      await api.post('/settlements', { groupId: activeGroupId, toUserId });
      toast.success('Settlement recorded');
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSettling(null); }
  }

  if (loading) return <LoadingSpinner full size="lg" />;

  return (
    <div className="space-y-6 pb-20 md:pb-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Balances</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Who owes who in your group</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card space-y-1">
            <p className="text-xs text-gray-400">You Owe</p>
            <p className="text-xl font-bold text-red-500">{formatCurrency(summary.iOwe || 0)}</p>
          </div>
          <div className="card space-y-1">
            <p className="text-xs text-gray-400">Owed To You</p>
            <p className="text-xl font-bold text-green-500">{formatCurrency(summary.owedToMe || 0)}</p>
          </div>
        </div>
      )}

      {balances.length === 0 ? (
        <EmptyState icon={Scale} title="All settled up!" description="No outstanding balances in this group." />
      ) : (
        <div className="space-y-3">
          {balances.map((b, i) => (
            <div key={i} className="card flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                  <span className="text-red-500">{b.fromName}</span> owes <span className="text-green-500">{b.toName}</span>
                </p>
                <p className="text-lg font-bold text-gray-700 dark:text-gray-200">{formatCurrency(b.amount)}</p>
              </div>
              {b.from === user?.id && (
                <button onClick={() => handleSettle(b.to)} disabled={settling === b.to} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> {settling === b.to ? 'Settling...' : 'Settle'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
