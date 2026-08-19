import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, PlusCircle, RefreshCw, Scale, History, Wallet } from 'lucide-react';

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/group', icon: Users, label: 'Groups' },
  { to: '/add-expense', icon: PlusCircle, label: 'Add Expense' },
  { to: '/recurring', icon: RefreshCw, label: 'Recurring' },
  { to: '/balances', icon: Scale, label: 'Balances' },
  { to: '/history', icon: History, label: 'History' },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-60 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 min-h-screen p-4 gap-1">
      <div className="flex items-center gap-2 px-3 py-4 mb-2">
        <div className="bg-primary-600 rounded-lg p-1.5">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg text-gray-800 dark:text-gray-100">RoomMatePay</span>
      </div>
      {links.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 dark:bg-primary-950 text-primary-600' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`
          }
        >
          <Icon className="w-4 h-4" />
          {label}
        </NavLink>
      ))}
    </aside>
  );
}
