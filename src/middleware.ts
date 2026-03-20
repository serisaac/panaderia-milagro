import { defineMiddleware } from 'astro:middleware'

// Rutas públicas - sin verificación de token
const publicRoutesSet = new Set([
  '/',
  '/auth/login',
  '/auth/register',
  '/api/set-session',
  '/api/logout', // Permite logout sin token
])

const protectedRoutesSet = new Set([
  '/tienda',
  '/tienda/index',
  '/tienda/perfil',
  '/tienda/pedidos',
  '/tienda/entregas',
  '/empleado',
  '/empleado/index',
  '/empleado/empleadoIndex',
  '/empleado/empleadoEntregas',
  '/dashboard',
])

export const onRequest = defineMiddleware((context, next) => {
  const { pathname } = context.url

  // Rutas públicas y APIs — sin verificación
  if (publicRoutesSet.has(pathname)) {
    return next()
  }

  // Todas las rutas /api/* son públicas por defecto
  if (pathname.startsWith('/api/')) {
    return next()
  }

  // Rutas protegidas validadas internamente
  if (protectedRoutesSet.has(pathname) || Array.from(protectedRoutesSet).some(route => pathname.startsWith(route + '/'))) {
    return next()
  }

  // Verificar token para otras rutas
  const accessToken = context.cookies.get('sb-access-token')?.value

  if (!accessToken) {
    return context.redirect('/auth/login')
  }

  return next()
})