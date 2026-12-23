import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))          // frontend
const REPO = dirname(ROOT)                                              // repo root

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) {
      if (e === 'node_modules' || e === '.git' || e === 'dist') continue
      walk(p, out)
    } else if (e.endsWith('.sql')) out.push(p)
  }
  return out
}

const sqlFiles = walk(join(REPO, 'supabase'))
const tables = new Map() // name(lower) -> Set(columns lower)
const buckets = new Set()

function normIdent(s) {
  let t = s.replace(/^"|"$/g, '').trim()
  if (t.includes('.')) t = t.split('.').pop()
  return t.toLowerCase()
}

for (const file of sqlFiles) {
  const sql = readFileSync(file, 'utf8')

  const createRe = /create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)\s*\(/gi
  let m
  while ((m = createRe.exec(sql))) {
    const tName = normIdent(m[1])
    if (!tables.has(tName)) tables.set(tName, new Set())
    let i = m.index + m[0].length, depth = 1, buf = ''
    while (i < sql.length && depth > 0) {
      const c = sql[i]
      if (c === '(') depth++
      if (c === ')') { depth--; if (depth === 0) break }
      buf += c
      i++
    }
    const parts = []
    let d = 0, cur = ''
    for (const ch of buf) {
      if (ch === '(') d++
      if (ch === ')') d--
      if (ch === ',' && d === 0) { parts.push(cur); cur = '' } else cur += ch
    }
    parts.push(cur)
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
  while ((m = alterHeadRe.exec(sql))) {
    alterMatches.push({ idx: m.index, table: normIdent(m[1]) })
  }
  const addColRe = /add\s+column\s+(?:if\s+not\s+exists\s+)?"?([\w]+)"?/gi
  while ((m = addColRe.exec(sql))) {
    let tName = null
    for (const am of alterMatches) if (am.idx < m.index) tName = am.table
    if (!tName) continue
    if (!tables.has(tName)) tables.set(tName, new Set())
    tables.get(tName).add(normIdent(m[1]))
  }

  const bucketRe = /insert\s+into\s+storage\.buckets/gi
  let bi = 0
  while ((bi = sql.toLowerCase().indexOf('insert into storage.buckets', bi)) !== -1) {
    const chunk = sql.slice(bi, bi + 600)
    for (const t of chunk.matchAll(/'([\w-]+)'/g)) buckets.add(t[1])
    bi += 20
  }
}

// ── collect frontend queries ──────────────────────────────────────────────
const srcDir = join(ROOT, 'src')
function walkJs(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) walkJs(p, out)
    else if (/\.(jsx|js)$/.test(e)) out.push(p)
  }
  return out
}

const issues = []
const embedWarnings = []
const seenTableRefs = new Set()

for (const file of walkJs(srcDir)) {
  const code = readFileSync(file, 'utf8')
  const rel = file.slice(ROOT.length + 1).replaceAll('\\', '/')
  const fromRe = /\.from\(\s*['"]([\w-]+)['"]\s*\)/g
  let fm
  while ((fm = fromRe.exec(code))) {
    const table = fm[1].toLowerCase()
    seenTableRefs.add(table)
    if (buckets.has(table)) continue
    if (!tables.has(table)) {
      issues.push(`${rel}: TABLE '${table}' NOT FOUND in schema SQL`)
    }
    let end = code.indexOf('.from(', fm.index + 6)
    if (end === -1) end = fm.index + 4000
    const win = code.slice(fm.index, end)

    const filterRe = /\.(eq|neq|gt|gte|lt|lte|ilike|like|is|in|order|contains|textSearch|match)\(\s*['"`]([\w.]+)['"`]/g
    let q
    while ((q = filterRe.exec(win))) {
      const col = q[2].split('.')[0].toLowerCase()
      const cols = tables.get(table)
      if (cols && !cols.has(col)) issues.push(`${rel}: '${table}' filter col '${col}' (${q[1]}) MISSING`)
    }

    const selRe = /\.select\(\s*'([^']*)'/g
    while ((q = selRe.exec(win))) {
      for (const rawTok of q[1].split(',')) {
        const tok = rawTok.trim()
        if (!tok || tok === '*') continue
        const embedMatch = tok.match(/([\w:]+)\(([^)]*)\)/)
        if (embedMatch) {
          const embedTable = embedMatch[1].split(':').pop().toLowerCase()
          if (tables.has(embedTable)) {
            const ecols = tables.get(embedTable)
            for (const cRaw of embedMatch[2].split(',').map(s => s.trim()).filter(Boolean)) {
              const cn = cRaw.split(':')[0].trim().toLowerCase()
              if (!ecols.has(cn)) issues.push(`${rel}: embedded '${embedTable}' col '${cn}' MISSING`)
            }
          }
          const fk = `${embedTable.replace(/s$/, '')}_id`
          const cols = tables.get(table)
          if (cols && embedTable !== 'profiles' && !cols.has(fk)) {
            embedWarnings.push(`${rel}: '${table}' embeds '${embedTable}' (FK '${fk}' not on parent — verify join key)`)
          }
        } else {
          const resName = tok.split(':')[0].trim().toLowerCase()
          const cols = tables.get(table)
          if (cols && !cols.has(resName)) issues.push(`${rel}: '${table}' select col '${resName}' MISSING`)
        }
      }
    }

    const objRe = /\.(insert|update|upsert)\(\s*\{/g
    while ((q = objRe.exec(win))) {
      const startIdx = fm.index + q.index + q[0].length
      let d = 1, i = startIdx, buf = ''
      while (i < code.length && d > 0) {
        const c = code[i]
        if (c === '{') d++
        if (c === '}') { d--; if (d === 0) break }
        buf += c
        i++
      }
      const cols = tables.get(table)
      if (cols) {
        const keyRe = /(?:^|[,{]\s*)"?([\w]+)"?\s*:/g
        let k
        while ((k = keyRe.exec(buf))) {
          const key = k[1].toLowerCase()
          if (!cols.has(key)) issues.push(`${rel}: '${table}' ${q[1]} key '${key}' MISSING`)
        }
      }
    }
  }

  // storage bucket references
  const storRe = /storage\.from\(\s*['"]([\w-]+)['"]\s*\)/g
  let sm
  while ((sm = storRe.exec(code))) {
    if (buckets.size && !buckets.has(sm[1])) issues.push(`${rel}: storage bucket '${sm[1]}' not created in SQL (check)`)
  }
}

console.log('TABLES IN SQL:', tables.size)
console.log('TABLES REFERENCED BY FRONTEND:', [...seenTableRefs].sort().join(', '))
console.log('BUCKETS IN SQL:', [...buckets].join(', '))
console.log('---ISSUES---')
const uniq = [...new Set(issues)]
console.log(uniq.length ? uniq.join('\n') : 'none')
console.log('---EMBED WARNINGS---')
console.log([...new Set(embedWarnings)].join('\n') || 'none')
