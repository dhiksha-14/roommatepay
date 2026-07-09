const Settlement = require('../entities/Settlement');

class SettlementRepository {
  async create(db, payload) {
    const { data, error } = await db
      .from('settlements')
      .insert({
        group_id: payload.groupId,
        from_user: payload.fromUser,
        to_user: payload.toUser,
        amount: payload.amount,
        date: payload.date || new Date().toISOString().slice(0, 10),
        status: payload.status || 'pending',
      })
      .select()
      .single();
    if (error) throw error;
    return Settlement.fromRow(data);
  }

  async findByGroup(db, groupId) {
    const { data, error } = await db
      .from('settlements')
      .select('*')
      .eq('group_id', groupId)
      .order('date', { ascending: false });
    if (error) throw error;
    return (data || []).map(Settlement.fromRow);
  }

  async markSettled(db, id) {
    const { data, error } = await db
      .from('settlements')
      .update({ status: 'settled' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return Settlement.fromRow(data);
  }
}

module.exports = new SettlementRepository();
