/// <reference types="astro/client" />
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string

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