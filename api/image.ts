// GET /api/image?id=<sha1> — a product photo uploaded through the Stockroom.
// The id is the hash of the bytes, so a URL always means the same picture: browsers and the
// Vercel CDN keep it for a year and Firestore is read about once per photo per CDN region.
import { firestore } from '../server/runtime.js'

const notFound = () => new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=60' } })

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id') ?? ''
  if (!/^[a-f0-9]{40}$/.test(id)) return notFound()
  try {
    const doc = await firestore().collection('productImages').doc(id).get()
    const data = doc.get('data') as Buffer | Uint8Array | undefined
    const type = doc.get('contentType')
    if (!data || typeof type !== 'string' || !type.startsWith('image/')) return notFound()
    return new Response(new Uint8Array(data), {
      headers: {
        'content-type': type,
        'cache-control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    })
  } catch (e) {
    console.error('image lookup failed', e instanceof Error ? e.name : 'Unknown error')
    return new Response('Unavailable', { status: 503, headers: { 'cache-control': 'no-store' } })
  }
}
