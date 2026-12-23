import { readFileSync } from 'node:fs'
const s = readFileSync('c:/xampp/htdocs/SportBridge/supabase/schema.sql', 'utf8')
const re = /alter\s+table\s+(?:if\s+exists\s+)?([\w."]+)\s+add\s+column\s+(?:if\s+not\s+exists\s+)?"?([\w]+)"?/gi
let m, c = 0, list = []
while ((m = re.exec(s))) {
  c++
  const t = m[1].replace(/^"|"$/g, '').split('.').pop().toLowerCase()
  if (t === 'players') list.push(m[2])
}
console.log('matches', c)
console.log('players cols:', list.join(','))
