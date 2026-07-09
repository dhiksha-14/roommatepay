const Group = require('../entities/Group');
const GroupMember = require('../entities/GroupMember');

class GroupRepository {
  async create(db, { groupName, createdBy }) {
    const { data, error } = await db
      .from('groups')
      .insert({ group_name: groupName, created_by: createdBy })
      .select()
      .single();
    if (error) throw error;
    return Group.fromRow(data);
  }

  async findById(db, id) {
    const { data, error } = await db.from('groups').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return Group.fromRow(data);
  }

  async findByInviteCode(db, inviteCode) {
    const { data, error } = await db
      .from('groups')
      .select('*')
      .eq('invite_code', inviteCode)
      .maybeSingle();
    if (error) throw error;
    return Group.fromRow(data);
  }

  async findGroupsForUser(db, userId) {
    const { data, error } = await db
      .from('group_members')
      .select('group_id, groups(*)')
      .eq('user_id', userId);
    if (error) throw error;
    return (data || []).map((row) => Group.fromRow(row.groups));
  }

  async addMember(db, { groupId, userId, role = 'member' }) {
    const { data, error } = await db
      .from('group_members')
      .insert({ group_id: groupId, user_id: userId, role })
      .select()
      .single();
    if (error) throw error;
    return GroupMember.fromRow(data);
  }

  async removeMember(db, { groupId, userId }) {
    const { error } = await db
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', userId);
    if (error) throw error;
    return true;
  }

  async getMembers(db, groupId) {
    const { data, error } = await db
      .from('group_members')
      .select('id, role, joined_at, profiles(id, name, email, avatar_url)')
      .eq('group_id', groupId);
    if (error) throw error;
    return data || [];
  }

  async isMember(db, groupId, userId) {
    const { data, error } = await db
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return !!data;
  }

  async rename(db, id, groupName) {
    const { data, error } = await db
      .from('groups')
      .update({ group_name: groupName })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return Group.fromRow(data);
  }

  async delete(db, id) {
    const { error } = await db.from('groups').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}

module.exports = new GroupRepository();
