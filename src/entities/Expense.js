/** Expense entity - mirrors the `expenses` table */
class Expense {
  constructor({
    id, group_id, title, amount, category, paid_by, split_type,
    split_among, custom_split, date, notes, is_recurring,
    recurring_payment_id, created_at,
  }) {
    this.id = id;
    this.groupId = group_id;
    this.title = title;
    this.amount = Number(amount);
    this.category = category;
    this.paidBy = paid_by;
    this.splitType = split_type;
    this.splitAmong = split_among || [];
    this.customSplit = custom_split || {};
    this.date = date;
    this.notes = notes || '';
    this.isRecurring = is_recurring || false;
    this.recurringPaymentId = recurring_payment_id || null;
    this.createdAt = created_at;
  }
  static fromRow(row) { return row ? new Expense(row) : null; }
}
module.exports = Expense;
