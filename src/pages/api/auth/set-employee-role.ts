import type { APIRoute } from 'astro'
import { createClient } from '@supabase/supabase-js'
import { getCachedSupabaseConfig } from '../../../lib/config'

export const POST: APIRoute = async ({ request, cookies }) => {
  const { url: SUPA_URL, anonKey: SUPA_ANON } = getCachedSupabaseConfig()
  
  const token = cookies.get('sb-access-token')?.value
  if (!token) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), { status: 401 })
  }

  const supabase = createClient(SUPA_URL, SUPA_ANON)
  
  // Verificar que es admin
  const { data: { user }, error: authErr } = await supabase.auth.getUser(token)
  if (authErr || !user) {
    return new Response(JSON.stringify({ error: 'Token inválido' }), { status: 401 })
  }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (adminProfile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Solo administradores pueden asignar roles' }), { status: 403 })
  }

  // Obtener email del usuario a cambiar
  const body = await request.json()
  const targetEmail = body.email
  const newRole = body.role || 'empleado' // cliente, empleado, admin

  if (!targetEmail) {
    return new Response(JSON.stringify({ error: 'Se requiere email' }), { status: 400 })
  }

  // Actualizar rol en profiles
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('email', targetEmail)

  if (updateError) {
    return new Response(JSON.stringify({ error: updateError.message }), { status: 500 })
  }

  return new Response(JSON.stringify({ 
    success: true, 
    message: `Usuario ${targetEmail} ahora es ${newRole}` 
  }), { status: 200 })
}
