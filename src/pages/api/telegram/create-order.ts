// Endpoint para crear pedidos desde el chatbot
import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

interface OrderItem {
  productId: string;
  quantity: number;
}

interface OrderRequest {
  phone: string;
  email: string;
  fullName: string;
  items: OrderItem[];
  address?: string;
  notes?: string;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const { phone, email, fullName, items, address, notes }: OrderRequest = await request.json();

    if (!phone || !email || !fullName || !items || items.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Datos incompletos para crear el pedido',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 1. Buscar o crear perfil del cliente
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .limit(1);

    let customerId: string;

    if (existingProfile && existingProfile.length > 0) {
      customerId = existingProfile[0].id;
    } else {
      // Crear perfil si no existe
      const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            full_name: fullName,
            phone,
            email,
            address: address || null,
            role: 'cliente',
          },
        ])
        .select('id');

      if (profileError) throw profileError;
      customerId = newProfile[0].id;
    }

    // 2. Obtener precios de productos
    const productIds = items.map((item) => item.productId);
    const { data: products, error: productError } = await supabase
      .from('products')
      .select('id, price')
      .in('id', productIds);

    if (productError) throw productError;

    const priceMap = new Map(products.map((p: any) => [p.id, p.price]));

    // 3. Calcular total
    const totalPrice = items.reduce((sum, item) => {
      const price = priceMap.get(item.productId) || 0;
      return sum + price * item.quantity;
    }, 0);

    // 4. Crear orden
    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          customer_id: customerId,
          status: 'pendiente',
          total_price: totalPrice,
          notes: notes || null,
        },
      ])
      .select('id');

    if (orderError) throw orderError;

    const orderId = newOrder[0].id;

    // 5. Crear items de la orden
    const orderItems = items.map((item) => ({
      order_id: orderId,
      product_id: item.productId,
      quantity: item.quantity,
      price: priceMap.get(item.productId),
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

    if (itemsError) throw itemsError;

    return new Response(
      JSON.stringify({
        success: true,
        order: {
          id: orderId,
          customerId,
          totalPrice,
          status: 'pendiente',
          items,
        },
        message: 'Pedido creado exitosamente. Pronto nos pondremos en contacto.',
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error creating order:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
