// Endpoint para rastrear pedidos por teléfono
import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const POST: APIRoute = async ({ request }) => {
  try {
    const { phone, email } = await request.json();

    if (!phone && !email) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Se requiere teléfono o email',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Buscar perfil del cliente por teléfono o email
    let profileQuery = supabase.from('profiles').select('id, full_name, phone, email');

    if (phone) {
      profileQuery = profileQuery.eq('phone', phone);
    } else if (email) {
      profileQuery = profileQuery.eq('email', email);
    }

    const { data: profiles, error: profileError } = await profileQuery.limit(1);

    if (profileError) throw profileError;

    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'No encontramos una cuenta con esos datos',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const customerId = profiles[0].id;

    // Obtener últimos pedidos del cliente
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(
        `
        id,
        status,
        created_at,
        total_price,
        order_items(
          product_id,
          quantity,
          price,
          products(name)
        ),
        deliveries(
          status,
          estimated_delivery_date,
          actual_delivery_date
        )
      `
      )
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (ordersError) throw ordersError;

    return new Response(
      JSON.stringify({
        success: true,
        customer: {
          name: profiles[0].full_name,
          phone: profiles[0].phone,
        },
        orders: orders || [],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error tracking order:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
