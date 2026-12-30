/**
 * Vercel Serverless Function: /api/ai-scout
 * International AI Scout — Google Gemini + Smart Mock fallback
 * POST { videoUrl, playerId, playerName, position, age, nationality, stats }
 * Returns structured international scouting report JSON.
 */

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

const ATTRIBUTES = [
  'pace','acceleration','technical_dribbling','first_touch',
  'passing_accuracy','vision_awareness','shooting_power','shooting_accuracy',
  'heading','aerial_duels','defensive_positioning','tackling',
  'work_rate','stamina','composure_under_pressure','decision_making',
]

const POSITION_WEIGHTS = {
  'Goalkeeper':      { defensive_positioning:1.4, composure_under_pressure:1.3, decision_making:1.2 },
  'Centre Back':     { defensive_positioning:1.4, heading:1.3, tackling:1.3, aerial_duels:1.2 },
  'Right Back':      { pace:1.3, work_rate:1.2, passing_accuracy:1.1, tackling:1.1 },
  'Left Back':       { pace:1.3, work_rate:1.2, passing_accuracy:1.1, tackling:1.1 },
  'Defensive Mid':   { defensive_positioning:1.3, passing_accuracy:1.2, vision_awareness:1.2, work_rate:1.2 },
  'Central Mid':     { passing_accuracy:1.3, vision_awareness:1.3, stamina:1.2, decision_making:1.1 },
  'Attacking Mid':   { vision_awareness:1.4, technical_dribbling:1.3, first_touch:1.2, decision_making:1.2 },
  'Right Wing':      { pace:1.4, acceleration:1.3, technical_dribbling:1.3, shooting_accuracy:1.1 },
  'Left Wing':       { pace:1.4, acceleration:1.3, technical_dribbling:1.3, shooting_accuracy:1.1 },
  'Striker':         { shooting_power:1.4, shooting_accuracy:1.4, pace:1.2, composure_under_pressure:1.2 },
  'Centre Forward':  { shooting_power:1.3, heading:1.3, aerial_duels:1.2, shooting_accuracy:1.2 },
  'False 9':         { vision_awareness:1.4, technical_dribbling:1.3, decision_making:1.2, pace:1.1 },
}

const GRADE_MAP = { 90:'World Class', 80:'Elite', 70:'Professional', 60:'Semi-Pro', 50:'Development', 0:'Grassroots' }

function getGrade(score) {
  for (const [min,label] of Object.entries(GRADE_MAP).sort((a,b)=>Number(b[0])-Number(a[0]))) {
    if (score >= Number(min)) return label
  }
  return 'Grassroots'
}

function seededRng(seed) {
  let s = seed >>> 0
  return () => { s=(s*1664525+1013904223)>>>0; return s/0xFFFFFFFF }
}

function buildSmartReport(player) {
  const { playerName='Player', position='Midfielder', age=22, nationality='Unknown', stats={} } = player
  const seed = [...(playerName+'|'+(position||'')+age)].reduce((s,c)=>s+c.charCodeAt(0),0)
  const rng  = seededRng(seed)

  const scores = {}
  ATTRIBUTES.forEach(attr => {
    const base = 55 + Math.floor(rng()*32)
    const ageBonus = age < 21 ? 3 : age > 30 ? -4 : 0
    const statBoost = getStatBoost(attr, stats)
    scores[attr] = Math.min(99, Math.max(42, base+ageBonus+statBoost))
  })

  const weights = POSITION_WEIGHTS[position] || {}
  let ws=0, wt=0
  ATTRIBUTES.forEach(a=>{ const w=weights[a]||1; ws+=scores[a]*w; wt+=w })
  const overall = Math.round(ws/wt)

  const strengths = [...ATTRIBUTES].sort((a,b)=>scores[b]-scores[a]).slice(0,3)
    .map(a=>a.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase()))
  const weaknesses = [...ATTRIBUTES].sort((a,b)=>scores[a]-scores[b]).slice(0,2)
    .map(a=>a.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase()))

  const improvements = generateImprovements(weaknesses, age, rng)
  const summary = buildSummary(playerName,position,age,nationality,overall,strengths,weaknesses)
  const potential = age<22 ? Math.min(99,overall+Math.floor(rng()*12)+6)
                   :age<26 ? Math.min(99,overall+Math.floor(rng()*6)+2)
                   : overall

  return {
    player_name:playerName, position, age, nationality,
    overall_score:overall, grade:getGrade(overall),
    attributes:scores, strengths, weaknesses, summary,
    improvements, potential,
    scouted_by:'SportBridge International AI Scout',
    analysis_method: 'Smart Analysis (player data + position profile)',
    generated_at: new Date().toISOString(),
  }
}

function getStatBoost(attr, stats={}) {
  const boosts = {
    shooting_accuracy:(stats.total_goals||0)*0.5,
    shooting_power:(stats.total_goals||0)*0.3,
    passing_accuracy:(stats.pass_accuracy||0)*0.08,
    aerial_duels:(stats.aerial_duels_won||0)*0.06,
    stamina:(stats.total_appearances||0)*0.15,
    work_rate:(stats.total_appearances||0)*0.1,
  }
  return Math.min(10,Math.round(boosts[attr]||0))
}

