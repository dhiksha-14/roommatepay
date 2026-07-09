/**
 * Core balance-splitting logic, shared by balanceService.
 *
 * Given a list of expenses (+ settlements) for a group, computes:
 *   - totalPaid[userId]   -> how much each user actually paid out
 *   - totalOwed[userId]   -> how much each user's "share" of expenses is
 *   - netBalance[userId]  -> totalPaid - totalOwed (+ve = owed money, -ve = owes)
 *   - simplified debts    -> minimal list of { from, to, amount } transactions
 *     that settle all balances (classic "debt simplification" / min-cash-flow)
 */

function computeShareForExpense(expense) {
  const shares = {}; // userId -> amount owed for this expense

  if (expense.splitType === 'custom' && expense.customSplit && Object.keys(expense.customSplit).length) {
    for (const [userId, amount] of Object.entries(expense.customSplit)) {
      shares[userId] = (shares[userId] || 0) + Number(amount);
    }
    return shares;
  }

  // Equal split among splitAmong (falls back to just the payer if empty)
  const participants = expense.splitAmong && expense.splitAmong.length ? expense.splitAmong : [expense.paidBy];
  const perHead = expense.amount / participants.length;
  participants.forEach((userId) => {
    shares[userId] = (shares[userId] || 0) + perHead;
  });
  return shares;
}

function calculateBalances(expenses, settlements = []) {
  const totalPaid = {};
  const totalOwed = {};

  expenses.forEach((expense) => {
    totalPaid[expense.paidBy] = (totalPaid[expense.paidBy] || 0) + Number(expense.amount);

    const shares = computeShareForExpense(expense);
    Object.entries(shares).forEach(([userId, amount]) => {
      totalOwed[userId] = (totalOwed[userId] || 0) + amount;
    });
  });

  // Apply settled settlements: settling reduces what "from_user" owes and
  // what "to_user" is owed, i.e. shift net balance towards zero for both.
  settlements
    .filter((s) => s.status === 'settled')
    .forEach((s) => {
      totalPaid[s.fromUser] = (totalPaid[s.fromUser] || 0) + Number(s.amount);
      totalOwed[s.toUser] = (totalOwed[s.toUser] || 0) + Number(s.amount);
    });

  const userIds = new Set([...Object.keys(totalPaid), ...Object.keys(totalOwed)]);
  const netBalance = {};
  userIds.forEach((userId) => {
    netBalance[userId] = round2((totalPaid[userId] || 0) - (totalOwed[userId] || 0));
  });

  return {
    totalPaid: mapRounded(totalPaid),
    totalOwed: mapRounded(totalOwed),
    netBalance,
    simplifiedDebts: simplifyDebts(netBalance),
  };
}

/** Greedy debt-simplification: minimises number of settlement transactions */
function simplifyDebts(netBalance) {
  const creditors = [];
  const debtors = [];

  Object.entries(netBalance).forEach(([userId, balance]) => {
    if (balance > 0.01) creditors.push({ userId, amount: balance });
    else if (balance < -0.01) debtors.push({ userId, amount: -balance });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = round2(Math.min(debtor.amount, creditor.amount));

    if (amount > 0.01) {
      transactions.push({ from: debtor.userId, to: creditor.userId, amount });
    }

    debtor.amount = round2(debtor.amount - amount);
    creditor.amount = round2(creditor.amount - amount);

    if (debtor.amount <= 0.01) i += 1;
    if (creditor.amount <= 0.01) j += 1;
  }

  return transactions;
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function mapRounded(obj) {
  const out = {};
  Object.entries(obj).forEach(([k, v]) => { out[k] = round2(v); });
  return out;
}

module.exports = { calculateBalances, simplifyDebts };
