/** Settlement entity - mirrors the `settlements` table */
class Settlement {
  constructor({ id, group_id, from_user, to_user, amount, date, status, created_at }) {
    this.id = id;
    this.groupId = group_id;
    this.fromUser = from_user;
    this.toUser = to_user;
    this.amount = Number(amount);
    this.date = date;
    this.status = status;
    this.createdAt = created_at;
  }
  static fromRow(row) { return row ? new Settlement(row) : null; }
}
module.exports = Settlement;
