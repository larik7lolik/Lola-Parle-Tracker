// Клиент Supabase. Ключи — публичные (anon), читаются из VITE_-переменных.
// Если переменных нет — приложение работает на localStorage, как раньше.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export const supabaseReady = Boolean(supabase);
