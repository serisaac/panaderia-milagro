import { defineMiddleware } from 'astro:middleware'

const publicRoutes = [
  '/',
  '/auth/login',
  '/auth/register',
]

const protectedButValidatedInternallyRoutes = [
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
]

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url

  if (publicRoutes.includes(pathname)) {
    return next()
  }

  const isProtectedButValidated = protectedButValidatedInternallyRoutes.some(
    route => pathname === route || pathname.startsWith(route + '/')
  )

  if (isProtectedButValidated) {
    return next()
  }

  const accessToken = context.cookies.get('sb-access-token')?.value

  if (!accessToken) {
    return context.redirect('/auth/login')
  }

  return next()
})