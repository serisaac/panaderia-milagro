import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const accessToken = cookies.get('sb-access-token')?.value;

    if (!accessToken) {
      return new Response(
        JSON.stringify({ valid: false, error: 'No access token found in cookies' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Decodificar JWT
    const parts = accessToken.split('.');
    if (parts.length !== 3) {
      return new Response(
        JSON.stringify({ valid: false, error: 'Invalid token format' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const payload = JSON.parse(atob(parts[1]));
    const userId = payload.sub;

    if (!userId) {
      return new Response(
        JSON.stringify({ valid: false, error: 'No user ID in token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ 
        valid: true, 
        userId,
        exp: payload.exp,
        iat: payload.iat
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[/api/auth/validate] Error:', err);
    return new Response(
      JSON.stringify({ valid: false, error: 'Token validation failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
