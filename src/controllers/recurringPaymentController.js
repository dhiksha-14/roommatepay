const recurringPaymentService = require('../services/recurringPaymentService');
const { ok, created } = require('../utils/responseHandler');

class RecurringPaymentController {
  async create(req, res, next) {
    try {
      const payment = await recurringPaymentService.create(req.db, req.params.groupId, req.body);
      return created(res, payment, 'Recurring payment created');
    } catch (err) { return next(err); }
  }

  async list(req, res, next) {
    try {
      const payments = await recurringPaymentService.list(req.db, req.params.groupId);
      return ok(res, payments, 'Recurring payments fetched');
    } catch (err) { return next(err); }
  }

  async update(req, res, next) {
    try {
      const payment = await recurringPaymentService.update(req.db, req.params.id, req.body);
      return ok(res, payment, 'Recurring payment updated');
    } catch (err) { return next(err); }
  }

  async remove(req, res, next) {
    try {
      await recurringPaymentService.remove(req.db, req.params.id);
      return ok(res, null, 'Recurring payment removed');
    } catch (err) { return next(err); }
  }

  async generateDue(req, res, next) {
    try {
      const created_ = await recurringPaymentService.generateDueExpenses(req.db, req.params.groupId);
      return ok(res, created_, `${created_.length} due expense(s) generated`);
    } catch (err) { return next(err); }
  }
}

module.exports = new RecurringPaymentController();
