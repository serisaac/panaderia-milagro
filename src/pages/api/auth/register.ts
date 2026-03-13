import type { APIRoute } from 'astro'
import { createClient } from '@supabase/supabase-js'

export const POST: APIRoute = async ({ request, redirect }) => {
  const url = process.env.PUBLIC_SUPABASE_URL || ''
  const key = process.env.PUBLIC_SUPABASE_ANON_KEY || ''
  
  console.log('🔑 URL:', url)
  console.log('🔑 KEY:', key ? 'tiene valor' : 'VACÍA')

  if (!url || !key) {
    console.log('❌ Variables de entorno vacías')
    return redirect('/auth/register?error=config')
  }

  const supabase = createClient(url, key)
  const formData = await request.formData()
  const email = formData.get('email')?.toString()
  const password = formData.get('password')?.toString()
  const full_name = formData.get('full_name')?.toString()

  console.log('📧 Email:', email)

  if (!email || !password || !full_name) {
    return redirect('/auth/register?error=campos')
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name } }
  })

  console.log('✅ User ID:', data?.user?.id)
  console.log('❌ Error:', error?.message)

  if (error) {
    return redirect(`/auth/register?error=${error.message}`)
  }

  // ← CREAR PERFIL EN LA TABLA PROFILES CON ROL CLIENTE
  if (data?.user?.id) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        full_name: full_name,
        role: 'cliente', // ← Por defecto los nuevos usuarios son clientes
        email: email,
        created_at: new Date().toISOString()
      })
    
    if (profileError) {
      console.log('⚠️ Error creando perfil:', profileError.message)
      // Continuar de todas formas, el perfil se puede crear después
    } else {
      console.log('✅ Perfil creado para usuario:', data.user.id)
    }
  }

  return redirect('/auth/login?registered=true')
}