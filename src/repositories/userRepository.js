const User = require('../entities/User');

/**
 * User repository - all direct DB access for `profiles` table
 * `db` is a request-scoped Supabase client (already authenticated as the user)
 */
class UserRepository {
  async findById(db, id) {
    const { data, error } = await db.from('profiles').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return User.fromRow(data);
  }

  async findByEmail(db, email) {
    const { data, error } = await db.from('profiles').select('*').eq('email', email).maybeSingle();
    if (error) throw error;
    return User.fromRow(data);
  }

  async updateProfile(db, id, updates) {
    const { data, error } = await db
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return User.fromRow(data);
  }
}

module.exports = new UserRepository();
