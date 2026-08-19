import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const GroupContext = createContext(null);

export function GroupProvider({ children }) {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState(localStorage.getItem('rmp_active_group') || null);
  const [loadingGroups, setLoadingGroups] = useState(true);

  const refreshGroups = useCallback(async () => {
    if (!user) { setGroups([]); setLoadingGroups(false); return; }
    setLoadingGroups(true);
    try {
      const res = await api.get('/groups');
      const data = Array.isArray(res) ? res : [];
      setGroups(data);
      if (!activeGroupId && data.length) setActiveGroupId(data[0].id);
    } finally {
      setLoadingGroups(false);
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { refreshGroups(); }, [refreshGroups]);

  useEffect(() => {
    if (activeGroupId) localStorage.setItem('rmp_active_group', activeGroupId);
  }, [activeGroupId]);

  const value = { groups, activeGroupId, setActiveGroupId, refreshGroups, loadingGroups };
  return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
}

export function useGroup() {
  const ctx = useContext(GroupContext);
  if (!ctx) throw new Error('useGroup must be used within GroupProvider');
  return ctx;
}
