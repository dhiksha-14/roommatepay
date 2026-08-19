import { useState } from 'react';
import { Moon, Sun, LogOut, Wallet, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useGroup } from '../context/GroupContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { profile, signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { groups, activeGroupId, setActiveGroupId } = useGroup();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    toast.success('Logged out successfully');
  }

  const activeGroup = groups.find((g) => g.id === activeGroupId);

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-100 dark:border-gray-800 px-4 md:px-8 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2 md:hidden">
        <div className="bg-primary-600 rounded-lg p-1.5">
          <Wallet className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-gray-800 dark:text-gray-100">RoomMatePay</span>
      </div>

      <div className="relative hidden md:block">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
        >
          {activeGroup ? activeGroup.groupName : 'Select a group'}
          <ChevronDown className="w-4 h-4" />
        </button>
        {open && (
          <div className="absolute mt-2 w-56 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-soft py-1 animate-fadeIn">
            {groups.length === 0 && <p className="px-3 py-2 text-sm text-gray-400">No groups yet</p>}
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => { setActiveGroupId(g.id); setOpen(false); }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${g.id === activeGroupId ? 'text-primary-600 font-medium' : 'text-gray-600 dark:text-gray-300'}`}
              >
                {g.groupName}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <button onClick={toggleTheme} className="p-2 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all" aria-label="Toggle theme">
          {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
        </button>

        <button onClick={() => navigate('/profile')} className="hidden sm:flex items-center gap-2 pl-2 hover:opacity-80 transition-opacity">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 font-semibold text-sm">
              {(profile?.name || user?.user_metadata?.name || user?.email || 'U')[0].toUpperCase()}
            </div>
          )}
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile?.name || user?.user_metadata?.name}</span>
        </button>

        <button onClick={handleLogout} className="p-2 rounded-xl bg-red-50 dark:bg-red-950 hover:bg-red-100 transition-all" aria-label="Log out">
          <LogOut className="w-4 h-4 text-red-600" />
        </button>
      </div>
    </header>
  );
}
