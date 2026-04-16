// Endpoint para obtener productos disponibles para el chatbot
import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const GET: APIRoute = async ({ request }) => {
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Obtener productos con categorías
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, description, price, category_id, image_url')
      .eq('is_available', true)
      .order('category_id');

    if (productsError) throw productsError;

    // Obtener categorías
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('id, name')
      .order('name');

    if (categoriesError) throw categoriesError;

    // Formatear respuesta
    const categoryMap = new Map();
    (categories || []).forEach((cat: any) => {
      categoryMap.set(cat.id, cat.name);
    });

    const formattedProducts = (products || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      category: categoryMap.get(p.category_id),
      categoryId: p.category_id,
      imageUrl: p.image_url,
    }));

    return new Response(
      JSON.stringify({
        success: true,
        products: formattedProducts,
        categories: Array.from(categoryMap.entries()).map(([id, name]) => ({
          id,
          name,
        })),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error fetching products:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
