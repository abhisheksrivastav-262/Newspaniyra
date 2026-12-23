import { createClient } from '@supabase/supabase-js';

const env = (import.meta as any).env;

const url = env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = (env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY) as string | undefined;

if (!url || !publishableKey) {
  throw new Error(
    '[supabase] Missing VITE_SUPABASE_URL or a VITE_SUPABASE_PUBLISHABLE_KEY/VITE_SUPABASE_ANON_KEY in .env.local'
  );
}

export const supabase = createClient(url, publishableKey);
