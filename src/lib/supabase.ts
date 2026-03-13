/// <reference types="astro/client" />
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qjxhmgbumghawwdjtvmd.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI'

// Cliente para browser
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