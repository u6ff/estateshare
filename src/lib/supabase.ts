// Lab 06: one Supabase client for the whole app.
// The URL and the publishable key come from .env (EXPO_PUBLIC_ values are built into the app,
// which is safe for the publishable key; the secret key is never used in the app).
import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// null when .env is missing, so the app can show a friendly message instead of crashing.
// EstateShare has no login, so there is no session to keep.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;
