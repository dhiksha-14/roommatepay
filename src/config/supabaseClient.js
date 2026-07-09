const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

/**
 * Admin client - uses the SERVICE ROLE key.
 * Bypasses Row Level Security. Only ever use inside trusted server-side
 * logic (e.g. verifying tokens, system-generated recurring expenses).
 * NEVER send this client or its key to the frontend.
 */
const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

/**
 * Creates a request-scoped Supabase client authenticated as the calling
 * user (via their JWT access token). This way every query still goes
 * through Postgres Row Level Security policies - the backend never
 * silently bypasses a user's own data boundaries.
 */
function supabaseForUser(accessToken) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

module.exports = { supabaseAdmin, supabaseForUser };
