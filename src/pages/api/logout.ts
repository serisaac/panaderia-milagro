import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ cookies }) => {
  try {
    // Borrar cookies desde el servidor
    cookies.delete('sb-access-token', { path: '/' });
    cookies.delete('sb-refresh-token', { path: '/' });

    // Borrar localStorage fallback
    // (nota: no podemos acceder a localStorage desde el servidor,
    // pero el cliente lo hará cuando redirija)

    console.log('[/api/logout] Cookies cleared');

    return new Response(
      JSON.stringify({ success: true, message: 'Logged out successfully' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (err) {
    console.error('[/api/logout] Error:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'Logout failed' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};
