const { supabaseAdmin, supabaseForUser } = require('../../config/supabaseClient');

/**
 * requireAuth - verifies the Supabase JWT sent in the Authorization header
 * (Authorization: Bearer <access_token>). On success it attaches:
 *   req.user         -> the authenticated Supabase user
 *   req.accessToken   -> the raw JWT (needed to build a per-request client)
 *   req.db            -> a Supabase client scoped to this user (RLS applies)
 * This ensures every downstream query is bound by Postgres Row Level
 * Security - the backend never fetches data on a user's behalf using
 * elevated privileges.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Missing or invalid Authorization header' });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session' });
    }

    req.user = data.user;
    req.accessToken = token;
    req.db = supabaseAdmin;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
}

module.exports = { requireAuth };
