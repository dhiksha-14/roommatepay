const { supabaseAdmin } = require('../config/supabaseClient');
const { ApiError } = require('../utils/responseHandler');

class AuthService {
  async signup({ name, email, password }) {
    const { data, error } = await supabaseAdmin.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw new ApiError(400, error.message);
    if (data.user) {
      await supabaseAdmin.from('profiles').upsert(
        { id: data.user.id, name, email },
        { onConflict: 'id' }
      );
    }
    return { user: data.user, session: data.session };
  }

  async login({ email, password }) {
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });
    if (error) throw new ApiError(401, 'Invalid email or password');
    if (data.user) {
      await supabaseAdmin.from('profiles').upsert(
        { id: data.user.id, name: data.user.user_metadata?.name || email.split('@')[0], email },
        { onConflict: 'id' }
      );
    }
    return { user: data.user, session: data.session };
  }

  async logout(accessToken) {
    const { error } = await supabaseAdmin.auth.admin.signOut(accessToken);
    if (error) throw new ApiError(400, error.message);
    return true;
  }

  async refreshSession(refreshToken) {
    const { data, error } = await supabaseAdmin.auth.refreshSession({ refresh_token: refreshToken });
    if (error) throw new ApiError(401, 'Could not refresh session');
    return { session: data.session, user: data.user };
  }

  async getCurrentUser(db, userId) {
    const { data, error } = await db.from('profiles').select('*').eq('id', userId).single();
    if (error) throw new ApiError(404, 'Profile not found');
    return data;
  }
}

module.exports = new AuthService();
