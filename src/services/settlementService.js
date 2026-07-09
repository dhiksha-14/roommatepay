const settlementRepository = require('../repositories/settlementRepository');
const { ApiError } = require('../utils/responseHandler');

class SettlementService {
  async recordSettlement(db, groupId, { fromUser, toUser, amount, date }) {
    if (!fromUser || !toUser || !amount) throw new ApiError(400, 'fromUser, toUser and amount are required');
    if (fromUser === toUser) throw new ApiError(400, 'fromUser and toUser cannot be the same person');
    return settlementRepository.create(db, { groupId, fromUser, toUser, amount, date, status: 'settled' });
  }

  async listSettlements(db, groupId) {
    return settlementRepository.findByGroup(db, groupId);
  }

  async markSettled(db, id) {
    return settlementRepository.markSettled(db, id);
  }
}

module.exports = new SettlementService();
