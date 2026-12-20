import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Firebase web config is public by design (it ships in every page's JavaScript; access is controlled by
// Firebase security rules, not by hiding these values). The defaults below keep the site working on hosts
// where the VITE_FIREBASE_* variables were not set, e.g. a fresh Vercel project. Env values win when present.
const env = import.meta.env
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyBkzj0hHil7PQbobbWJQsRDR0UqGzdA-sA',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'voxnara-ecac7.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'voxnara-ecac7',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'voxnara-ecac7.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '313903671424',
  appId: env.VITE_FIREBASE_APP_ID || '1:313903671424:web:0d4660a33385a049765e65',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || 'G-T9BDYQWH7D',
}

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)
const auth = getAuth(app)

export { app, auth }
