const recurringPaymentRepository = require('../repositories/recurringPaymentRepository');
const expenseRepository = require('../repositories/expenseRepository');
const { ApiError } = require('../utils/responseHandler');

function addInterval(dateStr, frequency) {
  const date = new Date(dateStr);
  if (frequency === 'weekly') date.setDate(date.getDate() + 7);
  else if (frequency === 'yearly') date.setFullYear(date.getFullYear() + 1);
  else date.setMonth(date.getMonth() + 1); // monthly (default)
  return date.toISOString().slice(0, 10);
}

class RecurringPaymentService {
  async create(db, groupId, payload) {
    if (!payload.title || !payload.amount || !payload.nextDueDate) {
      throw new ApiError(400, 'title, amount and nextDueDate are required');
    }
    return recurringPaymentRepository.create(db, { ...payload, groupId });
  }

  async list(db, groupId) {
    return recurringPaymentRepository.findByGroup(db, groupId);
  }

  async update(db, id, updates) {
    return recurringPaymentRepository.update(db, id, updates);
  }

  async remove(db, id) {
    return recurringPaymentRepository.delete(db, id);
  }

  /**
   * Generates real `expenses` rows for every recurring payment that is due
   * on/before today, then advances each one's next_due_date. Can be called
   * from a manual "Generate due payments" button, or from a scheduled job.
   */
  async generateDueExpenses(db, groupId) {
    const today = new Date().toISOString().slice(0, 10);
    const due = await recurringPaymentRepository.findDue(db, groupId, today);

    const created = [];
    for (const payment of due) {
      const expense = await expenseRepository.create(db, {
        groupId: payment.groupId,
        title: payment.title,
        amount: payment.amount,
        category: payment.category,
        paidBy: payment.paidBy,
        splitType: 'equal',
        splitAmong: payment.splitAmong,
        customSplit: {},
        date: payment.nextDueDate,
        notes: 'Auto-generated from recurring payment',
        isRecurring: true,
        recurringPaymentId: payment.id,
      });
      created.push(expense);

      await recurringPaymentRepository.update(db, payment.id, {
        next_due_date: addInterval(payment.nextDueDate, payment.frequency),
      });
    }
    return created;
  }
}

module.exports = new RecurringPaymentService();
