import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';
import { getCachedSupabaseConfig } from '../../lib/config';

const { url: SUPA_URL, anonKey: SUPA_ANON } = getCachedSupabaseConfig();

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const token = cookies.get('sb-access-token')?.value;
    if (!token) {
      return new Response(JSON.stringify({ error: 'No autenticado' }), { status: 401 });
    }

    const supabase = createClient(SUPA_URL, SUPA_ANON);
    const { data: { user } } = await supabase.auth.getUser(token);
    
    if (!user) {
      return new Response(JSON.stringify({ error: 'Usuario no válido' }), { status: 401 });
    }

    const body = await request.json() as { full_name: string; phone: string; address: string };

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
      return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }

    return new Response(JSON.stringify({ success: true, data }), { status: 200 });
    
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
