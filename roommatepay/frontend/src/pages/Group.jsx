import { useState, useEffect } from 'react';
import { Users, Plus, LogIn, Copy, Trash2, UserMinus, ChevronDown, ChevronUp, Crown, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useGroup } from '../context/GroupContext';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Group() {
  const { groups, activeGroupId, setActiveGroupId, refreshGroups, loadingGroups } = useGroup();
  const { user } = useAuth();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [email, setEmail] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [details, setDetails] = useState({});
  const [loadingDetails, setLoadingDetails] = useState(null);

  async function loadDetails(groupId) {
    if (details[groupId]) return;
    setLoadingDetails(groupId);
    try {
      const res = await api.get(`/groups/${groupId}`);
      setDetails((prev) => ({ ...prev, [groupId]: res }));
    } catch (err) { toast.error(err.message); }
    finally { setLoadingDetails(null); }
  }

  function toggleExpand(groupId) {
    if (expandedId === groupId) { setExpandedId(null); return; }
    setExpandedId(groupId);
    setActiveGroupId(groupId);
    loadDetails(groupId);
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!groupName.trim()) return;
    setCreating(true);
    try {
      await api.post('/groups', { groupName });
      toast.success('Group created!');
      setGroupName('');
      refreshGroups();
    } catch (err) { toast.error(err.message); }
    finally { setCreating(false); }
  }

  async function handleJoin(e) {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setJoining(true);
    try {
      await api.post('/groups/join', { inviteCode });
      toast.success('Joined group!');
      setInviteCode('');
      refreshGroups();
    } catch (err) { toast.error(err.message); }
    finally { setJoining(false); }
  }

  async function handleAddMember(e) {
    e.preventDefault();
    if (!email.trim() || !expandedId) return;
    setAddingMember(true);
    try {
      await api.post(`/groups/${expandedId}/members`, { email });
      toast.success('Member added!');
      setEmail('');
      setDetails((prev) => ({ ...prev, [expandedId]: undefined }));
      loadDetails(expandedId);
      refreshGroups();
    } catch (err) { toast.error(err.message); }
    finally { setAddingMember(false); }
  }

  async function handleRemoveMember(groupId, memberId) {
    if (!confirm('Remove this member?')) return;
    try {
      await api.delete(`/groups/${groupId}/members/${memberId}`);
      toast.success('Member removed');
      setDetails((prev) => ({ ...prev, [groupId]: undefined }));
      loadDetails(groupId);
      refreshGroups();
    } catch (err) { toast.error(err.message); }
  }

  async function handleDelete(groupId) {
    if (!confirm('Delete this group? This cannot be undone.')) return;
    try {
      await api.delete(`/groups/${groupId}`);
      toast.success('Group deleted');
      if (activeGroupId === groupId) setActiveGroupId(null);
      if (expandedId === groupId) setExpandedId(null);
      refreshGroups();
    } catch (err) { toast.error(err.message); }
  }

  if (loadingGroups) return <LoadingSpinner full size="lg" />;

  return (
    <div className="space-y-6 pb-20 md:pb-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Groups</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your roommate groups</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <form onSubmit={handleCreate} className="card space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2"><Plus className="w-4 h-4" /> Create Group</h3>
          <input className="input-field" placeholder="Group name" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
          <button type="submit" disabled={creating} className="btn-primary w-full">{creating ? 'Creating...' : 'Create'}</button>
        </form>

        <form onSubmit={handleJoin} className="card space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2"><LogIn className="w-4 h-4" /> Join Group</h3>
          <input className="input-field" placeholder="Invite code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} />
          <button type="submit" disabled={joining} className="btn-primary w-full">{joining ? 'Joining...' : 'Join'}</button>
        </form>
      </div>

      {groups.length === 0 ? (
        <EmptyState icon={Users} title="No groups yet" description="Create a group or join one with an invite code." />
      ) : (
        <div className="space-y-3">
          {groups.map((g) => {
            const isExpanded = expandedId === g.id;
            const groupDetails = details[g.id];
            const isAdmin = groupDetails?.members?.find((m) => m.profiles.id === user?.id)?.role === 'admin';

            return (
              <div key={g.id} className={`card border-2 transition-all ${g.id === activeGroupId ? 'border-primary-500' : 'border-transparent'}`}>
                {/* Header row */}
                <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleExpand(g.id)}>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{g.groupName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-gray-400">Code: <span className="font-mono font-medium">{g.inviteCode}</span></p>
                      <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(g.inviteCode); toast.success('Copied!'); }} className="p-0.5 hover:text-primary-600">
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(g.id); }} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-4">
                    {loadingDetails === g.id ? (
                      <p className="text-sm text-gray-400 text-center py-2">Loading...</p>
                    ) : groupDetails ? (
                      <>
                        {/* Stats row */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-primary-600">{groupDetails.members?.length || 0}</p>
                            <p className="text-xs text-gray-400">Members</p>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                            <p className="text-xs font-mono font-bold text-gray-700 dark:text-gray-200 truncate">{g.inviteCode}</p>
                            <p className="text-xs text-gray-400">Invite Code</p>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                            <p className="text-xs font-bold text-gray-700 dark:text-gray-200">{new Date(groupDetails.group?.createdAt).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-400">Created</p>
                          </div>
                        </div>

                        {/* Members list */}
                        <div>
                          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Members</p>
                          <div className="space-y-2">
                            {groupDetails.members?.map((m) => (
                              <div key={m.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-xs font-bold text-primary-600">
                                    {m.profiles.name?.[0]?.toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{m.profiles.name}</p>
                                    <p className="text-xs text-gray-400">{m.profiles.email}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {m.role === 'admin' && <Crown className="w-3.5 h-3.5 text-yellow-500" />}
                                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.role === 'admin' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>{m.role}</span>
                                  {isAdmin && m.profiles.id !== user?.id && (
                                    <button onClick={() => handleRemoveMember(g.id, m.profiles.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950 text-red-400">
                                      <UserMinus className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Add member */}
                        {isAdmin && (
                          <form onSubmit={handleAddMember} className="flex gap-2">
                            <input type="email" className="input-field flex-1" placeholder="Add by email" value={email} onChange={(e) => setEmail(e.target.value)} />
                            <button type="submit" disabled={addingMember} className="btn-primary px-4">{addingMember ? '...' : 'Add'}</button>
                          </form>
                        )}
                      </>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
