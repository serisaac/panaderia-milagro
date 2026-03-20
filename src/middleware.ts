import { defineMiddleware } from 'astro:middleware'

// Cache de rutas para evitar búsquedas repetidas
const publicRoutesSet = new Set([
  '/',
  '/auth/login',
  '/auth/register',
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

  // Rutas públicas - Sin verificación
  if (publicRoutesSet.has(pathname)) {
    return next()
  }

  // Rutas protegidas pero validadas internamente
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