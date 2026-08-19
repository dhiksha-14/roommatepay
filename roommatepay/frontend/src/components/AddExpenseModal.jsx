import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { CATEGORIES } from '../lib/categories';
import { useAuth } from '../context/AuthContext';

export default function AddExpenseModal({ open, onClose, groupId, members, onSaved }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], notes: '', paidBy: user?.id || '', splitType: 'equal', splitAmong: [] });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  function toggle(id) {
    setForm((f) => ({
      ...f,
      splitAmong: f.splitAmong.includes(id) ? f.splitAmong.filter((x) => x !== id) : [...f.splitAmong, id],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.amount) { toast.error('Title and amount are required'); return; }
    setSaving(true);
    try {
      await api.post(`/expenses/group/${groupId}`, {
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
      onSaved?.();
      onClose();
      setForm({ title: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], notes: '', paidBy: user?.id || '', splitType: 'equal', splitAmong: [] });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-800 dark:text-gray-100">Add Expense</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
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
            <p className="text-xs text-gray-400 mt-1">Leave empty to split among all members</p>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <input className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any additional notes" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Adding...' : 'Add Expense'}</button>
        </form>
      </div>
    </div>
  );
}
