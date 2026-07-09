const expenseService = require('../services/expenseService');
const { ok, created } = require('../utils/responseHandler');

class ExpenseController {
  async add(req, res, next) {
    try {
      const expense = await expenseService.addExpense(req.db, req.params.groupId, req.body);
      return created(res, expense, 'Expense added');
    } catch (err) { return next(err); }
  }

  async list(req, res, next) {
    try {
      const { category, paidBy, startDate, endDate, search } = req.query;
      const expenses = await expenseService.listExpenses(req.db, req.params.groupId, {
        category, paidBy, startDate, endDate, search,
      });
      return ok(res, expenses, 'Expenses fetched');
    } catch (err) { return next(err); }
  }

  async getOne(req, res, next) {
    try {
      const expense = await expenseService.getExpense(req.db, req.params.id);
      return ok(res, expense, 'Expense fetched');
    } catch (err) { return next(err); }
  }

  async update(req, res, next) {
    try {
      const expense = await expenseService.updateExpense(req.db, req.params.id, req.body);
      return ok(res, expense, 'Expense updated');
    } catch (err) { return next(err); }
  }

  async remove(req, res, next) {
    try {
      await expenseService.deleteExpense(req.db, req.params.id);
      return ok(res, null, 'Expense deleted');
    } catch (err) { return next(err); }
  }
}

module.exports = new ExpenseController();
