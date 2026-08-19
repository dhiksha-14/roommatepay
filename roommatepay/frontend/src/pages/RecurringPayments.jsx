import { useEffect, useState } from 'react';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { RefreshCw, Plus, Trash2 } from 'lucide-react';
import { CATEGORIES, getCategoryMeta } from '../lib/categories';
import toast from 'react-hot-toast';

export default function RecurringPayments() {
  const { activeGroupId } = useGroup();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', category: 'other', frequency: 'monthly', nextDueDate: new Date().toISOString().split('T')[0], paidBy: user?.id || '', splitAmong: [] });

  async function load() {
    if (!activeGroupId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [rec, details] = await Promise.all([
        api.get(`/recurring-payments/group/${activeGroupId}`),
        api.get(`/groups/${activeGroupId}`),
      ]);
      setPayments(rec || []);
      setMembers(details?.members || []);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [activeGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(id) {
    setForm((f) => ({ ...f, splitAmong: f.splitAmong.includes(id) ? f.splitAmong.filter((x) => x !== id) : [...f.splitAmong, id] }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/recurring-payments/group/${activeGroupId}`, {
        title: form.title,
        amount: parseFloat(form.amount),
        category: form.category,
        frequency: form.frequency,
        nextDueDate: form.nextDueDate,
        paidBy: form.paidBy,
        splitAmong: form.splitAmong.length ? form.splitAmong : members.map((m) => m.profiles.id),
      });
      toast.success('Recurring payment added');
      setShowForm(false);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this recurring payment?')) return;
    try {
      await api.delete(`/recurring-payments/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) { toast.error(err.message); }
  }

  if (loading) return <LoadingSpinner full size="lg" />;

  return (
    <div className="space-y-6 pb-20 md:pb-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Recurring Payments</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your recurring shared expenses</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Netflix" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount</label>
              <input type="number" min="0" step="0.01" className="input-field" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label className="label">Frequency</label>
              <select className="input-field" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Next Due Date</label>
              <input type="date" className="input-field" value={form.nextDueDate} onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Paid By</label>
            <select className="input-field" value={form.paidBy} onChange={(e) => setForm({ ...form, paidBy: e.target.value })}>
              {members.map((m) => <option key={m.profiles.id} value={m.profiles.id}>{m.profiles.name}</option>)}
            </select>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Saving...' : 'Save'}</button>
        </form>
      )}

      {payments.length === 0 ? (
        <EmptyState icon={RefreshCw} title="No recurring payments" description="Add recurring expenses like rent or subscriptions." />
      ) : (
        <div className="space-y-3">
          {payments.map((r) => {
            const meta = getCategoryMeta(r.category);
            return (
              <div key={r.id} className="card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg p-2" style={{ backgroundColor: `${meta.color}1A` }}>
                    <meta.icon className="w-4 h-4" style={{ color: meta.color }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.title}</p>
                    <p className="text-xs text-gray-400 capitalize">{r.frequency} · Due {new Date(r.nextDueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{formatCurrency(r.amount)}</span>
                  <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
