import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const hasValidUrl =
  Boolean(supabaseUrl) &&
  !supabaseUrl.includes('seu-projeto') &&
  supabaseUrl.startsWith('http')

const hasValidKey =
  Boolean(supabaseAnonKey) && !supabaseAnonKey.includes('sua-anon-key')

export const isSupabaseConfigured = hasValidUrl && hasValidKey

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
