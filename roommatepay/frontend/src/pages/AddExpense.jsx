import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { CATEGORIES } from '../lib/categories';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AddExpense() {
  const { activeGroupId } = useGroup();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], notes: '', paidBy: user?.id || '', splitType: 'equal', splitAmong: [] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!activeGroupId) return;
    api.get(`/groups/${activeGroupId}`).then((res) => setMembers(res?.members || []));
  }, [activeGroupId]);

  function toggle(id) {
    setForm((f) => ({ ...f, splitAmong: f.splitAmong.includes(id) ? f.splitAmong.filter((x) => x !== id) : [...f.splitAmong, id] }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.amount) { toast.error('Title and amount are required'); return; }
    setSaving(true);
    try {
      await api.post(`/expenses/group/${activeGroupId}`, {
        title: form.title,
        amount: parseFloat(form.amount),
        category: form.category,
        date: form.date,
        notes: form.notes,
        paidBy: form.paidBy,
        splitType: form.splitType,
        splitAmong: form.splitAmong.length ? form.splitAmong : members.map((m) => m.profiles.id),
      });
      toast.success('Expense added');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6 pb-20 md:pb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Add Expense</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Record a new shared expense</p>
      </div>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="label">Title</label>
          <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Monthly Rent" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Amount</label>
            <input type="number" min="0" step="0.01" className="input-field" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" className="input-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Paid By</label>
          <select className="input-field" value={form.paidBy} onChange={(e) => setForm({ ...form, paidBy: e.target.value })}>
            {members.map((m) => <option key={m.profiles.id} value={m.profiles.id}>{m.profiles.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Split Among</label>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button type="button" key={m.profiles.id} onClick={() => toggle(m.profiles.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${form.splitAmong.includes(m.profiles.id) ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>
                {m.profiles.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Notes (optional)</label>
          <input className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any additional notes" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Adding...' : 'Add Expense'}</button>
      </form>
    </div>
  );
}
