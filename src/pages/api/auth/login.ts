import type { APIRoute } from 'astro'
import { supabase } from '../../../lib/supabase'

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  try {
    const formData = await request.formData()
    const email = formData.get('email')?.toString()
    const password = formData.get('password')?.toString()

    if (!email || !password) {
      return redirect('/auth/login')
    }

    // Autenticar con Supabase
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    })

    if (error) {
      console.error('Auth error:', error)
      return redirect('/auth/login')
    }

    if (!data?.session?.access_token) {
      console.error('No session token received')
      return redirect('/auth/login')
    }

    // Guardar cookies
    cookies.set('sb-access-token', data.session.access_token, {
      path: '/',
      httpOnly: true,
      secure: false, // localhost usa http
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 días
    })

    cookies.set('sb-refresh-token', data.session.refresh_token, {
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30 // 30 días
    })

    console.log('Login successful for:', email)
    console.log('Token stored in cookies')

    // Redirigir a /tienda después de guardar cookies
    return redirect('/tienda')
  } catch (err) {
    console.error('Login error:', err)
    return redirect('/auth/login')
  }
}