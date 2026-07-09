const RecurringPayment = require('../entities/RecurringPayment');

class RecurringPaymentRepository {
  async create(db, payload) {
    const { data, error } = await db
      .from('recurring_payments')
      .insert({
        group_id: payload.groupId,
        title: payload.title,
        amount: payload.amount,
        category: payload.category,
        paid_by: payload.paidBy,
        split_among: payload.splitAmong,
        frequency: payload.frequency,
        next_due_date: payload.nextDueDate,
        active: payload.active !== undefined ? payload.active : true,
      })
      .select()
      .single();
    if (error) throw error;
    return RecurringPayment.fromRow(data);
  }

  async findById(db, id) {
    const { data, error } = await db
      .from('recurring_payments')
      .select('*')
      .eq('id', id)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return RecurringPayment.fromRow(data);
  }

  async findByGroup(db, groupId) {
    const { data, error } = await db
      .from('recurring_payments')
      .select('*')
      .eq('group_id', groupId)
      .order('next_due_date', { ascending: true });
    if (error) throw error;
    return (data || []).map(RecurringPayment.fromRow);
  }

  async findDue(db, groupId, onOrBeforeDate) {
    const { data, error } = await db
      .from('recurring_payments')
      .select('*')
      .eq('group_id', groupId)
      .eq('active', true)
      .lte('next_due_date', onOrBeforeDate);
    if (error) throw error;
    return (data || []).map(RecurringPayment.fromRow);
  }

  async update(db, id, updates) {
    const { data, error } = await db
      .from('recurring_payments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return RecurringPayment.fromRow(data);
  }

  async delete(db, id) {
    const { error } = await db.from('recurring_payments').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}

module.exports = new RecurringPaymentRepository();
