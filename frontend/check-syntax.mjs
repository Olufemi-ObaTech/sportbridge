/**
 * Quick syntax checker — runs esbuild on each source file and reports errors.
 * Run with: node check-syntax.mjs
 */
import { build } from 'esbuild'
import { readdirSync } from 'fs'
import { join } from 'path'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const frontendDir = dirname(fileURLToPath(import.meta.url))
const srcDir = join(frontendDir, 'src')
const files = readdirSync(srcDir)
  .filter(f => f.endsWith('.jsx') || f.endsWith('.js'))
  .map(f => join(srcDir, f))

// Also check lib files
const libFiles = readdirSync(join(frontendDir, 'src', 'lib'))
  .filter(f => f.endsWith('.js'))
  .map(f => join(frontendDir, 'src', 'lib', f))

const allFiles = [...files, ...libFiles]
let hasErrors = false

for (const file of allFiles) {
  try {
    await build({
      entryPoints: [file],
      bundle: false,
      write: false,
      logLevel: 'silent',
      jsx: 'automatic',
    })
    // console.log(`✓ ${file}`)
  } catch (err) {
    console.error(`✗ ERROR in ${file}:`)
    if (err.errors) {
      err.errors.forEach(e => {
        console.error(`  Line ${e.location?.line}: ${e.text}`)
      })
    } else {
      console.error(' ', err.message)
    }
    hasErrors = true
  }
}

if (!hasErrors) {
  console.log('✓ All files pass syntax check')
} else {
  console.log('\n✗ Syntax errors found above')
  process.exit(1)
}
