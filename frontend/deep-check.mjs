/**
 * Deep check: bundle the whole app and find ALL errors.
 */
import { build } from 'esbuild'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const frontendDir = dirname(fileURLToPath(import.meta.url))

try {
  const result = await build({
    entryPoints: [frontendDir + '/src/main.jsx'],
    bundle: true,
    write: false,
    outdir: frontendDir + '/.deep-check-output',
    loader: {
      '.svg': 'file',
      '.avif': 'file',
    },
    publicPath: '/',
    format: 'esm',
    jsx: 'automatic',
    platform: 'browser',
    logLevel: 'silent',
    external: ['bootstrap', 'bootstrap-icons', '/img/*'],
    define: {
      'import.meta.env.VITE_GEMINI_API_KEY': '""',
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
      'import.meta.env.MODE': '"production"',
      'import.meta.env.VITE_SUPABASE_URL': '""',
      'import.meta.env.VITE_SUPABASE_ANON_KEY': '""',
    },
  })
  console.log('✓ Full bundle OK — no errors')
  if (result.warnings.length > 0) {
    console.log('Warnings:')
    result.warnings.forEach(w => console.log(' ', w.text, w.location?.file + ':' + w.location?.line))
  }
} catch (err) {
  console.error('✗ Bundle ERRORS:')
  if (err.errors) {
    err.errors.slice(0, 20).forEach(e => {
      console.error(`  ${e.location?.file}:${e.location?.line} — ${e.text}`)
    })
  } else {
    console.error(err.message)
  }
  process.exit(1)
}
