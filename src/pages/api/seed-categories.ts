import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';
import { getCachedSupabaseConfig } from '../../lib/config';

export const GET: APIRoute = async () => {
  const { url: SUPA_URL, anonKey: SUPA_ANON } = getCachedSupabaseConfig();
  
  const supabase = createClient(SUPA_URL, SUPA_ANON);
  
  const categories = [
    { name: '🥐 Panes' },
    { name: '🍰 Pasteles' },
    { name: '🧁 Cupcakes' },
    { name: '🥖 Pan artesanal' },
    { name: '☕ Bebidas' },
    { name: '🍪 Galletas' },
  ];

  try {
    const { data, error } = await supabase
      .from('categories')
      .insert(categories)
      .select();

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400 }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `${categories.length} categorías agregadas`,
        data 
      }),
      { status: 200 }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500 }
    );
  }
};
