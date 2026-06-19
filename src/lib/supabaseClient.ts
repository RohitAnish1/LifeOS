import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 
  import.meta.env.VITE_SUPABASE_URL || 
  import.meta.env.VITE_NEXT_PUBLIC_SUPABASE_URL || 
  '';

const supabaseAnonKey = 
  import.meta.env.VITE_SUPABASE_ANON_KEY || 
  import.meta.env.VITE_NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
  import.meta.env.VITE_NEXT_PUBLIC_SUPABASE_ANON_KEY || 
  '';

// Detect if we should use local storage/demo data fallback
export const isDemoMode = !supabaseUrl || !supabaseAnonKey;

if (isDemoMode) {
  console.warn(
    'LifeOS: Running in Demo Mode (Local Storage Fallback). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file to connect to a live database.'
  );
}

// Initialized with empty strings if not configured to prevent crashes, but will only be used if not isDemoMode
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);
