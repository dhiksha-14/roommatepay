/** GroupMember entity - mirrors the `group_members` table */
class GroupMember {
  constructor({ id, group_id, user_id, role, joined_at }) {
    this.id = id;
    this.groupId = group_id;
    this.userId = user_id;
    this.role = role;
    this.joinedAt = joined_at;
  }
  static fromRow(row) { return row ? new GroupMember(row) : null; }
}
module.exports = GroupMember;
