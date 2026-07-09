/** RecurringPayment entity - mirrors the `recurring_payments` table */
class RecurringPayment {
  constructor({
    id, group_id, title, amount, category, paid_by,
    split_among, frequency, next_due_date, active, created_at,
  }) {
    this.id = id;
    this.groupId = group_id;
    this.title = title;
    this.amount = Number(amount);
    this.category = category;
    this.paidBy = paid_by;
    this.splitAmong = split_among || [];
    this.frequency = frequency;
    this.nextDueDate = next_due_date;
    this.active = active;
    this.createdAt = created_at;
  }
  static fromRow(row) { return row ? new RecurringPayment(row) : null; }
}
module.exports = RecurringPayment;
