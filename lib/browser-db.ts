import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Uses the public key. What a signed-in user may do is enforced by Row Level Security.
// sessionStorage: a login ends when the tab is closed.
export const db = url && key
  ? createClient(url, key, { auth: { storage: typeof window === "undefined" ? undefined : window.sessionStorage } })
  : null;
