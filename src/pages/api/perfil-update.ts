import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const SUPA_URL  = 'https://qjxhmgbumghawwdjtvmd.supabase.co';
const SUPA_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const token = cookies.get('sb-access-token')?.value;
    if (!token) {
      console.error('❌ Sin token de autenticación');
      return new Response(JSON.stringify({ error: 'No autenticado' }), { status: 401 });
    }

    // Crear cliente con sesión autenticada
    const supabase = createClient(SUPA_URL, SUPA_ANON);
    const { data: { user } } = await supabase.auth.getUser(token);
    
    if (!user) {
      console.error('❌ Usuario no válido');
      return new Response(JSON.stringify({ error: 'Usuario no válido' }), { status: 401 });
    }

    const body = await request.json() as { full_name: string; phone: string; address: string };
    
    console.log('📝 Intentando guardar para usuario:', user.id);
    console.log('📝 Datos:', body);

    // Hacer update autenticado
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        full_name: body.full_name.trim(),
        phone: body.phone.trim(),
        address: body.address.trim()
      })
      .eq('id', user.id)
      .select();

    if (error) {
      console.error('❌ Supabase error:', error.message, error.code);
      return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }

    console.log('✅ Actualización exitosa:', data);
    return new Response(JSON.stringify({ success: true, data }), { status: 200 });
    
  } catch (err: any) {
    console.error('❌ Error en endpoint:', err.message);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
