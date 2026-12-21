import { STOREFRONT_HEADER } from '../../server/storefront-request'

export function storefrontFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set(STOREFRONT_HEADER, '1')
  return fetch(path, { ...init, headers, mode: 'same-origin' })
}
