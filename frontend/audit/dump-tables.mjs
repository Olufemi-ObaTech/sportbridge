import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const REPO = dirname(ROOT)

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) {
      if (e === 'node_modules' || e === '.git') continue
      walk(p, out)
    } else if (e.endsWith('.sql')) out.push(p)
  }
  return out
}

const tables = new Map()
const tableFiles = new Map()
function normIdent(s) {
  let t = s.replace(/^"|"$/g, '').trim()
  if (t.includes('.')) t = t.split('.').pop()
  return t.toLowerCase()
}

for (const file of walk(join(REPO, 'supabase'))) {
  const sql = readFileSync(file, 'utf8')
  const createRe = /create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)\s*\(/gi
  let m
  while ((m = createRe.exec(sql))) {
    const tName = normIdent(m[1])
    let i = m.index + m[0].length, depth = 1, buf = ''
    while (i < sql.length && depth > 0) {
      const c = sql[i]
      if (c === '(') depth++
      if (c === ')') { depth--; if (depth === 0) break }
      buf += c; i++
    }
    const parts = []
    let d = 0, cur = ''
    for (const ch of buf) {
      if (ch === '(') d++
      if (ch === ')') d--
      if (ch === ',' && d === 0) { parts.push(cur); cur = '' } else cur += ch
    }
    parts.push(cur)
    if (!tables.has(tName)) { tables.set(tName, new Set()); tableFiles.set(tName, file.slice(REPO.length + 1)) }
    for (const part of parts) {
      const p = part.trim()
      if (!p) continue
      const first = p.split(/\s+/)[0].toLowerCase()
      if (['primary', 'foreign', 'unique', 'constraint', 'check', 'exclude'].includes(first)) continue
      const colMatch = p.match(/^"?([\w]+)"?\s+/)
      if (colMatch) tables.get(tName).add(normIdent(colMatch[1]))
    }
  }
  const alterMatches = []
  const alterHeadRe = /alter\s+table\s+(?:if\s+exists\s+)?([\w."]+)/gi
  while ((m = alterHeadRe.exec(sql))) alterMatches.push({ idx: m.index, table: normIdent(m[1]) })
  const addColRe = /add\s+column\s+(?:if\s+not\s+exists\s+)?"?([\w]+)"?/gi
  while ((m = addColRe.exec(sql))) {
    let tName = null
    for (const am of alterMatches) if (am.idx < m.index) tName = am.table
    if (!tName) continue
    if (!tables.has(tName)) { tables.set(tName, new Set()); tableFiles.set(tName, file.slice(REPO.length + 1)) }
    tables.get(tName).add(normIdent(m[1]))
  }
}

const want = process.argv.slice(2).map(s => s.toLowerCase())
for (const [t, cols] of tables) {
  if (want.length && !want.includes(t)) continue
  console.log(`\n== ${t} (${tableFiles.get(t)}) ==`)
  console.log([...cols].sort().join(', '))
}
console.log('\nALL TABLES:', [...tables.keys()].sort().join(', '))
