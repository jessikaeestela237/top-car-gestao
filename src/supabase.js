import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://chqvxcwlojubakvynufm.supabase.co';

const SUPABASE_ANON_KEY = 'sb_publishable_Su3BaqjPGYLtBjrg8RO6-w_udjK47J4';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
