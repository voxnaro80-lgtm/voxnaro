import { Link } from 'react-router-dom'
import { ROUTES } from '../lib/routes'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[720px] px-5 py-16">
      <h1 className="font-display text-4xl font-bold">Page not found</h1>
      <Link className="mt-4 inline-block underline" to={ROUTES.shop}>Browse the shop</Link>
    </section>
  )
}
