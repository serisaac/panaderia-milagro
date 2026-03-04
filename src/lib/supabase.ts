/// <reference types="astro/client" />
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qjxhmgbumghawwdjtvmd.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI'

// Cliente simple para uso en el lado cliente (browser)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Cliente SSR que lee/escribe cookies correctamente
export function createSupabaseServerClient(context: { cookies: any }) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        // Lee el access token de la cookie y lo pasa como Bearer token
        Authorization: `Bearer ${context.cookies.get('sb-access-token')?.value ?? ''}`,
      },
    },
  })
}