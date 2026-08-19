import { useState, useRef } from 'react';
import { User, Mail, Moon, Sun, LogOut, Globe, Camera, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency, COUNTRIES } from '../context/CurrencyContext';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { country, selectCountry } = useCurrency();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name || '');
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || null);
  const [uploading, setUploading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const fileInputRef = useRef();
  const displayName = profile?.name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'U';

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `avatars/${user.id}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const url = `${data.publicUrl}?t=${Date.now()}`;
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (updateError) throw updateError;
      setAvatarUrl(url);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').update({ name }).eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await signOut();
    toast.success('Logged out');
    navigate('/login');
  }

  async function handleDeleteAccount() {
    if (deleteInput !== 'DELETE') { toast.error('Type DELETE to confirm'); return; }
    setDeletingAccount(true);
    try {
      const { error } = await supabase.rpc('delete_user');
      if (error) throw error;
      await signOut();
      toast.success('Account deleted');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Profile & Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your account preferences</p>
      </div>

      <div className="card flex items-center gap-4">
        <div className="relative">
          {avatarUrl ? (
            <img src={avatarUrl} alt="avatar" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-2xl">
              {displayName[0].toUpperCase()}
            </div>
          )}
          <button onClick={() => fileInputRef.current.click()} disabled={uploading}
            className="absolute bottom-0 right-0 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-1 shadow">
            <Camera className="w-3 h-3" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>
        <div>
          <p className="font-bold text-lg text-gray-800 dark:text-gray-100">{displayName}</p>
          <p className="text-sm text-gray-400">{user?.email}</p>
          {uploading && <p className="text-xs text-primary-500 mt-1">Uploading...</p>}
        </div>
      </div>

      <form onSubmit={handleSave} className="card space-y-4">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">Edit Profile</h3>
        <div>
          <label className="label">Full name</label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input className="input-field pl-10" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input className="input-field pl-10 opacity-60" value={user?.email} disabled />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>

      <div className="card flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2"><Globe className="w-4 h-4" /> Country & Currency</h3>
          <p className="text-sm text-gray-400">Sets the currency used across the app</p>
        </div>
        <select value={country.code} onChange={(e) => selectCountry(e.target.value)} className="input-field w-auto">
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>)}
        </select>
      </div>

      <div className="card flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">Appearance</h3>
          <p className="text-sm text-gray-400">Switch between light and dark mode</p>
        </div>
        <button onClick={toggleTheme} className="btn-secondary flex items-center gap-2">
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      <button onClick={handleLogout} className="btn-danger w-full flex items-center justify-center gap-2">
        <LogOut className="w-4 h-4" /> Log Out
      </button>

      <div className="card border border-red-200 dark:border-red-900 space-y-3">
        <div>
          <h3 className="font-semibold text-red-600 flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete Account</h3>
          <p className="text-sm text-gray-400 mt-1">Permanently delete your account and all your data. This cannot be undone.</p>
        </div>
        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="btn-danger w-full">Delete My Account</button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-300">Type <span className="font-bold text-red-500">DELETE</span> to confirm:</p>
            <input className="input-field" placeholder="Type DELETE" value={deleteInput} onChange={(e) => setDeleteInput(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteInput(''); }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDeleteAccount} disabled={deletingAccount || deleteInput !== 'DELETE'} className="btn-danger flex-1">
                {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
