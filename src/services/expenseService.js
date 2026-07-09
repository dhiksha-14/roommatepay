const expenseRepository = require('../repositories/expenseRepository');
const { ApiError } = require('../utils/responseHandler');

const VALID_CATEGORIES = ['rent', 'utilities', 'groceries', 'food', 'travel', 'subscription', 'other'];

class ExpenseService {
  validate(payload) {
    if (!payload.title || !payload.title.trim()) throw new ApiError(400, 'Title is required');
    if (!payload.amount || Number(payload.amount) <= 0) throw new ApiError(400, 'Amount must be greater than 0');
    if (!VALID_CATEGORIES.includes(payload.category)) throw new ApiError(400, 'Invalid category');
    if (!payload.paidBy) throw new ApiError(400, 'paidBy is required');
    if (!['equal', 'custom'].includes(payload.splitType)) throw new ApiError(400, 'splitType must be equal or custom');
    if (!payload.splitAmong || !payload.splitAmong.length) throw new ApiError(400, 'splitAmong must include at least one roommate');

    if (payload.splitType === 'custom') {
      const sum = Object.values(payload.customSplit || {}).reduce((a, b) => a + Number(b), 0);
      if (Math.abs(sum - Number(payload.amount)) > 0.01) {
        throw new ApiError(400, 'Custom split amounts must add up to the total expense amount');
      }
    }
  }

  async addExpense(db, groupId, payload) {
    this.validate(payload);
    return expenseRepository.create(db, { ...payload, groupId });
  }

  async updateExpense(db, id, updates) {
    if (updates.amount !== undefined && Number(updates.amount) <= 0) {
      throw new ApiError(400, 'Amount must be greater than 0');
    }
    return expenseRepository.update(db, id, updates);
  }

  async deleteExpense(db, id) {
    return expenseRepository.delete(db, id);
  }

  async listExpenses(db, groupId, filters) {
    return expenseRepository.findByGroup(db, groupId, filters);
  }

  async getExpense(db, id) {
    const expense = await expenseRepository.findById(db, id);
    if (!expense) throw new ApiError(404, 'Expense not found');
    return expense;
  }
}

module.exports = new ExpenseService();
