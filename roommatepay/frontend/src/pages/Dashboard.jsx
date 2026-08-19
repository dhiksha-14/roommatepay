import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Bell, Users } from 'lucide-react';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import BalanceCard from '../components/BalanceCard';
import ChartCard from '../components/ChartCard';
import ExpenseCard from '../components/ExpenseCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import AddExpenseModal from '../components/AddExpenseModal';
import { CATEGORIES, getCategoryMeta } from '../lib/categories';
import { useCurrency } from '../context/CurrencyContext';

export default function Dashboard() {
  const { activeGroupId, groups } = useGroup();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const [expenses, setExpenses] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    if (!activeGroupId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [expRes, recRes, detailsRes, summaryRes] = await Promise.all([
        api.get(`/expenses/group/${activeGroupId}`),
        api.get(`/recurring-payments/group/${activeGroupId}`),
        api.get(`/groups/${activeGroupId}`),
        api.get(`/balances/group/${activeGroupId}/me`),
      ]);
      setExpenses(expRes || []);
      setRecurring(recRes || []);
      setMembers(detailsRes?.members || []);
      setSummary(summaryRes);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [activeGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeGroupId && !loading) {
    return (
      <EmptyState
        icon={Users}
        title="No group selected"
        description="Create or join a roommate group to start tracking shared expenses."
        action={<Link to="/group" className="btn-primary">Go to Groups</Link>}
      />
    );
  }

  if (loading) return <LoadingSpinner full size="lg" />;

  const memberMap = {};
  members.forEach((m) => { memberMap[m.profiles.id] = m.profiles.name; });

  const now = new Date();
  const monthExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalMonthly = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = {};
  monthExpenses.forEach((e) => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });

  const categoryChartData = CATEGORIES.map((c) => ({
    name: c.label, value: byCategory[c.value] || 0, color: c.color,
  })).filter((d) => d.value > 0);

  const balanceChartData = [
    { name: 'You Paid', value: summary?.totalPaid || 0, color: '#6366f1' },
    { name: 'Your Share', value: summary?.totalOwed || 0, color: '#f59e0b' },
  ];

  const upcoming = recurring
    .filter((r) => r.active)
    .sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate))
    .slice(0, 4);

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Here's what's happening with your group this month</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary hidden sm:flex items-center gap-2">
          <PlusCircle className="w-4 h-4" /> Add Expense
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <BalanceCard title="Total Monthly Expense" amount={totalMonthly} variant="neutral" />
        <BalanceCard title="Total Rent" amount={byCategory.rent || 0} variant="neutral" />
        <BalanceCard title="You Owe" amount={summary?.iOwe || 0} variant="owe" />
        <BalanceCard title="Owed To You" amount={summary?.owedToMe || 0} variant="owed" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard title="Category-wise Spending" type="pie" data={categoryChartData} />
        <ChartCard title="Balance Overview" type="bar" data={balanceChartData} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Recent Expenses</h2>
            <Link to="/history" className="text-sm text-primary-600 font-medium hover:underline">View all</Link>
          </div>
          {expenses.length === 0 ? (
            <EmptyState title="No expenses yet" description="Add your first shared expense to get started." />
          ) : (
            expenses.slice(0, 5).map((e) => (
              <ExpenseCard key={e.id} expense={e} payerName={memberMap[e.paidBy]} canManage={e.paidBy === user.id} onDeleted={loadData} />
            ))
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary-500" />
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Upcoming Payments</h2>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState title="No upcoming payments" />
          ) : (
            <div className="space-y-3">
              {upcoming.map((r) => {
                const meta = getCategoryMeta(r.category);
                return (
                  <div key={r.id} className="card flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg p-2" style={{ backgroundColor: `${meta.color}1A` }}>
                        <meta.icon className="w-4 h-4" style={{ color: meta.color }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.title}</p>
                        <p className="text-xs text-gray-400">Due {new Date(r.nextDueDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{formatCurrency(r.amount)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <button onClick={() => setModalOpen(true)} className="sm:hidden fixed bottom-20 right-5 z-30 btn-primary rounded-full p-4 shadow-lg">
        <PlusCircle className="w-5 h-5" />
      </button>

      <AddExpenseModal open={modalOpen} onClose={() => setModalOpen(false)} groupId={activeGroupId} members={members} onSaved={loadData} />
    </div>
  );
}
