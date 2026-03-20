// Centralizar configuración de Supabase y evitar hardcoding
export const getSupabaseConfig = () => {
  const url = import.meta.env.PUBLIC_SUPABASE_URL as string || 'https://qjxhmgbumghawwdjtvmd.supabase.co';
  const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqeGhtZ2J1bWdoYXd3ZGp0dm1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNTk4MjQsImV4cCI6MjA4NzYzNTgyNH0.ibCdXcMJKvy_wEOMbvnCD5Sucf9CjdFGsqSOkPClODI';
  return { url, anonKey };
};

// Cache para evitar crear múltiples instancias
let cachedConfig: ReturnType<typeof getSupabaseConfig> | null = null;

export const getCachedSupabaseConfig = () => {
  if (!cachedConfig) {
    cachedConfig = getSupabaseConfig();
  }
  return cachedConfig;
};
