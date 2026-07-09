const Expense = require('../entities/Expense');

class ExpenseRepository {
  async create(db, payload) {
    const { data, error } = await db
      .from('expenses')
      .insert({
        group_id: payload.groupId,
        title: payload.title,
        amount: payload.amount,
        category: payload.category,
        paid_by: payload.paidBy,
        split_type: payload.splitType,
        split_among: payload.splitAmong,
        custom_split: payload.customSplit || {},
        date: payload.date,
        notes: payload.notes || '',
        is_recurring: payload.isRecurring || false,
        recurring_payment_id: payload.recurringPaymentId || null,
      })
      .select()
      .single();
    if (error) throw error;
    return Expense.fromRow(data);
  }

  async findById(db, id) {
    const { data, error } = await db.from('expenses').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return Expense.fromRow(data);
  }

  async findByGroup(db, groupId, filters = {}) {
    let query = db.from('expenses').select('*').eq('group_id', groupId);

    if (filters.category) query = query.eq('category', filters.category);
    if (filters.paidBy) query = query.eq('paid_by', filters.paidBy);
    if (filters.startDate) query = query.gte('date', filters.startDate);
    if (filters.endDate) query = query.lte('date', filters.endDate);
    if (filters.search) query = query.ilike('title', `%${filters.search}%`);

    query = query.order('date', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(Expense.fromRow);
  }

  async update(db, id, updates) {
    const { data, error } = await db
      .from('expenses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return Expense.fromRow(data);
  }

  async delete(db, id) {
    const { error } = await db.from('expenses').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}

module.exports = new ExpenseRepository();
