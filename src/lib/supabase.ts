import { createClient } from "@supabase/supabase-js";

// Bool injects three env vars at boot:
//  - VITE_SUPABASE_URL
//  - VITE_SUPABASE_ANON_KEY
//  - VITE_BOOL_DB_SCHEMA  (this Bool's private Postgres schema name)
//
// PostgREST is exposed for our schema, so the same client works for data
// (.from(...)), Realtime, and Storage. Don't call supabase.auth.* — the
// host project's auth.users table is shared across Bools and off-limits
// to generated apps.
const url = import.meta.env.VITE_SUPABASE_URL!;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;
const schema = import.meta.env.VITE_BOOL_DB_SCHEMA!;

export const supabase = createClient(url, anonKey, {
  db: { schema },
});
