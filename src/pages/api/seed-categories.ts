import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const SUPA_URL  = 'https://qjxhmgbumghawwdjtvmd.supabase.co';
const SUPA_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI';

export const GET: APIRoute = async () => {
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
