import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'COLE_A_URL_DO_SEU_PROJETO';

const SUPABASE_ANON_KEY = 'COLE_A_CHAVE_PUBLICAVEL';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
