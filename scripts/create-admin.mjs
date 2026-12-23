// Creates (or updates) a Stockroom admin login and grants it admin access.
//
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node --env-file=.env scripts/create-admin.mjs
//
// Needs FIREBASE_SERVICE_ACCOUNT and VITE_FIREBASE_PROJECT_ID (from .env), or the Firebase
// emulators (FIREBASE_AUTH_EMULATOR_HOST). The password is never stored in the repository.
// Access is the custom claim admin: true on that account; /api/admin checks it on every request.
// To remove access: ADMIN_EMAIL=... node --env-file=.env scripts/create-admin.mjs --revoke
import { cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
const revoke = process.argv.includes('--revoke')
const projectId = process.env.VITE_FIREBASE_PROJECT_ID?.trim()

if (!email || !projectId || (!revoke && !password)) {
  console.error('Set ADMIN_EMAIL, ADMIN_PASSWORD and VITE_FIREBASE_PROJECT_ID (see the comment at the top of this file).')
  process.exit(1)
}
if (!revoke && password.length < 8) {
  console.error('Use a password of at least 8 characters.')
  process.exit(1)
}

const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim()
const app = process.env.FIREBASE_AUTH_EMULATOR_HOST
  ? initializeApp({ projectId })
  : raw
    ? initializeApp({ credential: cert(JSON.parse(raw)), projectId })
    : null
if (!app) {
  console.error('FIREBASE_SERVICE_ACCOUNT is not set.')
  process.exit(1)
}
const auth = getAuth(app)

let user = await auth.getUserByEmail(email).catch((e) => (e.code === 'auth/user-not-found' ? null : Promise.reject(e)))
if (revoke) {
  if (user) {
    await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: false })
    await auth.revokeRefreshTokens(user.uid)
  }
  console.log(user ? `Admin access removed from ${email}.` : `No account for ${email}.`)
  process.exit(0)
}

if (user) {
  user = await auth.updateUser(user.uid, { password, disabled: false })
  console.log(`Updated the password for ${email}.`)
} else {
  user = await auth.createUser({ email, password, displayName: 'VOXNARO Admin' })
  console.log(`Created ${email}.`)
}
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true })
// Sign out existing sessions so the new access and password apply everywhere.
await auth.revokeRefreshTokens(user.uid)
console.log(`${email} now has Stockroom access at /admin.`)
