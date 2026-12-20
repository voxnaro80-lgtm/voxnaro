import { getApps, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

const env = import.meta.env
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}

if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.authDomain) {
  throw new Error('Firebase Authentication is not configured.')
}
const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)
const auth = getAuth(app)
if (env.DEV && env.VITE_FIREBASE_AUTH_EMULATOR_URL && !auth.emulatorConfig) {
  connectAuthEmulator(auth, env.VITE_FIREBASE_AUTH_EMULATOR_URL)
}

export { app, auth }
