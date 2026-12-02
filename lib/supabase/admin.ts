import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

// Server-only Supabase client using the service role key. It can create
// logins through the Auth Admin API. NEVER import this from a client
// component — the service role key must never reach the browser.
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export const isLoginCreationEnabled = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
