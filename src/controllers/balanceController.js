const balanceService = require('../services/balanceService');
const { ok } = require('../utils/responseHandler');

class BalanceController {
  async groupBalances(req, res, next) {
    try {
      const balances = await balanceService.getGroupBalances(req.db, req.params.groupId);
      return ok(res, balances, 'Balances fetched');
    } catch (err) { return next(err); }
  }

  async mySummary(req, res, next) {
    try {
      const summary = await balanceService.getUserSummary(req.db, req.params.groupId, req.user.id);
      return ok(res, summary, 'Summary fetched');
    } catch (err) { return next(err); }
  }
}

module.exports = new BalanceController();
