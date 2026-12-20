import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatAuthError, useAuth } from '../lib/auth'
import { fetchOrderHistory, type OrderHistoryItem } from '../lib/checkout'
import { ROUTES } from '../lib/routes'

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono11 = 'font-mono text-[11px] leading-[14px] tracking-[0.66px] uppercase'

function providerLabel(id: string): string {
  switch (id) {
    case 'google.com':
      return 'GOOGLE ACCOUNT'
    case 'password':
      return 'EMAIL & PASSWORD'
    default:
      return id.toUpperCase()
  }
}

export default function Profile() {
  const { user, loading, updateDisplayName, logout } = useAuth()
  const navigate = useNavigate()

  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const nameFieldId = useId()

  useEffect(() => {
    document.title = 'VOXNARO — Member Profile'
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      navigate(ROUTES.auth, { replace: true, state: { from: ROUTES.profile } })
    }
  }, [loading, user, navigate])

  if (loading || !user) {
    return (
      <div className="bg-[#fcfaec] min-h-[calc(100vh-112px)] flex items-center justify-center px-[16px]">
        <div className="border border-[#dcdacd] bg-[#f6f4e6] px-[24px] py-[18px] font-mono text-[11px] tracking-[0.66px] uppercase text-[#0a0d0b]">
          VERIFYING SESSION...
        </div>
      </div>
    )
  }

  const displayName = user.displayName?.trim() || 'VOXNARO MEMBER'
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'VX'
  const providers = user.providerData.map((p) => providerLabel(p.providerId))

  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    setFeedback(null)
    if (!nameInput.trim()) {
      setFeedback({ type: 'err', text: 'Display name cannot be empty.' })
      return
    }
    setSaving(true)
    try {
      await updateDisplayName(nameInput)
      setEditing(false)
      setFeedback({ type: 'ok', text: 'Profile display name updated.' })
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await logout()
      navigate(ROUTES.auth, { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="bg-[#fcfaec] min-h-[calc(100vh-112px)]">
      {/* Top status bar */}
      <div className="bg-[#f6f4e6] border-b border-[#dcdacd]">
        <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] min-h-[48px] py-[10px] flex flex-wrap items-center justify-between gap-[8px]">
          <div className="flex items-center gap-[8px]">
            <span className="size-[8px] bg-[#4f644f]" />
            <span className={`${mono11} font-bold text-[#0a0d0b]`}>
              MEMBER PROFILE // AUTHENTICATED SESSION
            </span>
          </div>
          <span className={`${mono9} text-[#444845]`}>
            UID: <b className="text-[#0a0d0b]">{user.uid.slice(0, 12)}...</b>
          </span>
        </div>
      </div>

      <div className="max-w-[1040px] mx-auto px-[16px] lg:px-[32px] py-[32px] lg:py-[48px]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-[16px] pb-[24px] border-b border-[#dcdacd]">
          <div>
            <span className={`${mono9} font-bold inline-flex items-center h-[18px] px-[6px] bg-[#0a0d0b] text-[#fcfaec]`}>
              ACCOUNT DOSSIER
            </span>
            <h1 className="mt-[8px] font-display font-bold text-[28px] leading-[34px] lg:text-[36px] lg:leading-[40px] tracking-[-0.025em] text-[#0a0d0b] uppercase">
              {displayName}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="min-h-[44px] px-[20px] bg-[#0a0d0b] hover:bg-[#202321] disabled:opacity-60 text-[#fcfaec] font-mono font-bold text-[11px] tracking-[0.72px] uppercase self-start sm:self-auto"
          >
            {signingOut ? 'SIGNING OUT...' : 'SIGN OUT'}
          </button>
        </div>

        {feedback && (
          <div
            role={feedback.type === 'err' ? 'alert' : 'status'}
            aria-live="polite"
            className={`mt-[20px] px-[14px] py-[12px] font-sans text-[13px] leading-[18px] ${
              feedback.type === 'err'
                ? 'bg-[#411400] text-[#ffdbcd]'
                : 'bg-[#202321] text-[#d2e9ce]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="mt-[28px] grid grid-cols-1 md:grid-cols-12 gap-[24px]">
          {/* Identity card */}
          <section className="md:col-span-5 bg-[#f6f4e6] border border-[#dcdacd] p-[24px] flex flex-col gap-[20px]">
            <div className="flex items-center gap-[16px]">
              {user.photoURL ? (
                <img loading="lazy" decoding="async"
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="size-[64px] rounded-full object-cover border border-[#0a0d0b]"
                />
              ) : (
                <div className="size-[64px] rounded-full bg-[#0a0d0b] text-[#fcfaec] flex items-center justify-center font-display font-bold text-[22px]">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display font-bold text-[18px] leading-[22px] text-[#0a0d0b] truncate">
                  {displayName}
                </p>
                <p className="font-mono text-[11px] leading-[16px] text-[#444845] truncate mt-[2px]">
                  {user.email ?? 'No email'}
                </p>
                <span
                  className={`mt-[6px] inline-flex items-center px-[6px] py-[2px] ${mono9} font-bold ${
                    user.emailVerified
                      ? 'bg-[#d2e9ce] text-[#0a0d0b]'
                      : 'bg-[#ebe8db] text-[#444845]'
                  }`}
                >
                  {user.emailVerified ? 'EMAIL VERIFIED' : 'EMAIL UNVERIFIED'}
                </span>
              </div>
            </div>

            {editing ? (
              <form onSubmit={saveName} className="flex flex-col gap-[10px] pt-[8px] border-t border-[#dcdacd]">
                <label htmlFor={nameFieldId} className={`${mono9} font-bold text-[#0a0d0b]`}>
                  DISPLAY NAME
                </label>
                <input
                  id={nameFieldId}
                  name="displayName"
                  type="text"
                  autoComplete="name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full min-h-[44px] px-[12px] bg-[#fcfaec] border border-[#0a0d0b] font-sans text-[16px] text-[#0a0d0b] outline-none"
                />
                <div className="flex gap-[8px]">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`min-h-[40px] px-[14px] bg-[#0a0d0b] text-[#fcfaec] ${mono9} font-bold`}
                  >
                    {saving ? 'SAVING...' : 'SAVE NAME'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false)
                      setNameInput(user.displayName ?? '')
                    }}
                    className={`min-h-[40px] px-[14px] border border-[#c4c7c3] text-[#0a0d0b] ${mono9} font-bold`}
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setNameInput(user.displayName ?? '')
                  setEditing(true)
                }}
                className={`min-h-[40px] px-[14px] border border-[#0a0d0b] bg-[#fcfaec] hover:bg-[#ebe8db] text-[#0a0d0b] ${mono9} font-bold self-start`}
              >
                EDIT DISPLAY NAME
              </button>
            )}
          </section>

          {/* Account metadata */}
          <section className="md:col-span-7 bg-[#fcfaec] border border-[#0a0d0b] shadow-[4px_4px_0px_0px_#ffb596] p-[24px] flex flex-col justify-between gap-[20px]">
            <div>
              <h2 className={`${mono11} font-bold text-[#0a0d0b] pb-[12px] border-b border-[#dcdacd]`}>
                SESSION TELEMETRY
              </h2>
              <dl className="mt-[16px] grid grid-cols-1 sm:grid-cols-2 gap-[16px]">
                <div>
                  <dt className={`${mono9} text-[#747875]`}>FIREBASE USER ID</dt>
                  <dd className="mt-[4px] font-mono text-[12px] leading-[18px] text-[#0a0d0b] break-all">
                    {user.uid}
                  </dd>
                </div>
                <div>
                  <dt className={`${mono9} text-[#747875]`}>SIGN-IN PROVIDERS</dt>
                  <dd className="mt-[4px] flex flex-wrap gap-[6px]">
                    {providers.map((p) => (
                      <span
                        key={p}
                        className={`px-[6px] py-[2px] bg-[#202321] text-[#fcfaec] ${mono9} font-bold`}
                      >
                        {p}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className={`${mono9} text-[#747875]`}>ACCOUNT CREATED</dt>
                  <dd className="mt-[4px] font-mono text-[11px] leading-[16px] text-[#0a0d0b]">
                    {user.metadata.creationTime ?? 'Unavailable'}
                  </dd>
                </div>
                <div>
                  <dt className={`${mono9} text-[#747875]`}>LAST SIGN IN</dt>
                  <dd className="mt-[4px] font-mono text-[11px] leading-[16px] text-[#0a0d0b]">
                    {user.metadata.lastSignInTime ?? 'Unavailable'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-[16px] border-t border-[#dcdacd] flex flex-wrap gap-[12px]">
              <Link
                to={ROUTES.shop}
                className={`min-h-[40px] px-[16px] inline-flex items-center bg-[#f6f4e6] border border-[#dcdacd] hover:border-[#0a0d0b] text-[#0a0d0b] ${mono9} font-bold`}
              >
                BROWSE SHOP
              </Link>
              <Link
                to={ROUTES.bag}
                className={`min-h-[40px] px-[16px] inline-flex items-center bg-[#f6f4e6] border border-[#dcdacd] hover:border-[#0a0d0b] text-[#0a0d0b] ${mono9} font-bold`}
              >
                DISPATCH BAG
              </Link>
            </div>
            <OrderHistory key={user.uid} />
          </section>
        </div>
      </div>
    </div>
  )
}

const orderLabels = {
  paid: 'Paid', awaiting_payment: 'Payment pending', payment_failed: 'Payment failed', expired: 'Checkout expired',
} as const

function OrderHistory() {
  const [orders, setOrders] = useState<OrderHistoryItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetchOrderHistory(controller.signal)
      .then((rows) => { if (!controller.signal.aborted) setOrders(rows) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [retry])

  return (
    <section className="border-t border-[#dcdacd] pt-4">
      <h2 className="font-display font-bold text-lg">Recent orders</h2>
      {failed ? (
        <button type="button" className="underline" onClick={() => { setFailed(false); setRetry((n) => n + 1) }}>
          Orders could not be loaded. Retry
        </button>
      ) : orders === null ? <p role="status">Loading orders…</p> : orders.length === 0 ? <p>No orders yet.</p> : (
        <ul>
          {orders.map((order) => (
            <li key={order.sessionId} className="flex flex-wrap gap-x-4 border-b border-[#dcdacd] py-2">
              <Link className="underline" to={`${ROUTES.checkoutSuccess}?session_id=${encodeURIComponent(order.sessionId)}`}>
                #{order.reference}
              </Link>
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              <span>{order.amountRefunded > 0 ? 'Refund recorded' : orderLabels[order.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
