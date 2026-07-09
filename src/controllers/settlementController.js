const settlementService = require('../services/settlementService');
const { ok, created } = require('../utils/responseHandler');

class SettlementController {
  async record(req, res, next) {
    try {
      const settlement = await settlementService.recordSettlement(req.db, req.params.groupId, req.body);
      return created(res, settlement, 'Settlement recorded');
    } catch (err) { return next(err); }
  }

  async list(req, res, next) {
    try {
      const settlements = await settlementService.listSettlements(req.db, req.params.groupId);
      return ok(res, settlements, 'Settlements fetched');
    } catch (err) { return next(err); }
  }

  async markSettled(req, res, next) {
    try {
      const settlement = await settlementService.markSettled(req.db, req.params.id);
      return ok(res, settlement, 'Marked as settled');
    } catch (err) { return next(err); }
  }
}

module.exports = new SettlementController();
