export const STOREFRONT_HEADER = 'X-Voxnaro-Storefront'

/** Keep document navigations and cross-origin requests off the storefront API routes. */
export function storefrontDenial(request: Request): Response | undefined {
  const { headers } = request
  const mode = headers.get('sec-fetch-mode')
  const site = headers.get('sec-fetch-site')
  const dest = headers.get('sec-fetch-dest')
  if (headers.get(STOREFRONT_HEADER) === '1' &&
    (mode === null || mode === 'cors' || mode === 'same-origin') &&
    (site === null || site === 'same-origin') &&
    (dest === null || dest === 'empty')) return

  return new Response('Open the storefront to use this endpoint.', {
    status: 403,
    headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' },
  })
}
