const expenseRepository = require('../repositories/expenseRepository');
const settlementRepository = require('../repositories/settlementRepository');
const groupRepository = require('../repositories/groupRepository');
const { calculateBalances } = require('../utils/balanceCalculator');

class BalanceService {
  /** Full balance breakdown for a group: per-member paid/owed/net + simplified debts */
  async getGroupBalances(db, groupId) {
    const [expenses, settlements, members] = await Promise.all([
      expenseRepository.findByGroup(db, groupId),
      settlementRepository.findByGroup(db, groupId),
      groupRepository.getMembers(db, groupId),
    ]);

    const result = calculateBalances(expenses, settlements);

    // attach display info (name/email) to each balance entry
    const memberMap = {};
    members.forEach((m) => { memberMap[m.profiles.id] = m.profiles; });

    return {
      ...result,
      members: memberMap,
      simplifiedDebts: result.simplifiedDebts.map((d) => ({
        ...d,
        fromName: memberMap[d.from]?.name || 'Unknown',
        toName: memberMap[d.to]?.name || 'Unknown',
      })),
    };
  }

  /** Dashboard-level summary for the current user across a given group */
  async getUserSummary(db, groupId, userId) {
    const balances = await this.getGroupBalances(db, groupId);
    const iOwe = balances.simplifiedDebts
      .filter((d) => d.from === userId)
      .reduce((sum, d) => sum + d.amount, 0);
    const owedToMe = balances.simplifiedDebts
      .filter((d) => d.to === userId)
      .reduce((sum, d) => sum + d.amount, 0);

    return {
      totalPaid: balances.totalPaid[userId] || 0,
      totalOwed: balances.totalOwed[userId] || 0,
      netBalance: balances.netBalance[userId] || 0,
      iOwe,
      owedToMe,
      debtsInvolvingMe: balances.simplifiedDebts.filter((d) => d.from === userId || d.to === userId),
    };
  }
}

module.exports = new BalanceService();
