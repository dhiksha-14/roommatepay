const groupRepository = require('../repositories/groupRepository');
const userRepository = require('../repositories/userRepository');
const { ApiError } = require('../utils/responseHandler');

class GroupService {
  async createGroup(db, userId, groupName) {
    const { data: authUser } = await require('../config/supabaseClient').supabaseAdmin.auth.admin.getUserById(userId);
    if (authUser?.user) {
      await db.from('profiles').upsert(
        { id: userId, name: authUser.user.user_metadata?.name || authUser.user.email.split('@')[0], email: authUser.user.email },
        { onConflict: 'id' }
      );
    }
    const group = await groupRepository.create(db, { groupName, createdBy: userId });
    await groupRepository.addMember(db, { groupId: group.id, userId, role: 'admin' });
    return group;
  }

  async joinGroup(db, userId, inviteCode) {
    const group = await groupRepository.findByInviteCode(db, inviteCode);
    if (!group) throw new ApiError(404, 'No group found with that invite code');

    const alreadyMember = await groupRepository.isMember(db, group.id, userId);
    if (alreadyMember) throw new ApiError(409, 'You are already a member of this group');

    await groupRepository.addMember(db, { groupId: group.id, userId, role: 'member' });
    return group;
  }

  async addMemberByEmail(db, groupId, email) {
    const user = await userRepository.findByEmail(db, email);
    if (!user) throw new ApiError(404, 'No registered user found with that email');

    const alreadyMember = await groupRepository.isMember(db, groupId, user.id);
    if (alreadyMember) throw new ApiError(409, 'This user is already in the group');

    return groupRepository.addMember(db, { groupId, userId: user.id, role: 'member' });
  }

  async removeMember(db, groupId, userId) {
    return groupRepository.removeMember(db, { groupId, userId });
  }

  async listMyGroups(db, userId) {
    return groupRepository.findGroupsForUser(db, userId);
  }

  async getGroupDetails(db, groupId) {
    const group = await groupRepository.findById(db, groupId);
    if (!group) throw new ApiError(404, 'Group not found');
    const members = await groupRepository.getMembers(db, groupId);
    return { group, members };
  }

  async renameGroup(db, groupId, groupName) {
    const group = await groupRepository.findById(db, groupId);
    if (!group) throw new ApiError(404, 'Group not found');
    return groupRepository.rename(db, groupId, groupName);
  }

  async deleteGroup(db, groupId, userId) {
    const group = await groupRepository.findById(db, groupId);
    if (!group) throw new ApiError(404, 'Group not found');
    if (group.createdBy !== userId) throw new ApiError(403, 'Only the group creator can delete this group');
    return groupRepository.delete(db, groupId);
  }
}

module.exports = new GroupService();
