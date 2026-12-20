import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'

// Firebase Auth is large (~150 KB). It loads in the background after the page has painted,
// so shoppers see the store immediately; the signed-in state appears a moment later.
type FirebaseAuth = typeof import('firebase/auth') & { auth: import('firebase/auth').Auth }
let firebasePromise: Promise<FirebaseAuth> | null = null
// eslint-disable-next-line react-refresh/only-export-components
export function loadFirebaseAuth(): Promise<FirebaseAuth> {
  return (firebasePromise ??= Promise.all([import('firebase/auth'), import('./firebase')]).then(([mod, { auth }]) => ({ ...mod, auth })))
}

/** ID token of the signed-in customer (sent with checkout), or undefined. */
// eslint-disable-next-line react-refresh/only-export-components
export async function currentIdToken(): Promise<string | undefined> {
  const { auth } = await loadFirebaseAuth()
  await auth.authStateReady()
  return auth.currentUser?.getIdToken(true)
}

type AuthCtx = {
  user: User | null
  loading: boolean
  /** Increments when mutable user profile fields (e.g. displayName) are updated in place. */
  profileRevision: number
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<User>
  signInWithEmail: (email: string, password: string) => Promise<User>
  signInWithGoogle: () => Promise<User>
  updateDisplayName: (displayName: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  sendVerification: () => Promise<void>
  logout: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

// eslint-disable-next-line react-refresh/only-export-components
export function formatAuthError(err: unknown): string {
  const code = err && typeof err === 'object' && 'code' in err && typeof err.code === 'string' ? err.code : null
  if (code) {
    switch (code) {
      case 'auth/email-already-in-use':
        return 'Could not create an account. Try signing in or resetting your password.'
      case 'auth/invalid-email':
        return 'Please enter a valid email address.'
      case 'auth/weak-password':
        return 'Choose a stronger password that meets the account password policy.'
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.'
      case 'auth/user-disabled':
        return 'This account has been disabled.'
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.'
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.'
      case 'auth/cancelled-popup-request':
        return 'Sign-in request was cancelled. Please try again.'
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Allow popups for this site and retry.'
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Authentication settings.'
      case 'auth/operation-not-allowed':
        return 'This sign-in provider is not enabled in Firebase Authentication.'
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.'
      default:
        return 'Authentication failed. Please try again.'
    }
  }
  if (err instanceof Error) return err.message
  return 'Authentication failed. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileRevision, setProfileRevision] = useState(0)

  useEffect(() => {
    let unsub: (() => void) | undefined
    let cancelled = false
    const start = () =>
      loadFirebaseAuth()
        .then(({ auth, onAuthStateChanged }) => {
          if (cancelled) return
          unsub = onAuthStateChanged(auth, (nextUser) => {
            setUser(nextUser)
            setLoading(false)
          })
        })
        .catch((e) => {
          console.error('[auth] could not load Firebase Auth', e)
          if (!cancelled) setLoading(false)
        })
    // Start once the browser is idle after the first paint (Safari has no requestIdleCallback).
    const ric = 'requestIdleCallback' in window
    const handle = ric ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 300)
    return () => {
      cancelled = true
      if (ric) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
      unsub?.()
    }
  }, [])

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,
      profileRevision,
      signUpWithEmail: async (email, password, displayName) => {
        const { auth, createUserWithEmailAndPassword, updateProfile } = await loadFirebaseAuth()
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
        const trimmedName = displayName?.trim()
        if (trimmedName) {
          await updateProfile(cred.user, { displayName: trimmedName })
          await cred.user.reload()
          setUser(auth.currentUser)
          setProfileRevision((r) => r + 1)
        }
        return auth.currentUser ?? cred.user
      },
      signInWithEmail: async (email, password) => {
        const { auth, signInWithEmailAndPassword } = await loadFirebaseAuth()
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
        return cred.user
      },
      signInWithGoogle: async () => {
        const { auth, GoogleAuthProvider, signInWithPopup } = await loadFirebaseAuth()
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        const cred = await signInWithPopup(auth, provider)
        return cred.user
      },
      updateDisplayName: async (displayName) => {
        const { auth, updateProfile } = await loadFirebaseAuth()
        if (!auth.currentUser) throw new Error('No authenticated user.')
        await updateProfile(auth.currentUser, { displayName: displayName.trim() })
        await auth.currentUser.reload()
        setUser(auth.currentUser)
        setProfileRevision((r) => r + 1)
      },
      resetPassword: async (email) => {
        const { auth, sendPasswordResetEmail } = await loadFirebaseAuth()
        await sendPasswordResetEmail(auth, email.trim())
      },
      sendVerification: async () => {
        const { auth, sendEmailVerification } = await loadFirebaseAuth()
        if (auth.currentUser) await sendEmailVerification(auth.currentUser)
      },
      logout: async () => {
        const { auth, signOut } = await loadFirebaseAuth()
        await signOut(auth)
      },
    }),
    [user, loading, profileRevision],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}
