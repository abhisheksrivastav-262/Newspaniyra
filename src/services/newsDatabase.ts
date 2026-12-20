import { supabase } from '../lib/supabase';

// The migration adds source_name along with the shared initial articles.
export async function hasNewsMigration(): Promise<boolean> {
  try {
    const { error } = await supabase.from('articles').select('source_name').limit(0);
    return !error;
  } catch { return false; }
}
