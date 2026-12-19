import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { auth } from './firebase'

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
  logout: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

// eslint-disable-next-line react-refresh/only-export-components
export function formatAuthError(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try logging in instead.'
      case 'auth/invalid-email':
        return 'Please enter a valid email address.'
      case 'auth/weak-password':
        return 'Password must be at least 6 characters long.'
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
        return err.message || 'Authentication failed. Please try again.'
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
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
    })
    return unsub
  }, [])

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,
      profileRevision,
      signUpWithEmail: async (email, password, displayName) => {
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
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
        return cred.user
      },
      signInWithGoogle: async () => {
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        const cred = await signInWithPopup(auth, provider)
        return cred.user
      },
      updateDisplayName: async (displayName) => {
        if (!auth.currentUser) throw new Error('No authenticated user.')
        await updateProfile(auth.currentUser, { displayName: displayName.trim() })
        await auth.currentUser.reload()
        setUser(auth.currentUser)
        setProfileRevision((r) => r + 1)
      },
      resetPassword: async (email) => {
        await sendPasswordResetEmail(auth, email.trim())
      },
      logout: async () => {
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
