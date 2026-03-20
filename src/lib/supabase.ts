/// <reference types="astro/client" />
import { createClient } from '@supabase/supabase-js'
import { getCachedSupabaseConfig } from './config'

const { url: supabaseUrl, anonKey: supabaseAnonKey } = getCachedSupabaseConfig()

// Cliente para browser (con cache)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Cliente SSR configurado correctamente
export function createSupabaseServerClient(token: string) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  })
}