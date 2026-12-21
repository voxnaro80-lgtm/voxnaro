import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// jwks-rsa 4.1 uses require() to load ESM-only jose. Vercel disables require(ESM).
// The key conversion and Passport integration both support asynchronous results.
const require = createRequire(import.meta.url)
const fromFirebase = createRequire(require.resolve('firebase-admin/auth'))
const manifest = fromFirebase.resolve('jwks-rsa/package.json')
const commonJsLoad = /^const jose = require\('jose'\);\r?\n/m

const { version } = JSON.parse(readFileSync(manifest, 'utf8'))
const patches = [
  {
    file: 'utils.js',
    entry: 'async function retrieveSigningKeys(jwks) {',
    replacement: [
      'async function retrieveSigningKeys(jwks) {',
      "  const jose = await import('jose');",
    ],
  },
  {
    file: join('integrations', 'passport.js'),
    entry: '  return function secretProvider(req, rawJwtToken, cb) {',
    replacement: [
      '  return async function secretProvider(req, rawJwtToken, cb) {',
      '    let jose;',
      '    try {',
      "      jose = await import('jose');",
      '    } catch (err) {',
      '      return cb(err, null);',
      '    }',
    ],
  },
]

for (const { file, entry, replacement } of patches) {
  const path = join(dirname(manifest), 'src', file)
  const source = readFileSync(path, 'utf8')
  if (!commonJsLoad.test(source)) continue
  if (version !== '4.1.0' || !source.includes(entry)) {
    throw new Error('Review the Firebase jwks-rsa compatibility patch for the installed dependency.')
  }

  const newline = source.includes('\r\n') ? '\r\n' : '\n'
  writeFileSync(path, source.replace(commonJsLoad, '').replace(entry, replacement.join(newline)))
}
