/** Group entity - mirrors the `groups` table */
class Group {
  constructor({ id, group_name, invite_code, created_by, created_at }) {
    this.id = id;
    this.groupName = group_name;
    this.inviteCode = invite_code;
    this.createdBy = created_by;
    this.createdAt = created_at;
  }
  static fromRow(row) { return row ? new Group(row) : null; }
}
module.exports = Group;
