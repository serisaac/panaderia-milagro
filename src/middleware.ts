import { defineMiddleware } from 'astro:middleware'

const publicRoutes = [
  '/',
  '/auth/login',
  '/auth/register',
]

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url

  if (publicRoutes.includes(pathname)) {
    return next()
  }

  const accessToken = context.cookies.get('sb-access-token')?.value

  if (!accessToken) {
    return context.redirect('/auth/login')
  }

  return next()
})