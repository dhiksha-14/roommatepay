import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, PlusCircle, Scale, History } from 'lucide-react';

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/group', icon: Users, label: 'Groups' },
  { to: '/add-expense', icon: PlusCircle, label: 'Add' },
  { to: '/balances', icon: Scale, label: 'Balances' },
  { to: '/history', icon: History, label: 'History' },
];

export default function MobileBottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex">
      {links.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-all ${isActive ? 'text-primary-600' : 'text-gray-400'}`
          }
        >
          <Icon className="w-5 h-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