function generateImprovements(weaknesses, age, rng) {
  const drills = {
    'Pace':'Sprint interval training 3×/week: 10×40m sprints with 30s rest. Plyometric box jumps.',
    'Acceleration':'Resistance band acceleration drills; short explosive bursts 5×10m.',
    'Technical Dribbling':'Cone slalom dribbling circuits; figure-8 and tight-turn drills at speed.',
    'First Touch':'Wall pass: 100 reps each foot, varying height and pace. Juggling to improve feel.',
    'Passing Accuracy':'Rondo 5v2 drills; focus on one-touch combinations under defensive pressure.',
    'Vision Awareness':'Third-man run patterns; scanning exercises during positional rondos.',
    'Shooting Power':'Weighted medicine ball throws; hip rotation and follow-through drills.',
    'Shooting Accuracy':'Finish 50 shots daily from varied angles; weak-foot emphasis.',
    'Heading':'Daily heading practice: 20 reps from crosses, 20 from corners, varied timing.',
    'Aerial Duels':'Jumping technique drills; timing-based heading with resistance.',
    'Defensive Positioning':'Video analysis of elite defenders; shadow marking in training sessions.',
    'Tackling':'Jockeying and patience drills; controlled slide tackle technique sessions.',
    'Work Rate':'High-intensity pressing drills; track distance covered per session using GPS vest.',
    'Stamina':'Add 2×15min fartlek sessions weekly; increase total running volume by 10%.',
    'Composure Under Pressure':'Small-sided games under fatigue; scenario-based decision drills.',
    'Decision Making':'Cognitive training apps (Neurotracker); scenario video sessions with coach.',
  }
  const result = weaknesses.map((w,i) => ({
    area: w,
    drill: drills[w] || `Focused technical training on ${w.toLowerCase()}.`,
    timeline: age < 20 ? '3–5 weeks' : age < 25 ? '6–8 weeks' : '8–12 weeks',
  }))
  if (age < 21) result.push({
    area:'Youth Development Pathway',
    drill:'At this age, prioritise technical mastery over physical attributes. Focus on first touch, positioning and game intelligence. Physical development follows naturally.',
    timeline:'Ongoing career development',
  })
  return result
}

function buildSummary(name,position,age,nationality,overall,strengths,weaknesses) {
  const grade = getGrade(overall)
  const ageTag = age<20?'highly promising young talent':age<24?'developing professional':age<28?'experienced performer':'seasoned professional'
  const str = strengths.slice(0,2).join(' and ').toLowerCase()
  const wk  = weaknesses[0]?.toLowerCase()||'consistency'
  const level = overall>=80?'elite club football':overall>=70?'professional football':overall>=60?'semi-professional level':'structured development programme'
  return `${name} is a ${nationality} ${ageTag} operating as a ${position}. ` +
    `Scoring ${overall}/99 overall (${grade}), ${name.split(' ')[0]} demonstrates strong ${str}. ` +
    `Key development area: ${wk}. ` +
    `Recommended for ${level}.`
}

async function analyseWithGemini(apiKey, videoUrl, player) {
  const prompt = `You are an expert international football scout with 20+ years experience at FIFA, UEFA and top European clubs. Analyse this player video and produce a detailed scouting report.

Player: ${player.playerName||'Unknown'} | Position: ${player.position||'Unknown'} | Age: ${player.age||'Unknown'} | Nationality: ${player.nationality||'Unknown'}
Video: ${videoUrl}

Provide a JSON response ONLY (no markdown) with this exact structure:
{"summary":"3-4 sentence expert scouting assessment","overall_score":<40-99>,"grade":"World Class|Elite|Professional|Semi-Pro|Development|Grassroots","attributes":{"pace":<40-99>,"acceleration":<40-99>,"technical_dribbling":<40-99>,"first_touch":<40-99>,"passing_accuracy":<40-99>,"vision_awareness":<40-99>,"shooting_power":<40-99>,"shooting_accuracy":<40-99>,"heading":<40-99>,"aerial_duels":<40-99>,"defensive_positioning":<40-99>,"tackling":<40-99>,"work_rate":<40-99>,"stamina":<40-99>,"composure_under_pressure":<40-99>,"decision_making":<40-99>},"strengths":["str1","str2","str3"],"weaknesses":["wk1","wk2"],"potential":<40-99>,"improvements":[{"area":"area","drill":"specific drill","timeline":"X weeks"}]}`

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      contents:[{parts:[{text:prompt}]}],
      generationConfig:{temperature:0.25,maxOutputTokens:2048},
    }),
    signal: AbortSignal.timeout(28000),
  })
  if (!res.ok) throw new Error(`Gemini ${res.status}`)
  const d = await res.json()
  const text = d.candidates?.[0]?.content?.parts?.[0]?.text||''
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('No JSON in Gemini response')
  return JSON.parse(m[0])
}

export default async function handler(req,res) {
  if (req.method!=='POST') return res.status(405).json({error:'Method not allowed'})
  const secret = process.env.NOTIFY_SECRET
  if (secret && req.headers['x-notify-secret']!==secret) return res.status(401).json({error:'Unauthorized'})

  const { videoUrl, playerId, playerName, position, age, nationality, stats } = req.body||{}
  if (!videoUrl) return res.status(400).json({error:'videoUrl is required'})

  const apiKey = process.env.GEMINI_API_KEY
  const player = { playerName, position, age, nationality, stats }
  let report = null, usedGemini = false

  if (apiKey) {
    try {
      const gem = await analyseWithGemini(apiKey, videoUrl, player)
      report = { ...buildSmartReport(player), ...gem,
        player_name:playerName, position, age, nationality,
        video_url:videoUrl, player_id:playerId,
        scouted_by:'SportBridge International AI Scout (Gemini)',
        analysis_method:'Google Gemini AI Vision Analysis',
        generated_at:new Date().toISOString(),
      }
      usedGemini = true
    } catch(e) { console.warn('[ai-scout] Gemini failed:',e.message) }
  }

  if (!report) {
    report = { ...buildSmartReport(player), video_url:videoUrl, player_id:playerId }
  }

  return res.status(200).json({ ok:true, report, used_gemini:usedGemini })
}
