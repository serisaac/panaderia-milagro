// Centralizar queries y operaciones de Supabase para evitar duplicación
import { createClient } from '@supabase/supabase-js';
import { getCachedSupabaseConfig } from './config';

const { url, anonKey } = getCachedSupabaseConfig();

// Helper para verificar si un usuario es admin/empleado rapidamente
export async function isAdminOrEmployee(supabase: ReturnType<typeof createClient>, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle();
  
  const role = (data as any)?.role ?? 'cliente';
  return role === 'admin' || role === 'empleado';
}

// Helper para obtener datos de perfil
export async function getUserProfile(supabase: ReturnType<typeof createClient>, userId: string) {
  return supabase
    .from('profiles')
    .select('full_name, role, phone, address')
    .eq('id', userId)
    .maybeSingle();
}

// Helper para obtener órdenes del cliente
export async function getCustomerOrders(supabase: ReturnType<typeof createClient>, customerId: string, limit = 5) {
  return supabase
    .from('orders')
    .select('id,status,created_at')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })
    .limit(limit);
}

// Helper para contar órdenes pendientes
export async function getPendingOrdersCount(supabase: ReturnType<typeof createClient>, customerId: string) {
  const { data } = await getCustomerOrders(supabase, customerId, 100);
  return (data ?? []).filter((o: any) => o.status === 'pendiente' || o.status === 'preparando').length;
}

// Helper para obtener productos disponibles
export async function getAvailableProducts(supabase: ReturnType<typeof createClient>) {
  return supabase
    .from('products')
    .select('id,name,description,price,image_url,category_id')
    .eq('is_available', true)
    .order('name');
}

// Helper para obtener categorías
export async function getCategories(supabase: ReturnType<typeof createClient>) {
  return supabase
    .from('categories')
    .select('id,name')
    .order('name');
}

// Helper para obtener productos con categorías en una sola operación
export async function getProductsWithCategories(supabase: ReturnType<typeof createClient>) {
  const [productsResult, categoriesResult] = await Promise.all([
    getAvailableProducts(supabase),
    getCategories(supabase)
  ]);

  const catMap = new Map((categoriesResult.data ?? []).map((c: any) => [c.id, c]));
  const products = (productsResult.data ?? []).map((p: any) => ({ 
    ...p, 
    category: catMap.get(p.category_id) 
  }));

  return {
    products,
    categories: categoriesResult.data ?? []
  };
}
