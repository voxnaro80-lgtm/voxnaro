import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { formatAuthError, useAuth } from '../lib/auth'
import { ROUTES } from '../lib/routes'

type Mode = 'login' | 'signup'

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono11 = 'font-mono text-[11px] leading-[14px] tracking-[0.66px] uppercase'
const inputCls =
  'w-full min-h-[48px] px-[14px] bg-[#f6f4e6] border border-[#dcdacd] text-[#0a0d0b] font-sans text-[16px] leading-[24px] placeholder:text-[#747875] outline-none focus-visible:ring-2 focus-visible:ring-[#0a0d0b] focus-visible:border-[#0a0d0b]'

export default function Auth({ initialMode }: { initialMode?: Mode }) {
  const { user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const derivedMode: Mode =
    initialMode ?? (location.pathname === ROUTES.signup ? 'signup' : 'login')
  const [mode, setMode] = useState<Mode>(derivedMode)
  const [prevDerivedMode, setPrevDerivedMode] = useState<Mode>(derivedMode)
  if (derivedMode !== prevDerivedMode) {
    setPrevDerivedMode(derivedMode)
    setMode(derivedMode)
  }

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const passwordHintId = useId()

  const from = (location.state as { from?: string } | null)?.from
  const redirectTo = from === ROUTES.bag || from?.startsWith(`${ROUTES.checkoutSuccess}?`) ? from : ROUTES.profile
  const minPasswordLength = mode === 'signup' ? 12 : undefined

  useEffect(() => {
    document.title = mode === 'signup' ? 'VOXNARO — Create Account' : 'VOXNARO — Sign In'
  }, [mode])

  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTo, { replace: true })
    }
  }, [loading, user, navigate, redirectTo])

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
    setNotice(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    if (minPasswordLength && password.length < minPasswordLength) {
      setError('Choose a password with at least 12 characters.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email, password, name)
      } else {
        await signInWithEmail(email, password)
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogle = async () => {
    setError(null)
    setNotice(null)
    setGoogleBusy(true)
    try {
      await signInWithGoogle()
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setGoogleBusy(false)
    }
  }

  const handleForgotPassword = async () => {
    setError(null)
    setNotice(null)
    if (!email.trim()) {
      setError('Enter your email address above first so we can send a reset link.')
      return
    }
    setSubmitting(true)
    try {
      await resetPassword(email)
      setNotice('If an account uses this email, you will receive a password reset link.')
    } catch (err) {
      setError(formatAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const busy = submitting || googleBusy

  return (
    <div className="bg-[#fcfaec] min-h-[calc(100vh-112px)]">
      {/* Top status bar */}
      <div className="bg-[#f6f4e6] border-b border-[#dcdacd]">
        <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] min-h-[48px] py-[10px] flex flex-wrap items-center justify-between gap-[8px]">
          <div className="flex items-center gap-[8px]">
            <span className="size-[8px] bg-[#0a0d0b]" />
            <span className={`${mono11} font-bold text-[#0a0d0b]`}>
              MEMBER ACCESS // AUTHENTICATION GATEWAY
            </span>
          </div>
          <span className={`${mono9} text-[#444845]`}>
            ENCRYPTED SESSION • FIREBASE LIVE AUTH
          </span>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] py-[32px] lg:py-[56px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] items-start">
          {/* Left editorial column */}
          <div className="lg:col-span-5 flex flex-col gap-[20px]">
            <div className="flex items-center gap-[8px]">
              <span className={`${mono9} font-bold h-[18px] px-[6px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>
                URBAN CURRENT 03
              </span>
              <span className={`${mono9} text-[#444845]`}>LIVE IDENTITY</span>
            </div>

            <h1 className="font-display font-bold text-[32px] leading-[36px] lg:text-[44px] lg:leading-[48px] tracking-[-0.03em] text-[#0a0d0b] uppercase">
              {mode === 'signup' ? 'CREATE YOUR VOXNARO PROFILE.' : 'SIGN IN TO YOUR VOXNARO PROFILE.'}
            </h1>

            <p className="font-sans text-[15px] leading-[22px] text-[#444845] max-w-[440px]">
              Access your dispatch profile with Google in one click, or register with your email and password to manage your identity across drops.
            </p>

            <div className="bg-[#f6f4e6] border border-[#dcdacd] p-[16px] flex flex-col gap-[10px]">
              <div className="flex items-center justify-between">
                <span className={`${mono9} font-bold text-[#0a0d0b]`}>SUPPORTED CREDENTIALS</span>
                <span className={`${mono9} text-[#4f644f] font-bold`}>ONLINE</span>
              </div>
              <ul className="flex flex-col gap-[6px] font-mono text-[11px] leading-[16px] text-[#444845]">
                <li className="flex items-center gap-[8px]">
                  <span className="size-[6px] bg-[#ffb596]" />
                  <span>GOOGLE ACCOUNT OAUTH 2.0</span>
                </li>
                <li className="flex items-center gap-[8px]">
                  <span className="size-[6px] bg-[#0a0d0b]" />
                  <span>EMAIL &amp; PASSWORD CREDENTIALS</span>
                </li>
              </ul>
            </div>

            <div className="pt-[4px]">
              <Link
                to={ROUTES.shop}
                className={`${mono11} inline-flex items-center gap-[6px] text-[#444845] hover:text-[#0a0d0b] underline underline-offset-4`}
              >
                ← RETURN TO CATALOG
              </Link>
            </div>
          </div>

          {/* Right auth card */}
          <div className="lg:col-span-7 lg:max-w-[540px] w-full lg:ml-auto">
            <div className="bg-[#fcfaec] border border-[#0a0d0b] shadow-[6px_6px_0px_0px_#ffb596] p-[20px] sm:p-[32px]">
              {/* Mode tabs */}
              <div className="grid grid-cols-2 border border-[#dcdacd] bg-[#f6f4e6] p-[4px] gap-[4px] mb-[24px]">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  aria-pressed={mode === 'login'}
                  className={`min-h-[44px] ${mono11} font-bold transition-colors ${
                    mode === 'login'
                      ? 'bg-[#0a0d0b] text-[#fcfaec]'
                      : 'text-[#444845] hover:text-[#0a0d0b]'
                  }`}
                >
                  LOG IN
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  aria-pressed={mode === 'signup'}
                  className={`min-h-[44px] ${mono11} font-bold transition-colors ${
                    mode === 'signup'
                      ? 'bg-[#0a0d0b] text-[#fcfaec]'
                      : 'text-[#444845] hover:text-[#0a0d0b]'
                  }`}
                >
                  SIGN UP
                </button>
              </div>

              {/* Google OAuth button */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="w-full min-h-[48px] px-[16px] bg-white border border-[#0a0d0b] hover:bg-[#f6f4e6] disabled:opacity-60 flex items-center justify-center gap-[10px] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span className={`${mono11} font-bold text-[#0a0d0b]`}>
                  {googleBusy ? 'CONNECTING GOOGLE...' : 'CONTINUE WITH GOOGLE'}
                </span>
              </button>

              <div className="my-[20px] flex items-center gap-[12px]">
                <span className="h-[1px] flex-1 bg-[#dcdacd]" />
                <span className={`${mono9} text-[#747875]`}>OR WITH EMAIL</span>
                <span className="h-[1px] flex-1 bg-[#dcdacd]" />
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-[16px] bg-[#411400] text-[#ffdbcd] px-[14px] py-[12px] font-sans text-[13px] leading-[18px]"
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-[16px] bg-[#202321] text-[#d2e9ce] px-[14px] py-[12px] font-sans text-[13px] leading-[18px]"
                >
                  {notice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
                {mode === 'signup' && (
                  <div className="flex flex-col gap-[6px]">
                    <label htmlFor={nameId} className={`${mono11} font-bold text-[#0a0d0b]`}>
                      FULL NAME <span className="text-[#747875] font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      id={nameId}
                      name="name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className={inputCls}
                    />
                  </div>
                )}

                <div className="flex flex-col gap-[6px]">
                  <label htmlFor={emailId} className={`${mono11} font-bold text-[#0a0d0b]`}>
                    EMAIL ADDRESS <span aria-hidden="true" className="text-[#411400]">*</span>
                  </label>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="you@example.com"
                    className={inputCls}
                  />
                </div>

                <div className="flex flex-col gap-[6px]">
                  <div className="flex items-center justify-between gap-[8px]">
                    <label htmlFor={passwordId} className={`${mono11} font-bold text-[#0a0d0b]`}>
                      PASSWORD <span aria-hidden="true" className="text-[#411400]">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-pressed={showPassword}
                      className={`${mono9} text-[#444845] hover:text-[#0a0d0b] underline underline-offset-2 py-[4px]`}
                    >
                      {showPassword ? 'HIDE PASSWORD' : 'SHOW PASSWORD'}
                    </button>
                  </div>
                  <input
                    id={passwordId}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    enterKeyHint="done"
                    minLength={minPasswordLength}
                    required
                    aria-describedby={passwordHintId}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder={mode === 'signup' ? 'At least 12 characters' : undefined}
                    className={inputCls}
                  />
                  <div className="flex items-center justify-between gap-[8px]">
                    <span id={passwordHintId} className={`${mono9} text-[#747875]`}>
                      {mode === 'signup' ? 'MINIMUM 12 CHARACTERS' : ''}
                    </span>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={busy}
                        className={`${mono9} text-[#444845] hover:text-[#0a0d0b] underline underline-offset-2 py-[4px]`}
                      >
                        FORGOT PASSWORD?
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-[4px] w-full min-h-[48px] bg-[#0a0d0b] hover:bg-[#202321] disabled:opacity-60 text-[#fcfaec] font-mono font-bold text-[11px] tracking-[0.88px] uppercase transition-colors"
                >
                  {submitting
                    ? mode === 'signup'
                      ? 'CREATING ACCOUNT...'
                      : 'SIGNING IN...'
                    : mode === 'signup'
                      ? 'CREATE ACCOUNT'
                      : 'SIGN IN'}
                </button>
              </form>

              <p className="mt-[18px] text-center font-mono text-[10px] tracking-[0.55px] uppercase text-[#444845]">
                {mode === 'signup' ? (
                  <>
                    ALREADY REGISTERED?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-bold text-[#0a0d0b] underline underline-offset-4"
                    >
                      LOG IN
                    </button>
                  </>
                ) : (
                  <>
                    NEW TO VOXNARO?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-bold text-[#0a0d0b] underline underline-offset-4"
                    >
                      CREATE AN ACCOUNT
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
