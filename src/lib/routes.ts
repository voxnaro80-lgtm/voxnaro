// Single source of truth for page URLs. Use with <Link to={...}>.
export const ROUTES = {
  home: '/',
  shop: '/shop',
  product: (slug: string) => `/product/${slug}`,
  hoodie: '/product/c-03-kinetic-hoodie',
  bag: '/bag',
  checkoutSuccess: '/checkout/success',
  about: '/about',
  admin: '/admin',
  auth: '/auth',
  login: '/login',
  signup: '/signup',
  profile: '/profile',
} as const
