// src/pages/api/set-session.ts
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const { access_token, refresh_token } = await request.json();

    if (!access_token || !refresh_token) {
      return new Response(JSON.stringify({ error: 'Tokens requeridos' }), { status: 400 });
    }

    // Setear cookies DESDE EL SERVIDOR — esto sí funciona en Vercel
    cookies.set('sb-access-token', access_token, {
      path: '/',
      maxAge: 60 * 60 * 24,        // 1 día
      httpOnly: false,              // false para que JS también pueda leerla
      secure: true,                 // siempre true en Vercel (HTTPS)
      sameSite: 'lax',
    });

    cookies.set('sb-refresh-token', refresh_token, {
      path: '/',
      maxAge: 60 * 60 * 24 * 7,    // 7 días
      httpOnly: false,
      secure: true,
      sameSite: 'lax',
    });

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ error: 'Error interno' }), { status: 500 });
  }
};