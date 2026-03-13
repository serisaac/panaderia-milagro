import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const token = body.token;
    const refreshToken = body.refresh_token;

    if (!token) {
      return new Response(
        JSON.stringify({ success: false, error: 'No token provided' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Establecer las cookies con duración explícita
    cookies.set('sb-access-token', token, {
      path: '/',
      maxAge: 24 * 60 * 60,
      sameSite: 'lax'
    });

    if (refreshToken) {
      cookies.set('sb-refresh-token', refreshToken, {
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
        sameSite: 'lax'
      });
    }

    console.log('[/api/auth/sync] Tokens synced from localStorage to cookies');

    return new Response(
      JSON.stringify({ success: true, message: 'Tokens synced' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[/api/auth/sync] Error:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'Sync failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
