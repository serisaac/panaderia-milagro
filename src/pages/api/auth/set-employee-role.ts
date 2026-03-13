import type { APIRoute } from 'astro'
import { createClient } from '@supabase/supabase-js'

export const POST: APIRoute = async ({ request, cookies }) => {
  const SUPA_URL = 'https://qjxhmgbumghawwdjtvmd.supabase.co'
  const SUPA_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI'
  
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
