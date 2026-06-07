import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const rawSupabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
)?.trim();

const normalizeSupabaseUrl = (value) => {
  if (!value) return '';

  try {
    return new URL(value).origin;
  } catch {
    return value.replace(/\/(rest|auth|storage)\/v1\/?$/i, '').replace(/\/$/, '');
  }
};

const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl) || 'https://mock-url.supabase.co';
const supabaseAnonKey = rawSupabaseKey || 'mock-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
  return Boolean(rawSupabaseUrl && rawSupabaseKey);
};
