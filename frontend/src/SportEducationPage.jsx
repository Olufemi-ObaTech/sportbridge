/**
 * SportEducationPage.jsx
 * SportBridge Sport Education — E-Learning Center
 * PDF-aligned SportBridge and Olufunke Football Academy curriculum
 * 8 courses · 52 lessons · 18h 40m
 * SportBridge · Online · World · 2026
 */
import { useCallback, useEffect, useState } from 'react'
import { translateText as translateCatalogText } from './lib/i18n.js'
import { validateImage } from './lib/uploadGuards.js'

// ─── Authors ──────────────────────────────────────────────────────────────────
const AUTHORS = {
  sportbridge: {
    id:        'sportbridge',
    name:      'SportBridge',
    subtitle:  'Sport Education courses',
    location:  'Online · World · 2026',
    focus:     'World-Focused',
    logo:      null,          // uses SPORTBRIDGE_LOGO img instead of a Bootstrap icon
    logoImg:   true,          // flag: render <img src={SPORTBRIDGE_LOGO}> not <i>
    logoColor: '#2F7DF0',
    logoBg:    '#eff6ff',
    email:     'education@sportbridge.online',
    phone:     null,
    website:   'https://sportbridge.online',
    bio:       'SportBridge courses and learning resources for players, coaches, agents, academies and analysts.',
    badge:     'SportBridge Courses',
    badgeBg:   '#2F7DF0',
    courses:   5,
  },
  ofa: {
    id:        'ofa',
    name:      'Olufunke Football Academy',
    subtitle:  'Academy course collection',
    location:  'Ajeromi-Ifelodun, Lagos State, Nigeria',
    focus:     'Nigeria-Focused',
    logo:      'bi-award-fill',
    logoColor: '#059669',
    logoBg:    '#ecfdf5',
    email:     'olufunkefootballacademy@gmail.com',
    phone:     '09079917993',
    website:   null,
    bio:       'Courses from Olufunke Football Academy (OFA), based in Lagos, Nigeria.',
    badge:     'OFA Courses',
    badgeBg:   '#059669',
    courses:   3,
  },
}

// ─── Course catalog ───────────────────────────────────────────────────────────
const DEFAULT_COURSES = [
  // Course content follows the sequence in the supplied Sport Education PDF.
  {
    id: 'sb-1', num: 3, author: 'sportbridge',
    title: 'Sports Psychology',
    topic: 'psychology',
    color: '#7c3aed', colorLight: '#f5f3ff',
    icon: 'bi-lightbulb-fill',
    lessons: 7, minutes: 125,
    description: 'Build mental resilience, focus, and emotional intelligence for peak performance on and off the pitch.',
    gains: [
      'Develop a growth mindset and a reliable pre-match routine',
      'Stay focused under pressure and recover from setbacks quickly',
      'Use visualisation techniques and handle rejection constructively',
    ],
    reflect: [
      'What is your pre-match routine, and does it actually help you perform?',
      'Describe a setback you experienced. What did it teach you?',
      'How do you contribute to psychological safety and trust in your team?',
    ],
    lessons_data: [
      { n:1, title:'The Winning Mindset',                      time:20, level:'Beginner',     for:'Both',  note:'Growth mindset versus fixed mindset: ability can be developed through dedication. Every elite athlete has a growth mindset.' },
      { n:2, title:'Focus, Concentration & Pressure',          time:20, level:'Intermediate', for:'Both',  note:'Elite performance needs full focus on the present moment. Build a pre-performance routine that works for you.' },
      { n:3, title:'Resilience & Bouncing Back',               time:15, level:'Intermediate', for:'Both',  note:'Resilience is getting up every time you fall. Real stories of players who came back from rejection to reach the top.' },
      { n:4, title:'Team Dynamics & Leadership',               time:20, level:'Intermediate', for:'Both',  note:'Great teams have psychological safety, clear roles, shared goals, trust and accountability.' },
      { n:5, title:'Pre-Match Preparation & Routine',          time:15, level:'Beginner',     for:'Both',  note:'How you prepare in the hours before a match decides how you perform: sleep, food, visualise.' },
      { n:6, title:'Visualisation & Mental Rehearsal',         time:15, level:'Intermediate', for:'Both',  note:'A vividly imagined experience trains the mind as effectively as physical practice. Step-by-step method.' },
      { n:7, title:'Dealing with Rejection & Career Setbacks', time:20, level:'Intermediate', for:'Both',  note:"Rejection is information about one club's needs at one moment — not a verdict on your ability." },
    ],
  },
  {
    id: 'sb-2', num: 4, author: 'sportbridge',
    title: 'Health Education',
    topic: 'health',
    color: '#059669', colorLight: '#ecfdf5',
    icon: 'bi-heart-pulse-fill',
    lessons: 7, minutes: 145,
    description: 'Nutrition, mental health, injury prevention, and wellbeing — fuel your body and protect your career for the long term.',
    gains: [
      'Fuel training and matches with the right foods at the right times',
      'Prevent common injuries and recover well between sessions',
      'Know the warning signs for mental health issues and the anti-doping rules',
    ],
    reflect: [
      'What do you eat 2-3 hours before training or a match?',
      'How many hours of sleep do you get on a normal night?',
      'Who would you ask for help if your mental health was struggling?',
    ],
    lessons_data: [
      { n:1, title:'Nutrition for Footballers',                 time:20, level:'Beginner',     for:'Both',  note:'Carbohydrates are your primary fuel: rice, pasta, yam, sweet potato, oats — eat 2-3 hours before training or a match.' },
      { n:2, title:'Injury Prevention & Recovery',              time:25, level:'Intermediate', for:'Both',  note:'Most injuries can be prevented with the right habits. Ankle sprains, hamstring strains, ACL/MCL, groin strains, shin splints.' },
      { n:3, title:'Mental Health & Wellbeing',                 time:20, level:'Beginner',     for:'Both',  note:'Mental health is as important as physical health. Learn the warning signs and how to seek support.' },
      { n:4, title:'Sleep, Recovery & Performance',             time:15, level:'Beginner',     for:'Both',  note:'Sleep is the most powerful recovery tool — and it costs nothing. Ages 13-17 need 9-10 hours per night.' },
      { n:5, title:'Substance Awareness & Anti-Doping',         time:20, level:'Intermediate', for:'Both',  note:'FIFA and WADA prohibit performance-enhancing substances. Violations result in bans from 2 years to life.' },
      { n:6, title:'First Aid & Emergency Response in Football', time:25, level:'Intermediate', for:'Both',  note:'Every player and coach must know what to do in a medical emergency. Chain of survival. Emergency: 112 in Nigeria.' },
      { n:7, title:"The Player's Body: Puberty, Growth & Development", time:20, level:'Beginner', for:'Player', note:'Ages 11-17 bring the biggest physical changes of life. Understanding them helps you train smarter.' },
    ],
  },
  {
    id: 'sb-3', num: 5, author: 'sportbridge',
    title: 'Environmental Initiatives',
    topic: 'environment',
    color: '#16a34a', colorLight: '#f0fdf4',
    icon: 'bi-tree-fill',
    lessons: 6, minutes: 105,
    description: "Sustainability, stewardship of playing fields, and respect for the game's natural and social environment.",
    gains: [
      'Understand why sustainability matters in grassroots football',
      'Reduce waste and carbon footprint at training venues and matches',
      'Look after pitches, water and the social environment of the game',
    ],
    reflect: [
      'What is one waste habit at your pitch that you could change today?',
      'How can your team share transport to training and matches?',
      'Why does pitch quality directly affect injury rates?',
    ],
    lessons_data: [
      { n:1, title:'Why Sustainability Matters in Grassroots Football', time:15, level:'Beginner',     for:'Both', note:'Many Lagos community pitches suffer from poor drainage, erosion and litter. Clubs and players have a responsibility to help.' },
      { n:2, title:'Respect for Opponents, Officials & the Game',       time:15, level:'Beginner',     for:'Both', note:'Your opponent is your partner in the game. Compete hard, compete fairly. Environmental stewardship extends to respect.' },
      { n:3, title:'Green Football: Reducing Our Carbon Footprint',      time:20, level:'Intermediate', for:'Both', note:'Share transport to training and matches. Use reusable bottles. Football clubs worldwide are taking action on climate.' },
      { n:4, title:'Waste Management at Football Venues',                time:15, level:'Beginner',     for:'Both', note:'The 3 Rs: reduce, reuse, recycle. Bring a reusable bottle; use digital flyers instead of printed ones.' },
      { n:5, title:'Climate Change & Its Impact on Football',            time:20, level:'Intermediate', for:'Both', note:'The 2022 World Cup was moved to November due to extreme heat. Many Lagos pitches are already affected by flooding.' },
      { n:6, title:'Water, Pitches & Facility Stewardship',              time:20, level:'Beginner',     for:'Both', note:'The pitch is a shared resource. Good quality pitches significantly reduce injury rates for all players.' },
    ],
  },
  {
    id: 'sb-4', num: 6, author: 'sportbridge',
    title: 'Community Engagement',
    topic: 'community',
    color: '#ea580c', colorLight: '#fff7ed',
    icon: 'bi-people-fill',
    lessons: 6, minutes: 120,
    description: 'Volunteering, mentorship, and outreach programmes that use football as a force for real community change.',
    gains: [
      'See how football can be used to change a community for the better',
      'Become a mentor to younger players and champion education',
      'Build a responsible personal brand and essential life skills',
    ],
    reflect: [
      'Who could you mentor this season? What would you share with them?',
      'Who is excluded from football in your area, and what can be done?',
      'What does your online profile currently say about you?',
    ],
    lessons_data: [
      { n:1, title:'Football as a Tool for Community Change',        time:15, level:'Beginner',     for:'Both', note:'Young people in structured sports programmes are 40% less likely to engage in criminal activity. Football saves lives.' },
      { n:2, title:'Volunteering & Mentorship in Football',          time:20, level:'Beginner',     for:'Both', note:'Giving back develops leadership, communication and empathy. Lead by example — your actions speak louder than words.' },
      { n:3, title:'Inclusivity & Outreach in Grassroots Football',  time:20, level:'Intermediate', for:'Both', note:'Football belongs to everyone. Identify barriers to participation: cost of kit, transport, cultural exclusion.' },
      { n:4, title:'Using Football to Promote Education',            time:20, level:'Intermediate', for:'Both', note:'Football and education are complementary pathways to a successful life. Stay in school or vocational training.' },
      { n:5, title:'Social Media, Personal Brand & Responsibility',  time:20, level:'Intermediate', for:'Both', note:'Your online presence can open doors or close them permanently. What to post, what to avoid, how to build a brand.' },
      { n:6, title:'Life Skills Through Football',                   time:25, level:'Beginner',     for:'Both', note:'Decision-making under pressure, teamwork, discipline, resilience, communication — football teaches them all.' },
    ],
  },
  {
    id: 'sb-5', num: 8, author: 'sportbridge',
    title: 'Career & Life After Football',
    topic: 'career',
    color: '#0891b2', colorLight: '#ecfeff',
    icon: 'bi-briefcase-fill',
    lessons: 4, minutes: 90,
    description: 'Prepare for professional football and life beyond it — financial literacy, career planning, and entrepreneurship.',
    gains: [
      'Understand income versus wealth and start managing money wisely',
      'Know the realistic pathways into professional football',
      'Plan a dual career and explore the many roles football offers beyond playing',
    ],
    reflect: [
      'What is your plan if professional football does not work out?',
      'Which non-playing football career interests you most?',
      'How are you currently balancing school or education with training?',
    ],
    lessons_data: [
      { n:1, title:'Financial Literacy for Young Athletes',             time:25, level:'Intermediate', for:'Both',   note:'Income is what you earn; wealth is what you keep and grow. Most footballers who struggle financially were never taught to manage money.' },
      { n:2, title:'Pathways into Professional Football',               time:20, level:'Intermediate', for:'Player', note:'Talent, hard work, and strategic positioning. NPFL academy pathway, trials, overseas routes — watch annual announcements.' },
      { n:3, title:'Careers in Football Beyond Playing',                time:25, level:'Beginner',     for:'Both',   note:'Coaching (UEFA/CAF licences), scouting, analytics, sports law, journalism, physio, club management — the game needs all skills.' },
      { n:4, title:'The Dual Career: Balancing Football and Education', time:20, level:'Beginner',     for:'Both',   note:'Less than 1% of youth academy players reach the professional game. The dual career is not a compromise — it is the safest path.' },
    ],
  },
  {
    id: 'ofa-1', num: 1, author: 'ofa',
    title: 'Football Education',
    topic: 'education',
    color: '#2563eb', colorLight: '#eff6ff',
    icon: 'bi-book-fill',
    lessons: 8, minutes: 190,
    description: 'Learn rules, ethics, leadership, and tactical knowledge — the mental and social foundations of a complete footballer.',
    gains: [
      'Explain the Laws of the Game and apply fair play on and off the pitch',
      'Read positions and formations, and review your own match footage',
      'Understand how players develop and how scouts evaluate talent',
    ],
    reflect: [
      'Which Law of the Game do you understand least, and how will you learn it?',
      'What does fair play look like in your next match?',
      'What would a scout notice first about you today?',
    ],
    lessons_data: [
      { n:1, title:'The Laws of the Game',                  time:20, level:'Beginner',     for:'Both',   note:"The 17 Laws are the foundation of every player's education. Law 1: pitch 90-120 m by 45-90 m, centre circle radius 9.15 m." },
      { n:2, title:'Football Ethics & Fair Play',           time:15, level:'Beginner',     for:'Both',   note:'Respect teammates, opponents, referees and coaches. Accept decisions and move on. Fair play shapes who you become.' },
      { n:3, title:'Understanding Positions & Formations',  time:25, level:'Intermediate', for:'Both',   note:'Formations are the tactical blueprint of a team. Knowing them helps you read the game and anticipate movement.' },
      { n:4, title:'Video Analysis & Match Intelligence',   time:30, level:'Advanced',     for:'Both',   note:'Elite players study the game as much as they practise it. Review your positioning in your own footage.' },
      { n:5, title:'Coaching Principles & Session Planning',time:30, level:'Intermediate', for:'Coach',  note:'The coaching cycle: Plan, Deliver, Observe, Analyse, Reflect. Effective coaching begins with a clear plan.' },
      { n:6, title:'Player Development Pathways',           time:20, level:'Intermediate', for:'Both',   note:'The Long-Term Athlete Development model, from Active Start (under 6) to elite level.' },
      { n:7, title:'The History of African Football',       time:25, level:'Beginner',     for:'Both',   note:'Key milestones: first Africa Cup of Nations in 1957 (Sudan, won by Egypt) through to African players shaping world football today.' },
      { n:8, title:'Scouting, Trials & Getting Noticed',    time:25, level:'Intermediate', for:'Player', note:'Talent is not enough — you must be seen and ready. How scouts evaluate technical ability, mentality, and physical attributes.' },
    ],
  },
  {
    id: 'ofa-2', num: 2, author: 'ofa',
    title: 'Technical Training',
    topic: 'technical',
    color: '#d97706', colorLight: '#fffbeb',
    icon: 'bi-lightning-fill',
    lessons: 9, minutes: 230,
    description: 'Master ball control, passing, shooting, and tactical awareness — structured modules for every skill level.',
    gains: [
      'Improve first touch, passing, finishing and dribbling with structured drills',
      'Apply pressing, defending and set-piece principles in real games',
      'Understand physical conditioning and goalkeeper fundamentals',
    ],
    reflect: [
      'Which drill will you repeat three times at your next session?',
      'Where do you most often lose the ball under pressure, and why?',
      'What is your strongest finishing technique, and when should you choose another?',
    ],
    lessons_data: [
      { n:1, title:'Ball Mastery & First Touch',              time:20, level:'Beginner',     for:'Player', note:'Your first touch sets up everything that follows. Drills: toe taps 30s x 3 sets, sole rolls, inside-outside, figure of 8.' },
      { n:2, title:'Passing & Receiving Under Pressure',      time:25, level:'Intermediate', for:'Player', note:'Types of passes and when to use them, including the short inside-foot pass for tight spaces and the switch of play.' },
      { n:3, title:'Shooting Technique & Finishing',          time:25, level:'Intermediate', for:'Player', note:'Instep drive for power, inside-foot placement for accuracy. Finishing is a skill that can be trained and improved.' },
      { n:4, title:'Tactical Awareness & Pressing',           time:30, level:'Advanced',     for:'Both',   note:'Modern football is won and lost in transitions. Types of pressing: high press, mid-block, low block, pressing triggers.' },
      { n:5, title:'Defending: Principles & Techniques',      time:25, level:'Intermediate', for:'Both',   note:'The 4 principles of defending, starting with delay: do not dive in. Delay, Deny, Dictate, Destroy.' },
      { n:6, title:'Set Pieces: Attacking & Defending',       time:25, level:'Advanced',     for:'Both',   note:'Set pieces account for roughly 30% of professional goals. Corners including the near-post flick-on routine.' },
      { n:7, title:'Physical Conditioning for Footballers',   time:25, level:'Intermediate', for:'Both',   note:'An outfield player covers 10-13 km per match including 200-300 sprints. Train for the demands of the game.' },
      { n:8, title:'Goalkeeper Training & Fundamentals',      time:30, level:'Intermediate', for:'Both',   note:'The modern goalkeeper\'s role: last line of defence and the most specialised position on the pitch.' },
      { n:9, title:'Dribbling, Skill Moves & 1v1 Dominance',  time:25, level:'Intermediate', for:'Player', note:'Know when to dribble, not just how. Dribble when you have space to exploit. Cruyff turn, step-over, Elastico.' },
    ],
  },
  {
    id: 'ofa-3', num: 7, author: 'ofa',
    title: 'Football Tactics & Game Intelligence',
    topic: 'tactics',
    color: '#dc2626', colorLight: '#fef2f2',
    icon: 'bi-grid-fill',
    lessons: 5, minutes: 115,
    description: 'Understand how the modern game is structured, read the pitch like a professional, and make smarter decisions under pressure.',
    gains: [
      'Use spatial awareness and positioning to always be in the right place',
      'Apply attacking principles and organise defensive shape effectively',
      'Design counter-attacks and build a simple but effective set-piece system',
    ],
    reflect: [
      'Where should you position yourself when your team loses the ball?',
      'What are the key conditions that trigger a good counter-attack?',
      'Which set piece could your team practise together this week?',
    ],
    lessons_data: [
      { n:1, title:'Spatial Awareness & Positioning',                             time:25, level:'Intermediate', for:'Both', note:'Position yourself in relation to the ball, teammates, opponents and the goal. The player in the right place wins.' },
      { n:2, title:'Attacking Principles: Creating & Using Space',                time:25, level:'Intermediate', for:'Both', note:'The 4 principles of attacking play: Penetration, Support, Mobility, Width — with examples from elite football.' },
      { n:3, title:'Defensive Organisation: Shape, Compactness & Pressing Traps', time:25, level:'Advanced',     for:'Both', note:'Stay compact horizontally and vertically. Pressing traps, zonal vs man-marking. Defend smarter, not just harder.' },
      { n:4, title:'Counter-Attacking Football',                                   time:20, level:'Advanced',     for:'Both', note:'The most decisive and most underused weapon in grassroots football. Know the conditions for a successful counter.' },
      { n:5, title:'Set-Piece Design: Creating a Set-Piece System',               time:20, level:'Advanced',     for:'Both', note:'Set pieces matter even more at grassroots level, where defensive organisation is weaker. Build a repeatable system.' },
    ],
  },
].sort((a, b) => a.num - b.num)

const AUTHOR_BY_COURSE_ID = Object.fromEntries(DEFAULT_COURSES.map(course => [course.id, course.author]))
const SPORTBRIDGE_LOGO = '/img/logo-mark.svg'

// ─── Seeded pseudo-random (deterministic per user, different across users) ────
// Uses a simple LCG to get reproducible but user-unique shuffles.
function seededRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xFFFFFFFF
  }
}

function shuffleArray(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildCourseAssessment(lessons, userId) {
  // Create a numeric seed from userId (or fallback to timestamp for guests)
  const rawSeed = userId
    ? userId.replace(/-/g, '').slice(0, 8)
    : String(Math.floor(Date.now() / 86400000))  // changes daily for guests
  const seed = parseInt(rawSeed, 16) || Math.floor(Math.random() * 0xFFFFFFFF)

  // Varied question templates — 10 different styles
  const promptTemplates = [
    'Which statement is most accurate about the lesson "{title}"?',
    'From the lesson "{title}", which of the following is correct?',
    'What is the key learning point from "{title}"?',
    'Which option best reflects what "{title}" teaches?',
    'A student studied "{title}". Which takeaway is correct?',
    'Regarding "{title}", which statement holds true?',
    'Which of the following belongs to the lesson "{title}"?',
    'What should you remember from "{title}"?',
    'Based on "{title}", which is the right conclusion?',
    'Which answer correctly summarises "{title}"?',
  ]

  // Build shortened answer text — avoid giving away the answer by showing full note
  const shortNote = (note) => {
    if (!note) return ''
    const sentences = note.split('. ')
    return sentences[0].length > 120 ? sentences[0].slice(0, 117) + '…' : sentences[0]
  }

  const makeQuestion = (lesson, questionIndex, prefix, localRng) => {
    const correctAnswer = shortNote(lesson.note) || lesson.title
    const rawDistractors = lessons
      .filter(other => other.n !== lesson.n)
      .map(other => shortNote(other.note) || other.title)
    const padded = [
      ...rawDistractors,
      `A general principle not specific to this lesson.`,
      `An approach covered in a different course module.`,
      `A common misconception learners often make.`,
    ]
    // Shuffle distractors per question using the user seed
    const shuffledDistractors = shuffleArray(padded, localRng).slice(0, 3)
    // Random answer position (0–3) using user seed — not predictable
    const answerIndex = Math.floor(localRng() * 4)
    const options = []
    let dIdx = 0
    for (let i = 0; i < 4; i++) {
      options.push(i === answerIndex ? correctAnswer : shuffledDistractors[dIdx++])
    }
    // Pick template using shuffled index so users don't see the same template each time
    const templateIndex = Math.floor(localRng() * promptTemplates.length)

    return {
      id: `${prefix}-${questionIndex + 1}`,
      prompt: promptTemplates[templateIndex].replace('{title}', lesson.title),
      options,
      answer_index: answerIndex,
      explanation: lesson.note,
    }
  }

  // Shuffle lesson order for the final exam per user — each user gets different question order
  const shuffledLessons = shuffleArray(lessons, seededRng(seed + 1))
  const examLessons = Array.from({ length: 10 }, (_, i) => shuffledLessons[i % shuffledLessons.length])

  const finalQuestions = examLessons.map((lesson, index) =>
    makeQuestion(lesson, index, 'final', seededRng(seed + index + 100))
  )

  const lessonQuizzes = Object.fromEntries(lessons.map(lesson => {
    // Each lesson quiz also gets a unique shuffle per user
    return [
      String(lesson.n),
      Array.from({ length: 5 }, (_, index) =>
        makeQuestion(lesson, index, `lesson-${lesson.n}`, seededRng(seed + lesson.n * 1000 + index))
      ),
    ]
  }))

  return { questions: finalQuestions, lesson_quizzes: lessonQuizzes }
}

function validQuestionSet(questions, requiredCount) {
  return Array.isArray(questions) && questions.length === requiredCount &&
    questions.every(question =>
      question.prompt?.trim() &&
      Array.isArray(question.options) &&
      question.options.length === 4 &&
      question.options.every(option => option?.trim()) &&
      Number.isInteger(Number(question.answer_index)) &&
      Number(question.answer_index) >= 0 &&
      Number(question.answer_index) < 4
    )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const SUPPORTED_LANGS = [
  { code: 'en', label: 'English'   },
  { code: 'fr', label: 'Français'  },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية'   },
  { code: 'es', label: 'Español'   },
]

const LEVEL_STYLE = {
  Beginner:     { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' },
  Intermediate: { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  Advanced:     { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
}

const TOPICS = [
  'Football Education','Technical Training','Sports Psychology','Health Education',
  'Environmental Initiatives','Community Engagement','Football Tactics','Career Planning',
  'Goalkeeping','Set Pieces','Player Development','Scouting & Recruitment',
  'Nutrition & Recovery','Coaching Methodology','Sports Analytics',
  'Agent & Transfer','Club Management','Video Analysis','Youth Development',
  'FIFA Regulations','Sports Medicine','Other',
]

const CURRICULUM_TOPICS = [
  ['education', 'Football Education'],
  ['technical', 'Technical Training'],
  ['psychology', 'Sports Psychology'],
  ['health', 'Health Education'],
  ['environment', 'Environmental Initiatives'],
  ['community', 'Community Engagement'],
  ['tactics', 'Football Tactics & Game Intelligence'],
  ['career', 'Career & Life After Football'],
]

const EMPTY_FORM = {
  title:'', topic:'', description:'', benefits:'', content:'', language:'en', tags:'', cover_image:'',
  author_bio:'', author_qualifications:'',
}

function makeLessonDraft(n) {
  return { n, title: '', time: 15, level: 'Beginner', for: 'Both', note: '' }
}

async function translateText(text, lang, sourceLanguage = 'en') {
  if (!text || lang === sourceLanguage) return text
  const localTranslation = sourceLanguage === 'en' ? translateCatalogText(lang, text) : text
  if (localTranslation !== text) return localTranslation

  const googleUrl = new URL('https://translate.googleapis.com/translate_a/single')
  googleUrl.search = new URLSearchParams({ client: 'gtx', sl: sourceLanguage, tl: lang, dt: 't', q: text }).toString()
  const providers = [
    async signal => {
      const response = await fetch(googleUrl, { signal })
      if (!response.ok) throw new Error(`Google translation returned ${response.status}.`)
      const result = await response.json()
      return result?.[0]?.map(segment => segment?.[0] ?? '').join('')
    },
    async signal => {
      const response = await fetch('https://translate.argosopentech.com/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: sourceLanguage, target: lang, format: 'text' }),
        signal,
      })
      if (!response.ok) throw new Error(`Argos translation returned ${response.status}.`)
      const result = await response.json()
      return result.translatedText
    },
  ]
  const failures = []
  for (const request of providers) {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 8000)
    try {
      const translated = await request(controller.signal)
      if (translated?.trim()) return translated
      failures.push('The provider returned empty translated text.')
    } catch (error) {
      failures.push(error.message)
    } finally {
      window.clearTimeout(timeoutId)
    }
  }
  throw new Error(failures.join(' '))
}

function timeAgo(iso) {
  if (!iso) return ''
  const s = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return new Date(iso).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'2-digit' })
}

function LevelBadge({ level }) {
  const s = LEVEL_STYLE[level] || LEVEL_STYLE.Beginner
  return (
    <span className="badge" style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, fontSize: 11, fontWeight: 600 }}>
      {level}
    </span>
  )
}

function QuestionEditor({ questions, onChange, label }) {
  const updateQuestion = (index, updates) => {
    onChange(questions.map((question, questionIndex) =>
      questionIndex === index ? { ...question, ...updates } : question
    ))
  }

  return (
    <div className="d-grid gap-2">
      {questions.map((question, index) => (
        <details key={question.id || index} className="border rounded-3 p-3">
          <summary className="small fw-semibold">{label} {index + 1}: {question.prompt || 'Question needs a prompt'}</summary>
          <div className="mt-3">
            <label className="form-label small fw-semibold">Question</label>
            <input className="form-control form-control-sm mb-3" value={question.prompt}
              onChange={event => updateQuestion(index, { prompt: event.target.value })} />
            <div className="row g-2">
              {question.options.map((option, optionIndex) => (
                <div className="col-12 col-md-6" key={optionIndex}>
                  <label className="form-label small">Answer option {optionIndex + 1}</label>
                  <input className="form-control form-control-sm" value={option}
                    onChange={event => updateQuestion(index, {
                      options: question.options.map((value, i) => i === optionIndex ? event.target.value : value),
                    })} />
                </div>
              ))}
            </div>
            <label className="form-label small fw-semibold mt-3">Correct answer</label>
            <select className="form-select form-select-sm mb-3" value={question.answer_index}
              onChange={event => updateQuestion(index, { answer_index: Number(event.target.value) })}>
              {question.options.map((option, optionIndex) => (
                <option key={optionIndex} value={optionIndex}>Option {optionIndex + 1}: {option}</option>
              ))}
            </select>
            <label className="form-label small">Explanation</label>
            <textarea className="form-control form-control-sm" rows={2} value={question.explanation || ''}
              onChange={event => updateQuestion(index, { explanation: event.target.value })} />
          </div>
        </details>
      ))}
    </div>
  )
}

function CertificateCard({ certificate, onPrint, language = 'en' }) {
  if (!certificate) return null
  const fullName = certificate.user_full_name || certificate.full_name || ''
  const text = source => translateCatalogText(language, source)
  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden sport-education-certificate">
      <style>{`@media print {
        body * { visibility: hidden !important; }
        .sport-education-certificate, .sport-education-certificate * { visibility: visible !important; }
        .sport-education-certificate { position: absolute !important; inset: 0 auto auto 0 !important; width: 100% !important; box-shadow: none !important; }
        .sport-education-certificate button { display: none !important; }
      }`}</style>
      <div className="p-3 p-md-4 text-center" style={{ background: 'linear-gradient(135deg,#eff6ff,#ecfdf5)' }}>
        <img src={SPORTBRIDGE_LOGO} alt="SportBridge" style={{ width: 52, height: 52, objectFit: 'contain' }} />
        <div className="small text-uppercase fw-semibold text-primary mt-2">{text('SportBridge Certificate of Completion')}</div>
        <h3 className="h4 fw-bold mt-3 mb-1">{fullName}</h3>
        <div className="small text-muted">{text('has successfully completed')}</div>
        <div className="fw-bold fs-5 mt-1">{certificate.course_title}</div>
        <div className="small text-muted mt-2">
          Issued {certificate.issued_at ? new Date(certificate.issued_at).toLocaleDateString() : 'today'}
        </div>
        <div className="row g-2 mt-3 text-start">
          <div className="col-12 col-md-6">
            <div className="border rounded-3 bg-white p-2">
              <div className="small text-muted">{text('Certificate serial')}</div>
              <code className="user-select-all">{certificate.serial_number}</code>
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="border rounded-3 bg-white p-2">
              <div className="small text-muted">{text('Verification ID')}</div>
              <code className="user-select-all">{certificate.verification_id}</code>
            </div>
          </div>
        </div>
        <button className="btn btn-outline-primary btn-sm rounded-pill mt-3" onClick={onPrint}>
          <i className="bi bi-printer me-1" />{text('Print certificate')}
        </button>
      </div>
    </div>
  )
}

// ─── Author Card (shown inside course detail) ─────────────────────────────────
function AuthorCard({ authorId }) {
  const a = AUTHORS[authorId]
  if (!a) return null
  return (
    <div className="rounded-4 p-4 mb-4"
      style={{ background: a.logoBg, border: `1.5px solid ${a.logoColor}30` }}>
      <div className="d-flex gap-3 align-items-start flex-wrap">
        {/* Logo circle */}
        <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 60, height: 60, background: a.logoImg ? '#fff' : a.logoColor, color: '#fff', boxShadow: `0 4px 14px ${a.logoColor}44`, padding: a.logoImg ? 6 : 0, border: a.logoImg ? `2px solid ${a.logoColor}` : 'none' }}>
          {a.logoImg
            ? <img src={SPORTBRIDGE_LOGO} alt={a.name} style={{ width: 44, height: 44, objectFit: 'contain' }} />
            : <i className={`bi ${a.logo} fs-3`} />
          }
        </div>
        <div className="flex-grow-1">
          {/* Name + badge */}
          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
            <span className="fw-bold" style={{ fontSize: 16 }}>{a.name}</span>
            <span className="badge px-2 py-1 rounded-pill" style={{ background: a.badgeBg, color: '#fff', fontSize: 11 }}>
              <i className="bi bi-patch-check-fill me-1" />{a.badge}
            </span>
          </div>
          {/* Subtitle + location */}
          <div className="small fw-semibold mb-1" style={{ color: a.logoColor }}>{a.subtitle}</div>
          <div className="d-flex flex-wrap gap-3 mb-2" style={{ fontSize: 12, color: '#6b7280' }}>
            <span><i className="bi bi-geo-alt me-1" />{a.location}</span>
            <span><i className="bi bi-globe2 me-1" />{a.focus}</span>
            <span><i className="bi bi-collection-fill me-1" />{a.courses} courses</span>
          </div>
          {/* Bio */}
          <p className="small mb-2" style={{ color: '#374151', lineHeight: 1.65, maxWidth: 620 }}>{a.bio}</p>
          {/* Links */}
          <div className="d-flex flex-wrap gap-3">
            {a.email && (
              <a href={`mailto:${a.email}`} className="small text-decoration-none d-flex align-items-center gap-1" style={{ color: a.logoColor }}>
                <i className="bi bi-envelope-fill" />{a.email}
              </a>
            )}
            {a.phone && (
              <a href={`tel:${a.phone}`} className="small text-decoration-none d-flex align-items-center gap-1" style={{ color: a.logoColor }}>
                <i className="bi bi-telephone-fill" />{a.phone}
              </a>
            )}
            {a.website && (
              <a href={a.website} target="_blank" rel="noopener noreferrer" className="small text-decoration-none d-flex align-items-center gap-1" style={{ color: a.logoColor }}>
                <i className="bi bi-box-arrow-up-right" />{a.website.replace('https://', '')}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SportEducationPage({ supabase, user, userRole, onSignup, isAdmin }) {
  const [view,         setView]         = useState('list')
  const [selected,     setSelected]     = useState(null)
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [curriculum,   setCurriculum]   = useState(DEFAULT_COURSES)
  const [draftCurriculum, setDraftCurriculum] = useState([])
  const [editorCourseId, setEditorCourseId] = useState(DEFAULT_COURSES[0].id)
  const [curriculumError, setCurriculumError] = useState('')
  const [curriculumSaving, setCurriculumSaving] = useState(false)
  const [draftAssessments, setDraftAssessments] = useState({})
  const [dbCourses,    setDbCourses]    = useState([])
  const [loading,      setLoading]      = useState(true)
  const [form,         setForm]         = useState(EMPTY_FORM)
  const [coverImageFile, setCoverImageFile] = useState(null)
  const [authorLessons, setAuthorLessons] = useState([makeLessonDraft(1)])
  const [authorAssessment, setAuthorAssessment] = useState(null)
  const [editingCourseId, setEditingCourseId] = useState(null)
  const [saving,       setSaving]       = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')
  const [profileFullName, setProfileFullName] = useState('')
  const [profileRole, setProfileRole] = useState(userRole || '')
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('')
  const [lessonProgress, setLessonProgress] = useState([])
  const [courseAttempts, setCourseAttempts] = useState([])
  const [learningError, setLearningError] = useState('')
  const [assessmentSession, setAssessmentSession] = useState(null)
  const [assessmentAnswers, setAssessmentAnswers] = useState({})
  const [assessmentResult, setAssessmentResult] = useState(null)
  const [assessmentError, setAssessmentError] = useState('')
  const [assessmentBusy, setAssessmentBusy] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(null)
  const [userCertificates, setUserCertificates] = useState([])
  const [showMyCertificates, setShowMyCertificates] = useState(true)
  const [verifyId, setVerifyId] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [adminAttempts, setAdminAttempts] = useState([])
  const [adminCertificates, setAdminCertificates] = useState([])
  const [adminDashboardError, setAdminDashboardError] = useState('')
  const [search,       setSearch]       = useState('')
  const [topicFilter,  setTopicFilter]  = useState('')
  const [authorFilter, setAuthorFilter] = useState('')
  const [levelFilter,  setLevelFilter]  = useState('')
  const [displayLang,  setDisplayLang]  = useState('en')
  const [translated,   setTranslated]   = useState({})
  const [translatedDb, setTranslatedDb] = useState({})
  const [translating,  setTranslating]  = useState(false)
  const [translationWarning, setTranslationWarning] = useState('')
  const [adminTab,     setAdminTab]     = useState('pending')
  const [comments,     setComments]     = useState([])
  const [commentText,  setCommentText]  = useState('')
  const [commentBusy,  setCommentBusy]  = useState(false)
  const [selectedDb,   setSelectedDb]   = useState(null)

  const canCreate = Boolean(user)
  const isOfficialCourse = view === 'course' || (view === 'lesson' && Boolean(selected)) ||
    (view === 'assessment' && assessmentSession?.course_key?.startsWith('official:'))
  const currentCourse = isOfficialCourse
    ? selected
    : view === 'db-detail' || view === 'assessment' || view === 'lesson'
      ? selectedDb
      : null
  const currentCourseKey = view === 'assessment'
    ? assessmentSession?.course_key ?? ''
    : currentCourse
      ? `${isOfficialCourse ? 'official' : 'community'}:${currentCourse.id}`
      : ''
  const educationText = source => translateCatalogText(displayLang, source)
  const currentLessons = isOfficialCourse
    ? selected?.lessons_data ?? []
    : selectedDb?.lesson_data ?? []
  const currentCertificate = userCertificates.find(certificate => certificate.course_key === currentCourseKey)

  // Load the admin-managed curriculum override; bundled PDF-aligned content remains the fallback.
  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.from('sport_education_curriculum')
      .select('courses')
      .eq('id', 'official')
      .maybeSingle()
      .then(({ data, error: loadError }) => {
        if (!alive) return
        if (loadError) {
          setCurriculumError(loadError.message)
          return
        }
        if (data?.courses) {
          if (!Array.isArray(data.courses) || data.courses.some(course => !course?.id || !Array.isArray(course.lessons_data))) {
            setCurriculumError('The saved curriculum data is invalid. The bundled PDF-aligned curriculum is being shown.')
            return
          }
          setCurriculum(data.courses
            .map(course => ({ ...course, author: AUTHOR_BY_COURSE_ID[course.id] ?? course.author }))
            .sort((a, b) => a.num - b.num))
        }
      })
    return () => { alive = false }
  }, [supabase])

  useEffect(() => {
    if (!supabase || !user?.id) {
      setProfileFullName(user?.user_metadata?.full_name || user?.user_metadata?.name || '')
      setProfileRole(userRole || '')
      setProfileAvatarUrl(user?.user_metadata?.avatar_url || '')
      setUserCertificates([])
      return
    }

    let alive = true
    supabase.from('profiles').select('full_name,role,avatar_url').eq('id', user.id).maybeSingle()
      .then(({ data, error: profileError }) => {
        if (!alive) return
        if (profileError) {
          setLearningError(`Could not load your profile: ${profileError.message}`)
          return
        }
        setProfileFullName(data?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || '')
        setProfileRole(data?.role || userRole || '')
        setProfileAvatarUrl(data?.avatar_url || user.user_metadata?.avatar_url || '')
      })

    supabase.from('sport_education_certificates')
      .select('id,user_full_name,user_role,course_key,course_title,serial_number,verification_id,issued_at')
      .eq('user_id', user.id)
      .order('issued_at', { ascending: false })
      .then(({ data, error: certificateError }) => {
        if (!alive) return
        if (certificateError) {
          setLearningError(`Could not load your certificates: ${certificateError.message}`)
          return
        }
        setUserCertificates(data ?? [])
      })

    return () => { alive = false }
  }, [supabase, user?.id, user?.user_metadata?.full_name, user?.user_metadata?.name, user?.user_metadata?.avatar_url, userRole])

  useEffect(() => {
    if (!supabase || !user?.id || !currentCourseKey) {
      setLessonProgress([])
      setCourseAttempts([])
      return
    }

    let alive = true
    Promise.all([
      supabase.from('sport_education_lesson_progress')
        .select('lesson_number,lesson_title,completed_at')
        .eq('course_key', currentCourseKey)
        .eq('user_id', user.id),
      supabase.from('sport_education_attempts')
        .select('assessment_type,lesson_number,passed,score,question_count,completed_at')
        .eq('course_key', currentCourseKey)
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false }),
    ]).then(([progressResult, attemptsResult]) => {
      if (!alive) return
      if (progressResult.error || attemptsResult.error) {
        setLearningError(`Could not load course progress: ${(progressResult.error || attemptsResult.error).message}`)
        return
      }
      setLessonProgress(progressResult.data ?? [])
      setCourseAttempts(attemptsResult.data ?? [])
      setLearningError('')
    })

    return () => { alive = false }
  }, [supabase, user?.id, currentCourseKey])

  useEffect(() => {
    if (!isAdmin || view !== 'admin' || !supabase) return
    let alive = true
    Promise.all([
      supabase.from('sport_education_attempts')
        .select('id,user_full_name,user_role,course_title,assessment_type,lesson_number,score,question_count,passed,completed_at')
        .order('completed_at', { ascending: false }).limit(50),
      supabase.from('sport_education_certificates')
        .select('id,user_full_name,user_role,course_title,serial_number,verification_id,issued_at')
        .order('issued_at', { ascending: false }).limit(50),
    ]).then(([attemptResult, certificateResult]) => {
      if (!alive) return
      if (attemptResult.error || certificateResult.error) {
        setAdminDashboardError(`Could not load education records: ${(attemptResult.error || certificateResult.error).message}`)
        return
      }
      setAdminAttempts(attemptResult.data ?? [])
      setAdminCertificates(certificateResult.data ?? [])
      setAdminDashboardError('')
    })
    return () => { alive = false }
  }, [isAdmin, view, supabase])

  useEffect(() => {
    if (view !== 'assessment' || !assessmentSession?.expires_at) {
      setRemainingSeconds(null)
      return
    }
    const updateRemaining = () => {
      setRemainingSeconds(Math.max(0, Math.ceil((new Date(assessmentSession.expires_at).getTime() - Date.now()) / 1000)))
    }
    updateRemaining()
    const timerId = window.setInterval(updateRemaining, 1000)
    return () => window.clearInterval(timerId)
  }, [view, assessmentSession?.expires_at])

  // Load DB (community) courses
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let alive = true
    const q = isAdmin
      ? supabase.from('courses').select('*, profiles(full_name,role,avatar_url)').order('created_at', { ascending: false })
      : supabase.from('courses').select('*, profiles(full_name,role,avatar_url)').eq('status','approved').order('created_at', { ascending: false })
    q.then(({ data }) => { if (alive) { setDbCourses(data ?? []); setLoading(false) } })
    return () => { alive = false }
  }, [supabase, isAdmin])

  // Translate selected built-in course when language changes
  useEffect(() => {
    if (displayLang === 'en' || !selected) {
      setTranslated({})
      setTranslationWarning('')
      setTranslating(false)
      return
    }
    setTranslating(true)
    setTranslationWarning('')
    const c = selected
    let usedFallback = false
    const safelyTranslate = async text => {
      try {
        return await translateText(text, displayLang)
      } catch (error) {
        usedFallback = true
        console.error('Course text translation failed.', error)
        return translateCatalogText(displayLang, text)
      }
    }
    Promise.all([
      safelyTranslate(c.title),
      safelyTranslate(c.description),
      Promise.all(c.lessons_data.map(l => safelyTranslate(l.title))),
      Promise.all(c.lessons_data.map(l => safelyTranslate(l.note))),
      Promise.all(c.gains.map(g => safelyTranslate(g))),
      Promise.all(c.reflect.map(r => safelyTranslate(r))),
    ]).then(([tTitle, tDesc, tTitles, tNotes, tGains, tReflect]) => {
      setTranslated({ title: tTitle, description: tDesc, lessonTitles: tTitles, lessonNotes: tNotes, gains: tGains, reflect: tReflect })
      if (usedFallback) {
        setTranslationWarning('Some course material could not be translated because the translation service is unavailable. The page labels remain available in the selected language.')
      }
      setTranslating(false)
    })
  }, [displayLang, selected])

  useEffect(() => {
    if (view !== 'db-detail' || !selectedDb) {
      setTranslatedDb({})
      return
    }
    const course = selectedDb
    const sourceLanguage = course.language || 'en'
    if (displayLang === sourceLanguage) {
      setTranslatedDb({})
      setTranslationWarning('')
      setTranslating(false)
      return
    }

    let usedFallback = false
    setTranslating(true)
    const safelyTranslate = async text => {
      try {
        return await translateText(text, displayLang, sourceLanguage)
      } catch (error) {
        usedFallback = true
        console.error('Community course translation failed.', error)
        return sourceLanguage === 'en' ? translateCatalogText(displayLang, text) : text
      }
    }
    const lessons = course.lesson_data ?? []
    Promise.all([
      safelyTranslate(course.title),
      safelyTranslate(course.description),
      safelyTranslate(course.benefits || ''),
      safelyTranslate(course.content || ''),
      Promise.all(lessons.map(lesson => safelyTranslate(lesson.title))),
      Promise.all(lessons.map(lesson => safelyTranslate(lesson.note))),
    ]).then(([title, description, benefits, content, lessonTitles, lessonNotes]) => {
      setTranslatedDb({
        title,
        description,
        benefits,
        content,
        lessonTitles: Object.fromEntries(lessons.map((lesson, index) => [String(lesson.n), lessonTitles[index]])),
        lessonNotes: Object.fromEntries(lessons.map((lesson, index) => [String(lesson.n), lessonNotes[index]])),
      })
      if (usedFallback) {
        setTranslationWarning('Some course material could not be translated because the translation service is unavailable.')
      } else {
        setTranslationWarning('')
      }
      setTranslating(false)
    })
  }, [displayLang, selectedDb, view])

  // Filtering
  const filteredBuiltIn = curriculum.filter(c => {
    if (authorFilter === 'community' || (authorFilter && c.author !== authorFilter)) return false
    if (topicFilter && c.topic !== topicFilter) return false
    if (levelFilter && !c.lessons_data.some(l => l.level === levelFilter)) return false
    if (search) {
      const q = search.toLowerCase()
      return c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.lessons_data.some(l => l.title.toLowerCase().includes(q))
    }
    return true
  })

  const filteredDb = dbCourses.filter(c => {
    if (authorFilter && authorFilter !== 'community') return false
    if (topicFilter && !(c.topic||'').toLowerCase().includes(topicFilter)) return false
    if (search) {
      const q = search.toLowerCase()
      return (c.title||'').toLowerCase().includes(q) || (c.description||'').toLowerCase().includes(q)
    }
    return true
  })

  const pendingCourses  = dbCourses.filter(c => c.status === 'pending')
  const approvedCourses = dbCourses.filter(c => c.status === 'approved')
  const rejectedCourses = dbCourses.filter(c => c.status === 'rejected')
  const sportBridgeCourses = filteredBuiltIn.filter(course => course.author === 'sportbridge')
  const ofaCourses = filteredBuiltIn.filter(course => course.author === 'ofa')
  const totalMins  = curriculum.reduce((s, c) => s + c.minutes, 0)
  const hh = Math.floor(totalMins / 60), mm = totalMins % 60

  const reviewCourse = async (id, status) => {
    const { error: err } = await supabase.from('courses').update({ status, reviewed_at: new Date().toISOString() }).eq('id', id)
    if (err) { setError(err.message); return }
    setDbCourses(prev => prev.map(c => c.id === id ? { ...c, status } : c))
  }

  const loadComments = useCallback(async (courseId) => {
    if (!supabase || !courseId) return
    const { data } = await supabase.from('course_comments')
      .select('*, profiles(full_name, avatar_url)')
      .eq('course_id', courseId).order('created_at', { ascending: false })
    setComments(data ?? [])
  }, [supabase])

  const postComment = async () => {
    if (!commentText.trim() || !selectedDb) return
    setCommentBusy(true)
    const { data, error: err } = await supabase.from('course_comments').insert({
      course_id: selectedDb.id, user_id: user.id, content: commentText.trim()
    }).select('*, profiles(full_name, avatar_url)').single()
    setCommentBusy(false)
    if (!err && data) { setComments(p => [data, ...p]); setCommentText('') }
  }

  const openCreateCourse = () => {
    setEditingCourseId(null)
    setForm({ ...EMPTY_FORM })
    setCoverImageFile(null)
    setAuthorLessons([makeLessonDraft(1)])
    setAuthorAssessment(null)
    setError('')
    setView('create')
  }

  const openEditCommunityCourse = async (course) => {
    if (!isAdmin || !supabase) return
    const lessons = Array.isArray(course.lesson_data) ? course.lesson_data : []
    setEditingCourseId(course.id)
    setForm({
      title: course.title || '',
      topic: course.topic || '',
      description: course.description || '',
      benefits: course.benefits || '',
      content: course.content || '',
      language: course.language || 'en',
      tags: (course.tags || []).join(', '),
      author_bio: course.author_bio || '',
      author_qualifications: course.author_qualifications || '',
      cover_image: course.cover_image || '',
    })
    setCoverImageFile(null)
    setAuthorLessons(lessons.length ? lessons.map(lesson => ({ ...makeLessonDraft(lesson.n), ...lesson })) : [makeLessonDraft(1)])
    setAuthorAssessment(null)
    setError('')
    setView('create')

    const { data, error: assessmentLoadError } = await supabase.rpc('get_sport_education_course_assessments', {
      p_course_id: course.id,
    })
    if (assessmentLoadError) {
      setError(`Could not load course questions: ${assessmentLoadError.message}`)
      return
    }
    if (data) {
      setAuthorAssessment({ questions: data.questions, lesson_quizzes: data.lesson_quizzes })
    } else if (lessons.length >= 4) {
      setAuthorAssessment(buildCourseAssessment(lessons, user?.id))
    }
  }

  const updateAuthorLesson = (lessonIndex, updates) => {
    setAuthorLessons(current => current.map((lesson, index) =>
      index === lessonIndex ? { ...lesson, ...updates } : lesson
    ))
    setAuthorAssessment(null)
  }

  const addAuthorLesson = () => {
    setAuthorLessons(current => [...current, makeLessonDraft(current.length + 1)])
    setAuthorAssessment(null)
  }

  const removeAuthorLesson = (lessonIndex) => {
    setAuthorLessons(current => current
      .filter((_, index) => index !== lessonIndex)
      .map((lesson, index) => ({ ...lesson, n: index + 1 })))
    setAuthorAssessment(null)
  }

  const generateAuthorAssessment = () => {
    if (authorLessons.length < 4 || authorLessons.some(lesson => !lesson.title.trim() || !lesson.note.trim())) {
      setError('Add at least four complete lessons before generating the question bank.')
      return
    }
    setAuthorAssessment(buildCourseAssessment(authorLessons, user?.id))
    setError('')
  }

  const markLessonRead = async (lesson) => {
    if (!user?.id) {
      setLearningError('Sign in to save lesson progress.')
      onSignup?.()
      return
    }
    if (!supabase) {
      setLearningError('Lesson progress is unavailable because the database is not connected.')
      return
    }
    setLearningError('')
    const { data, error: markError } = await supabase.rpc('mark_sport_education_lesson_read', {
      p_course_key: currentCourseKey,
      p_lesson_number: lesson.n,
    })
    if (markError) {
      setLearningError(`Could not save lesson progress: ${markError.message}`)
      return
    }
    setLessonProgress(current => current.some(item => item.lesson_number === data.lesson_number)
      ? current
      : [...current, data])
  }

  const startAssessment = async ({ courseKey, assessmentType, lessonNumber = null }) => {
    if (!user?.id) {
      setAssessmentError('Sign in to take tests and receive certificates.')
      onSignup?.()
      return
    }
    if (!editingCourseId && !profileFullName.trim()) {
      setAssessmentError('Add your full name to your SportBridge profile before taking a test.')
      return
    }
    if (!supabase) {
      setAssessmentError('Assessments are unavailable because the database is not connected.')
      return
    }
    setAssessmentBusy(true)
    setAssessmentError('')
    const { data, error: startError } = await supabase.rpc('start_sport_education_assessment', {
      p_course_key: courseKey,
      p_assessment_type: assessmentType,
      p_lesson_number: lessonNumber,
    })
    if (startError) {
      setAssessmentBusy(false)
      setAssessmentError(startError.message)
      return
    }
    let usedFallback = false
    const safelyTranslate = async text => {
      try {
        return await translateText(text, displayLang, data.course_language || 'en')
      } catch (error) {
        usedFallback = true
        console.error('Assessment text translation failed.', error)
        return data.course_language === 'en' || !data.course_language
          ? translateCatalogText(displayLang, text)
          : text
      }
    }
    const courseTitle = await safelyTranslate(data.course_title)
    // Shuffle questions and each question's options per user for a unique exam experience.
    // The answer_index is updated to match the new option position after shuffling.
    const rngForExam = seededRng(
      (parseInt((user?.id || '').replace(/-/g,'').slice(0,8), 16) || Date.now()) +
      (data.attempt_id || '').replace(/-/g,'').charCodeAt(0) || 0
    )
    const rawQuestions = await Promise.all((data.questions ?? []).map(async question => ({
      ...question,
      prompt: await safelyTranslate(question.prompt),
      options: await Promise.all((question.options ?? []).map(safelyTranslate)),
    })))
    // Shuffle question order
    const shuffledQs = shuffleArray(rawQuestions, seededRng(rngForExam()))
    // Shuffle options within each question (keeping answer_index correct)
    const questions = shuffledQs.map((q, qi) => {
      const qRng = seededRng(rngForExam() + qi * 999)
      const indexed = q.options.map((opt, i) => ({ opt, isCorrect: i === q.answer_index }))
      const shuffled = shuffleArray(indexed, qRng)
      return {
        ...q,
        options: shuffled.map(x => x.opt),
        answer_index: shuffled.findIndex(x => x.isCorrect),
      }
    })
    if (usedFallback) {
      setTranslationWarning('Some assessment text could not be translated because the translation service is unavailable.')
    }
    setAssessmentSession({ ...data, course_title: courseTitle, questions })
    setAssessmentBusy(false)
    setAssessmentAnswers({})
    setAssessmentResult(null)
    setView('assessment')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submitAssessment = async (event) => {
    event.preventDefault()
    if (!assessmentSession || assessmentBusy) return
    setAssessmentBusy(true)
    setAssessmentError('')
    const answers = Object.entries(assessmentAnswers).map(([questionId, optionIndex]) => ({
      question_id: questionId,
      option_index: Number(optionIndex),
    }))
    const { data, error: submitError } = await supabase.rpc('submit_sport_education_assessment', {
      p_attempt_id: assessmentSession.attempt_id,
      p_answers: answers,
    })
    if (submitError) {
      setAssessmentBusy(false)
      setAssessmentError(submitError.message)
      return
    }
    let usedFallback = false
    const review = await Promise.all((data.review ?? []).map(async item => {
      if (!item.explanation || displayLang === 'en') return item
      try {
        return { ...item, explanation: await translateText(item.explanation, displayLang, assessmentSession.course_language || 'en') }
      } catch (error) {
        usedFallback = true
        console.error('Assessment explanation translation failed.', error)
        return {
          ...item,
          explanation: !assessmentSession.course_language || assessmentSession.course_language === 'en'
            ? translateCatalogText(displayLang, item.explanation)
            : item.explanation,
        }
      }
    }))
    if (usedFallback) {
      setTranslationWarning('Some assessment explanations could not be translated because the translation service is unavailable.')
    }
    const displayedResult = { ...data, review }
    setAssessmentBusy(false)
    setAssessmentResult(displayedResult)
    setCourseAttempts(current => [{
      assessment_type: data.assessment_type,
      lesson_number: data.lesson_number,
      passed: data.passed,
      score: data.score,
      question_count: data.question_count,
      completed_at: new Date().toISOString(),
    }, ...current])
    if (displayedResult?.certificate) {
      const certificate = {
        ...displayedResult.certificate,
        user_full_name: displayedResult.certificate.full_name,
        user_role: profileRole,
        course_key: assessmentSession.course_key,
      }
      setUserCertificates(current => [
        certificate,
        ...current.filter(item => item.course_key !== assessmentSession.course_key),
      ])
    }
  }

  const verifyCertificate = async (event) => {
    event.preventDefault()
    setVerificationResult(null)
    if (!verifyId.trim()) return
    if (!supabase) {
      setLearningError('Certificate verification is unavailable because the database is not connected.')
      return
    }
    const { data, error: verifyError } = await supabase.rpc('verify_sport_education_certificate', {
      p_verification_id: verifyId.trim(),
    })
    if (verifyError) {
      setLearningError(`Could not verify certificate: ${verifyError.message}`)
      return
    }
    setVerificationResult(data)
  }

  const saveCourse = async (e) => {
    e.preventDefault()
    if (!user?.id || !supabase) {
      setError('Sign in to create a course.')
      return
    }
    if (!editingCourseId && !profileFullName.trim()) {
      setError('Add your full name to your SportBridge profile before creating a course.')
      return
    }
    if (!form.title.trim() || !form.topic || !form.description.trim()) {
      setError('Title, topic and description are required.'); return
    }
    if (authorLessons.length < 4 || authorLessons.some(lesson => !lesson.title.trim() || !lesson.note.trim() || Number(lesson.time) < 1)) {
      setError('Add at least four lessons with a title, learning content, and valid duration.'); return
    }
    if (!authorAssessment || !validQuestionSet(authorAssessment.questions, 10) ||
      authorLessons.some(lesson => !validQuestionSet(authorAssessment.lesson_quizzes[String(lesson.n)], 5))) {
      setError('Generate the course question bank before submitting.'); return
    }
    setSaving(true); setError('')
    let uploadedCoverPath = null
    let coverImageUrl = form.cover_image || null
    if (coverImageFile) {
      const imageValidation = validateImage(coverImageFile)
      if (!imageValidation.ok) {
        setSaving(false)
        setError(imageValidation.error)
        return
      }
      const extension = coverImageFile.type === 'image/jpeg' ? 'jpg' : coverImageFile.type.split('/')[1]
      const imagePath = `${user.id}/sport-education/courses/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`
      const { data: uploaded, error: uploadError } = await supabase.storage
        .from('public-media')
        .upload(imagePath, imageValidation.file, { upsert: false, contentType: imageValidation.file.type })
      if (uploadError) {
        setSaving(false)
        setError(`Could not upload the course image: ${uploadError.message}`)
        return
      }
      uploadedCoverPath = uploaded.path
      coverImageUrl = supabase.storage.from('public-media').getPublicUrl(uploaded.path).data.publicUrl
    }
    const coursePayload = {
        title: form.title.trim(),
        topic: form.topic,
        description: form.description.trim(),
        benefits: form.benefits.trim() || null,
        content: form.content.trim() || null,
        language: form.language,
        tags: form.tags ? form.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
        author_display_name: profileFullName.trim(),
        author_bio: form.author_bio.trim() || null,
        author_qualifications: form.author_qualifications.trim() || null,
        cover_image: coverImageUrl,
        lesson_data: authorLessons.map(lesson => ({
          ...lesson,
          time: Number(lesson.time),
        })),
      }
    const { data, error: err } = editingCourseId
      ? await supabase.rpc('update_sport_education_course', {
          p_course_id: editingCourseId,
          p_course: coursePayload,
          p_questions: authorAssessment.questions,
          p_lesson_quizzes: authorAssessment.lesson_quizzes,
        })
      : await supabase.rpc('create_sport_education_course', {
          p_course: { ...coursePayload, author_display_name: profileFullName.trim() },
          p_questions: authorAssessment.questions,
          p_lesson_quizzes: authorAssessment.lesson_quizzes,
        })
    setSaving(false)
    if (err) {
      if (uploadedCoverPath) {
        const { error: cleanupError } = await supabase.storage.from('public-media').remove([uploadedCoverPath])
        setError(`Could not save the course: ${err.message}${cleanupError ? ` The uploaded image could not be removed: ${cleanupError.message}` : ''}`)
      } else {
        setError(err.message)
      }
      return
    }
    if (editingCourseId) {
      setDbCourses(previous => previous.map(course => course.id === editingCourseId
        ? { ...course, ...data, profiles: course.profiles }
        : course
      ))
      setEditingCourseId(null)
      setView('admin')
      setNotice('Course lessons and assessment questions have been updated.')
      return
    }
    setDbCourses(prev => [{ ...data, profiles: { full_name: profileFullName, role: profileRole, avatar_url: profileAvatarUrl } }, ...prev])
    setForm({ ...EMPTY_FORM })
    setCoverImageFile(null)
    setAuthorLessons([makeLessonDraft(1)])
    setAuthorAssessment(null)
    setView('list')
    setNotice(data.status === 'approved' ? 'Course published with its assessments.' : 'Course submitted with lessons and questions. An admin will review it before publishing.')
  }

  const openCurriculumEditor = async () => {
    setDraftCurriculum(JSON.parse(JSON.stringify(curriculum)))
    setEditorCourseId(curriculum[0]?.id ?? '')
    setCurriculumError('')
    setView('curriculum-admin')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (!supabase) {
      setCurriculumError('Connect Supabase and apply the Sport Education schema to edit curriculum assessments.')
      return
    }

    const { data, error: loadError } = await supabase
      .from('sport_education_assessments')
      .select('course_key,questions,lesson_quizzes')
      .like('course_key', 'official:%')
    if (loadError) {
      setCurriculumError(`Could not load assessment banks: ${loadError.message}`)
      return
    }

    const loadedBanks = Object.fromEntries((data ?? []).map(bank => [
      bank.course_key.replace(/^official:/, ''),
      { questions: bank.questions, lesson_quizzes: bank.lesson_quizzes },
    ]))
    setDraftAssessments(Object.fromEntries(curriculum.map(course => [
      course.id,
      loadedBanks[course.id] ?? buildCourseAssessment(course.lessons_data, user?.id),
    ])))
  }

  const updateDraftCourse = (updates) => {
    setDraftCurriculum(current => current.map(course =>
      course.id === editorCourseId ? { ...course, ...updates } : course
    ))
  }

  const updateDraftLesson = (lessonIndex, updates) => {
    const currentLesson = draftCurriculum.find(course => course.id === editorCourseId)?.lessons_data[lessonIndex]
    setDraftCurriculum(current => current.map(course => course.id === editorCourseId
      ? {
          ...course,
          lessons_data: course.lessons_data.map((lesson, index) =>
            index === lessonIndex ? { ...lesson, ...updates } : lesson
          ),
        }
      : course
    ))
    if (currentLesson && updates.n !== undefined && Number(updates.n) !== Number(currentLesson.n)) {
      setDraftAssessments(current => {
        const bank = current[editorCourseId]
        if (!bank?.lesson_quizzes?.[currentLesson.n]) return current
        const lessonQuizzes = { ...bank.lesson_quizzes }
        lessonQuizzes[updates.n] = lessonQuizzes[currentLesson.n]
        delete lessonQuizzes[currentLesson.n]
        return { ...current, [editorCourseId]: { ...bank, lesson_quizzes: lessonQuizzes } }
      })
    }
  }

  const updateDraftQuestions = (assessmentType, lessonNumber, questions) => {
    setDraftAssessments(current => {
      const bank = current[editorCourseId] ?? buildCourseAssessment(
        draftCurriculum.find(course => course.id === editorCourseId)?.lessons_data ?? [],
        user?.id
      )
      const lessonQuizzes = assessmentType === 'lesson'
        ? { ...bank.lesson_quizzes, [lessonNumber]: questions }
        : bank.lesson_quizzes
      return {
        ...current,
        [editorCourseId]: {
          ...bank,
          questions: assessmentType === 'final' ? questions : bank.questions,
          lesson_quizzes: lessonQuizzes,
        },
      }
    })
  }

  const regenerateDraftQuestions = () => {
    const course = draftCurriculum.find(item => item.id === editorCourseId)
    if (!course) return
    setDraftAssessments(current => ({
      ...current,
      [editorCourseId]: buildCourseAssessment(course.lessons_data, user?.id),
    }))
  }

  const saveCurriculum = async (e) => {
    e.preventDefault()
    if (!supabase || !user?.id) {
      setCurriculumError('An authenticated admin session is required to save curriculum changes.')
      return
    }

    const invalidCourse = draftCurriculum.some(course => {
      const lessonNumbers = course.lessons_data.map(lesson => Number(lesson.n))
      return !course.title?.trim() || !course.topic?.trim() || !course.description?.trim() ||
        !lessonNumbers.length ||
        course.lessons_data.some(lesson =>
          !lesson.title?.trim() || !lesson.note?.trim() || !Number.isInteger(Number(lesson.n)) || Number(lesson.n) < 1 ||
          !Number.isFinite(Number(lesson.time)) || Number(lesson.time) < 1
        ) ||
        new Set(lessonNumbers).size !== lessonNumbers.length ||
        lessonNumbers.slice().sort((a, b) => a - b).some((number, index) => number !== index + 1)
    })
    if (invalidCourse) {
      setCurriculumError('Each course needs a title, topic, description, and complete lessons with unique, consecutive order numbers starting at 1 and positive durations.')
      return
    }

    const invalidAssessment = draftCurriculum.some(course => {
      const assessment = draftAssessments[course.id]
      return !validQuestionSet(assessment?.questions, 10) ||
        course.lessons_data.some(lesson => !validQuestionSet(assessment?.lesson_quizzes?.[lesson.n], 5))
    })
    if (invalidAssessment) {
      setCurriculumError('Each course requires 10 valid final-exam questions and five valid quiz questions for every lesson.')
      return
    }

    const updatedCourses = draftCurriculum
      .map(course => {
        const lessons = course.lessons_data.slice().sort((a, b) => a.n - b.n)
        return {
          ...course,
          author: AUTHOR_BY_COURSE_ID[course.id] ?? course.author,
          num: Number(course.num),
          lessons_data: lessons,
          lessons: lessons.length,
          minutes: lessons.reduce((total, lesson) => total + Number(lesson.time || 0), 0),
        }
      })
      .sort((a, b) => a.num - b.num)
    const courseNumbers = updatedCourses.map(course => course.num)

    if (courseNumbers.some((num, index) => !Number.isInteger(num) || num < 1 || num > updatedCourses.length || courseNumbers.indexOf(num) !== index)) {
      setCurriculumError(`Course order must contain unique numbers from 1 to ${updatedCourses.length}.`)
      return
    }

    setCurriculumSaving(true)
    setCurriculumError('')
    const { error: saveError } = await supabase.from('sport_education_curriculum').upsert({
      id: 'official',
      courses: updatedCourses,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })

    if (saveError) {
      setCurriculumSaving(false)
      setCurriculumError(`Could not save curriculum: ${saveError.message}`)
      return
    }

    const assessmentRows = updatedCourses.map(course => ({
      course_key: `official:${course.id}`,
      questions: draftAssessments[course.id].questions,
      lesson_quizzes: draftAssessments[course.id].lesson_quizzes,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }))
    // Assessment banks are optional — if the table doesn't exist yet or times out,
    // still mark the curriculum as saved. Run supabase/sport-education-schema.sql
    // in the Supabase SQL Editor to enable assessment banks.
    let assessmentWarning = ''
    try {
      const { error: assessmentSaveError } = await supabase
        .from('sport_education_assessments')
        .upsert(assessmentRows, { onConflict: 'course_key' })
      if (assessmentSaveError) {
        const isTableMissing = assessmentSaveError.message?.includes('does not exist') ||
          assessmentSaveError.code === '42P01'
        const isTimeout = assessmentSaveError.message?.includes('timed out') ||
          assessmentSaveError.message?.includes('TimeoutError')
        const isRlsBlock = assessmentSaveError.code === '42501' ||
          assessmentSaveError.message?.includes('violates row-level security') ||
          assessmentSaveError.message?.includes('new row violates')
        assessmentWarning = isTableMissing
          ? 'Assessment banks not saved — run supabase/sport-education-schema.sql in Supabase SQL Editor to create the table.'
          : isRlsBlock
          ? 'Assessment banks not saved — your admin JWT needs app_metadata.role set. Run this SQL in Supabase: UPDATE auth.users SET raw_app_meta_data = raw_app_meta_data || \'{"role":"super_admin"}\'::jsonb WHERE email = \'sportbridge.online@gmail.com\'; Then sign out and sign back in.'
          : isTimeout
          ? 'Assessment banks not saved — request timed out. Check your internet connection and try again.'
          : `Assessment banks not saved: ${assessmentSaveError.message}`
      }
    } catch (err) {
      console.error('Could not save curriculum assessment banks.', err)
      assessmentWarning = `Assessment banks not saved — run supabase/sport-education-schema.sql to enable them. ${err.message || ''}`.trim()
    }

    setCurriculumSaving(false)
    setCurriculum(updatedCourses)

    if (assessmentWarning) {
      setNotice('Curriculum saved. ⚠️ ' + assessmentWarning)
    } else {
      setNotice('The official curriculum has been updated.')
    }
    setView('list')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openCourse = (course) => {
    setSelected(course); setSelectedDb(null)
    setTranslated({})
    setView('course')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openDb = (course) => {
    setSelectedDb(course); setSelected(null)
    loadComments(course.id)
    setView('db-detail')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openLesson = (lesson) => {
    setSelectedLesson(lesson)
    setLearningError('')
    setAssessmentError('')
    setView('lesson')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const returnToCourse = () => {
    setView(selected ? 'course' : 'db-detail')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setView('list'); setSelected(null); setSelectedDb(null)
    setSelectedLesson(null)
    setTranslated({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const returnToAssessmentCourse = () => {
    setAssessmentError('')
    if (assessmentSession?.assessment_type === 'lesson' && selectedLesson) {
      setView('lesson')
    } else {
      setView(assessmentSession?.course_key?.startsWith('official:') ? 'course' : 'db-detail')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const printCertificate = () => window.print()

  if (view === 'assessment' && assessmentSession) {
    const reviewByQuestion = new Map((assessmentResult?.review ?? []).map(item => [item.question_id, item]))
    const passed = assessmentResult?.passed
    const certificate = assessmentResult?.certificate || currentCertificate
    return (
      <div className="mx-auto" dir={displayLang === 'ar' ? 'rtl' : 'ltr'} style={{ maxWidth: 900 }}>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2"
          onClick={returnToAssessmentCourse} style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> {educationText('Back to course')}
        </button>
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
            <div>
              <span className="badge rounded-pill bg-primary-subtle text-primary mb-2">
                {assessmentSession.assessment_type === 'lesson'
                  ? `${educationText('Lesson')} ${assessmentSession.lesson_number} ${educationText('Quiz')}`
                  : `${educationText('Course')} ${educationText('Final exam')}`}
              </span>
              <h1 className="h4 fw-bold mb-1">{assessmentSession.course_title}</h1>
              <p className="small text-muted mb-0">
                {assessmentSession.question_count} {educationText('questions')} · {assessmentSession.pass_percent}% {educationText('to pass')}
              </p>
            </div>
            {remainingSeconds !== null && !assessmentResult && (
              <div className={`badge rounded-pill fs-6 ${remainingSeconds < 60 ? 'text-bg-danger' : 'text-bg-dark'}`} aria-live="polite">
                <i className="bi bi-clock me-1" />
                {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}
              </div>
            )}
          </div>

          {assessmentError && <div className="alert alert-danger mt-4 mb-0" role="alert">{assessmentError}</div>}

          {!assessmentResult ? (
            <form onSubmit={submitAssessment} className="mt-4">
              <div className="d-grid gap-3">
                {(assessmentSession.questions ?? []).map((question, index) => (
                  <fieldset key={question.id} className="border rounded-4 p-3 p-md-4">
                    <legend className="float-none w-auto px-2 small fw-bold text-primary">{educationText('Question')} {index + 1}</legend>
                    <div className="fw-semibold mb-3">{question.prompt}</div>
                    <div className="d-grid gap-2">
                      {(question.options ?? []).map((option, optionIndex) => (
                        <label key={optionIndex} className="d-flex align-items-start gap-2 border rounded-3 p-3"
                          style={{ cursor: 'pointer', background: Number(assessmentAnswers[question.id]) === optionIndex ? '#eff6ff' : '#fff' }}>
                          <input className="form-check-input mt-1" type="radio" name={`answer-${question.id}`}
                            value={optionIndex} checked={Number(assessmentAnswers[question.id]) === optionIndex}
                            onChange={() => setAssessmentAnswers(current => ({ ...current, [question.id]: optionIndex }))}
                            required />
                          <span className="small">{option}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
              <button className="btn btn-primary rounded-pill px-4 mt-4" type="submit"
                disabled={assessmentBusy || (remainingSeconds !== null && remainingSeconds <= 0)}>
                {assessmentBusy
                  ? <><span className="spinner-border spinner-border-sm me-2" />{educationText('Submitting…')}</>
                  : <><i className="bi bi-check2-circle me-2" />{educationText('Submit answers')}</>}
              </button>
            </form>
          ) : (
            <div className="mt-4">
              <div className={`alert ${passed ? 'alert-success' : 'alert-warning'} d-flex align-items-start gap-3`}>
                <i className={`bi ${passed ? 'bi-patch-check-fill' : 'bi-arrow-repeat'} fs-4`} />
                <div>
                  <div className="fw-bold">{passed ? educationText('Assessment passed') : educationText('Not passed yet')}</div>
                  <div className="small">
                    {educationText('Score')}: {assessmentResult.score}/{assessmentResult.question_count} ({Math.round(assessmentResult.score * 100 / assessmentResult.question_count)}%)
                    {' · '}{educationText('required')}: {assessmentResult.pass_percent}%
                  </div>
                </div>
              </div>
              <div className="d-grid gap-2 mb-4">
                {(assessmentSession.questions ?? []).map((question, index) => {
                  const review = reviewByQuestion.get(question.id)
                  const answerIndex = review?.correct_option
                  return (
                    <div key={question.id} className={`border rounded-3 p-3 ${review?.selected_option === answerIndex ? 'border-success' : 'border-warning'}`}>
                      <div className="small fw-semibold">{index + 1}. {question.prompt}</div>
                      <div className="small mt-2">{educationText('Correct answer')}: {question.options?.[answerIndex]}</div>
                      {review?.explanation && <div className="small text-muted mt-1">{review.explanation}</div>}
                    </div>
                  )
                })}
              </div>
              {assessmentResult.assessment_type === 'final' && passed && certificate && (
                <CertificateCard certificate={certificate} onPrint={printCertificate} language={displayLang} />
              )}
              <button className="btn btn-outline-primary rounded-pill px-4 mt-3" onClick={returnToAssessmentCourse}>
                {educationText('Continue learning')}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (view === 'lesson' && currentCourse && selectedLesson) {
    const isComplete = lessonProgress.some(progress => progress.lesson_number === selectedLesson.n)
    const quizPassed = courseAttempts.some(attempt => attempt.assessment_type === 'lesson' &&
      attempt.lesson_number === selectedLesson.n && attempt.passed)
    const lessonIndex = currentLessons.findIndex(lesson => lesson.n === selectedLesson.n)
    const lessonTitle = isOfficialCourse
      ? translated.lessonTitles?.[lessonIndex] || selectedLesson.title
      : translatedDb.lessonTitles?.[String(selectedLesson.n)] || selectedLesson.title
    const lessonNote = isOfficialCourse
      ? translated.lessonNotes?.[lessonIndex] || selectedLesson.note
      : translatedDb.lessonNotes?.[String(selectedLesson.n)] || selectedLesson.note
    return (
      <div dir={displayLang === 'ar' ? 'rtl' : 'ltr'} className="mx-auto" style={{ maxWidth: 960 }}>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2"
          onClick={returnToCourse} style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> {educationText('Back to course')}
        </button>
        <article className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="p-4 p-md-5 text-white" style={{ background: `linear-gradient(135deg, ${isOfficialCourse ? currentCourse.color : '#1e40af'}, #0f172a)` }}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <img src={SPORTBRIDGE_LOGO} alt="SportBridge" width="44" height="44" className="bg-white rounded-3 p-1" />
              <div>
                <div className="small text-white-50">{currentCourse.title}</div>
                <div className="badge rounded-pill bg-white text-primary">{educationText('Lesson')} {selectedLesson.n} / {currentLessons.length}</div>
              </div>
            </div>
            <h1 className="h3 fw-bold mb-2">{lessonTitle}</h1>
            <div className="small opacity-75">
              {selectedLesson.time} {educationText('minutes')} · {educationText(selectedLesson.level)} · {educationText(selectedLesson.for)}
            </div>
          </div>
          <div className="card-body p-4 p-md-5">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-4">
              <span className="small fw-semibold text-muted">{educationText('View in:')}</span>
              {SUPPORTED_LANGS.map(language => (
                <button key={language.code} className={`btn btn-sm rounded-pill ${displayLang === language.code ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setDisplayLang(language.code)}>{language.label}</button>
              ))}
              {translating && <span className="small text-muted"><span className="spinner-border spinner-border-sm me-1" />{educationText('Translating…')}</span>}
            </div>
            {translationWarning && <div className="small text-warning-emphasis mb-3" role="status">{educationText(translationWarning)}</div>}
            <h2 className="h6 fw-bold mb-3">{educationText('Lesson content')}</h2>
            <div className="rounded-4 p-3 p-md-4 mb-4" style={{ background: '#f8fafc', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {lessonNote}
            </div>
            {learningError && <div className="alert alert-danger small" role="alert">{learningError}</div>}
            {assessmentError && <div className="alert alert-danger small" role="alert">{assessmentError}</div>}
            <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
              <button className={`btn rounded-pill px-4 ${isComplete ? 'btn-success' : 'btn-primary'}`}
                onClick={() => markLessonRead(selectedLesson)} disabled={assessmentBusy || isComplete}>
                <i className={`bi ${isComplete ? 'bi-check2-circle' : 'bi-check-circle'} me-2`} />
                {isComplete ? educationText('DONE') : educationText('Mark lesson DONE')}
              </button>
              <button className={`btn rounded-pill px-4 ${quizPassed ? 'btn-success' : 'btn-outline-primary'}`}
                onClick={() => startAssessment({
                  courseKey: currentCourseKey,
                  assessmentType: 'lesson',
                  lessonNumber: selectedLesson.n,
                })}
                disabled={!isComplete || assessmentBusy}>
                <i className={`bi ${quizPassed ? 'bi-patch-check-fill' : 'bi-question-circle'} me-2`} />
                {quizPassed ? educationText('Quiz passed') : educationText('Take lesson quiz')}
              </button>
            </div>
          </div>
        </article>
        <div className="d-flex justify-content-between gap-2 mt-3">
          <button className="btn btn-link btn-sm" disabled={lessonIndex <= 0}
            onClick={() => openLesson(currentLessons[lessonIndex - 1])}>
            <i className="bi bi-chevron-left me-1" />{educationText('Previous lesson')}
          </button>
          <button className="btn btn-link btn-sm" disabled={lessonIndex < 0 || lessonIndex >= currentLessons.length - 1}
            onClick={() => openLesson(currentLessons[lessonIndex + 1])}>
            {educationText('Next lesson')}<i className="bi bi-chevron-right ms-1" />
          </button>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ─── Course Detail View ────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  if (view === 'course' && selected) {
    const c  = selected
    const T  = translated
    const a  = AUTHORS[c.author]
    const tTitle = T.title || c.title
    const tDesc  = T.description || c.description
    const cTotalMins = c.lessons_data.reduce((s, l) => s + l.time, 0)
    const levels = [...new Set(c.lessons_data.map(l => l.level))]
    const readCount = c.lessons_data.filter(lesson =>
      lessonProgress.some(progress => progress.lesson_number === lesson.n)
    ).length
    const passedQuizCount = c.lessons_data.filter(lesson =>
      courseAttempts.some(attempt => attempt.assessment_type === 'lesson' &&
        attempt.lesson_number === lesson.n && attempt.passed)
    ).length
    const finalPassed = courseAttempts.some(attempt => attempt.assessment_type === 'final' && attempt.passed)

    return (
      <div dir={displayLang === 'ar' ? 'rtl' : 'ltr'}>
        {/* ── Back button */}
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={goBack}
          style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> {educationText('Back to Sport Education')}
        </button>

        {/* ── Hero banner */}
        <div className="rounded-4 mb-4 position-relative overflow-hidden text-white"
          style={{ background: `linear-gradient(135deg, ${c.color}f5 0%, ${c.color}bb 60%, #0f172a 100%)` }}>
          {/* Background icon watermark */}
          <div className="position-absolute top-0 end-0 p-5 opacity-10 d-none d-md-block"
            style={{ transform: 'rotate(-10deg)' }}>
            <i className={`bi ${c.icon}`} style={{ fontSize: 140 }} />
          </div>

          <div className="p-4 p-md-5">
            <img src={SPORTBRIDGE_LOGO} alt="SportBridge" width="38" height="38" className="mb-3 rounded-3 bg-white p-1" />
            {/* Course num + author breadcrumb */}
            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
              <span className="badge px-3 py-2 rounded-pill" style={{ background: 'rgba(255,255,255,0.18)', fontSize: 11, letterSpacing: 0.5 }}>
                {educationText('Course')} {c.num} / {curriculum.length}
              </span>
              <span className="d-flex align-items-center gap-1 badge px-3 py-2 rounded-pill"
                style={{ background: `${a?.logoColor}33`, color: '#fff', fontSize: 11 }}>
                {a?.logoImg
                  ? <img src={SPORTBRIDGE_LOGO} alt={a?.name} style={{ width: 12, height: 12, objectFit: 'contain' }} />
                  : <i className={`bi ${a?.logo}`} style={{ fontSize: 11 }} />
                }
                {a?.name}
              </span>
            </div>

            {/* Title */}
            <h1 className="h3 fw-bold mb-2" style={{ lineHeight: 1.25 }}>
              {translating && <span className="spinner-border spinner-border-sm me-2 opacity-75" />}
              {tTitle}
            </h1>
            <p className="mb-4 opacity-90" style={{ maxWidth: 620, fontSize: 15 }}>{tDesc}</p>

            {/* Stat pills */}
            <div className="d-flex flex-wrap gap-2">
              {[
                { icon:'bi-collection-fill', val:`${c.lessons} ${educationText('Lessons')}` },
                { icon:'bi-clock-fill',      val:`${cTotalMins} min`    },
                { icon:'bi-award-fill',      val: educationText('Free · Verified') },
                ...levels.map(lv => ({ icon:'bi-bar-chart-fill', val: educationText(lv) })),
              ].map((s, i) => (
                <span key={i} className="badge px-3 py-2 d-flex align-items-center gap-1"
                  style={{ background: 'rgba(255,255,255,0.18)', fontSize: 12 }}>
                  <i className={`bi ${s.icon}`} />{s.val}
                </span>
              ))}
            </div>
          </div>
        </div>

        <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4" aria-label={educationText('Your course progress')}>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div>
              <div className="fw-bold">{educationText('Your course progress')}</div>
              <div className="small text-muted">
                {readCount}/{c.lessons} {educationText('lessons read')} · {passedQuizCount}/{c.lessons} {educationText('lesson quizzes passed')}
              </div>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button className="btn btn-sm btn-outline-primary rounded-pill"
                onClick={() => startAssessment({ courseKey: currentCourseKey, assessmentType: 'final' })}
                disabled={assessmentBusy || readCount < c.lessons || passedQuizCount < c.lessons || finalPassed || Boolean(currentCertificate)}>
                {currentCertificate || finalPassed
                  ? <><i className="bi bi-patch-check-fill me-1" />{educationText('Final exam passed')}</>
                  : <><i className="bi bi-card-checklist me-1" />{readCount < c.lessons || passedQuizCount < c.lessons ? educationText('Complete lessons and quizzes first') : educationText('Start final exam')}</>}
              </button>
            </div>
          </div>
          <div className="progress mt-3" role="progressbar" aria-label="Course completion"
            aria-valuenow={Math.round(((readCount + passedQuizCount) / (c.lessons * 2)) * 100)} aria-valuemin="0" aria-valuemax="100">
            <div className="progress-bar" style={{ width: `${Math.round(((readCount + passedQuizCount) / (c.lessons * 2)) * 100)}%` }} />
          </div>
          {currentCertificate && <div className="mt-3"><CertificateCard certificate={currentCertificate} onPrint={printCertificate} language={displayLang} /></div>}
          {(learningError || assessmentError) && (
            <div className="alert alert-danger small py-2 mt-3 mb-0" role="alert">{learningError || assessmentError}</div>
          )}
        </section>

        <section className="mb-4" aria-labelledby="course-assessment-heading">
          <div className="d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-patch-check-fill text-primary" aria-hidden="true" />
            <h2 id="course-assessment-heading" className="h6 fw-bold mb-0">{educationText('Tests & certificate')}</h2>
            <span className="badge rounded-pill bg-light text-secondary border">{educationText('From the curriculum guide')}</span>
          </div>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="h-100 rounded-4 p-3" style={{ background: '#eff6ff' }}>
                <div className="small fw-bold text-primary mb-1"><i className="bi bi-question-circle me-2" />{educationText('LESSON QUIZZES')}</div>
                <div className="fw-semibold">{educationText('5 questions · 60% to pass')}</div>
                <div className="small text-muted mt-1">{educationText('Pass each lesson quiz. Retakes are allowed.')}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="h-100 rounded-4 p-3" style={{ background: '#fffbeb' }}>
                <div className="small fw-bold mb-1" style={{ color: '#b45309' }}><i className="bi bi-card-checklist me-2" />{educationText('COURSE EXAM')}</div>
                <div className="fw-semibold">{educationText('10 questions · 70% · 20 minutes')}</div>
                <div className="small text-muted mt-1">{educationText('Three final-exam attempts per day.')}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="h-100 rounded-4 p-3" style={{ background: '#ecfdf5' }}>
                <div className="small fw-bold text-success mb-1"><i className="bi bi-award me-2" />{educationText('COURSE CERTIFICATE')}</div>
                <div className="fw-semibold">{educationText('Earn after passing the final exam')}</div>
                <div className="small text-muted mt-1">{educationText('Includes your full name, a unique serial, and a verification ID.')}</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Language picker */}
        <div className="card border-0 shadow-sm p-3 mb-4 rounded-3">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <i className="bi bi-translate text-muted" />
            <span className="small fw-semibold text-muted me-1">{educationText('View in:')}</span>
            {SUPPORTED_LANGS.map(l => (
              <button key={l.code}
                className={`btn btn-sm rounded-pill ${displayLang === l.code ? 'btn-primary' : 'btn-outline-secondary'}`}
                style={{ fontSize: 12, padding: '3px 12px' }}
                onClick={() => setDisplayLang(l.code)}>
                {l.label}
              </button>
            ))}
            {translating && (
              <span className="text-muted small ms-2 d-flex align-items-center gap-1">
                <span className="spinner-border spinner-border-sm" />{educationText('Translating…')}
              </span>
            )}
          </div>
          {translationWarning && <div className="small text-warning-emphasis mt-2" role="status">{educationText(translationWarning)}</div>}
        </div>

        {/* ── Gains + Reflect */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="card border-0 h-100 p-4 rounded-4" style={{ background: c.colorLight }}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 32, height: 32, background: c.color }}>
                  <i className="bi bi-check2-all text-white" style={{ fontSize: 14 }} />
                </div>
                <span className="fw-bold small" style={{ color: c.color, letterSpacing: 0.4 }}>{educationText('WHAT YOU WILL GAIN')}</span>
              </div>
              <ul className="mb-0 ps-3">
                {(T.gains || c.gains).map((g, i) => (
                  <li key={i} className="small mb-2" style={{ color: '#374151', lineHeight: 1.6 }}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="card border-0 h-100 p-4 rounded-4" style={{ background: '#f8fafc' }}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 32, height: 32, background: '#2563eb' }}>
                  <i className="bi bi-question-lg text-white" style={{ fontSize: 14 }} />
                </div>
                <span className="fw-bold small" style={{ color: '#2563eb', letterSpacing: 0.4 }}>{educationText('REFLECT & SELF-CHECK')}</span>
              </div>
              <ul className="mb-0 ps-3">
                {(T.reflect || c.reflect).map((r, i) => (
                  <li key={i} className="small mb-2" style={{ color: '#374151', lineHeight: 1.6 }}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── Lessons table */}
        <div className="card border-0 shadow-sm overflow-hidden mb-4 rounded-4">
          <div className="d-flex align-items-center gap-2 px-4 py-3"
            style={{ background: c.colorLight, borderBottom: `2px solid ${c.color}22` }}>
            <div className="rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: 28, height: 28, background: c.color }}>
              <i className={`bi ${c.icon} text-white`} style={{ fontSize: 12 }} />
            </div>
            <span className="fw-bold small" style={{ color: c.color }}>
              {c.lessons} {educationText('Lessons').toUpperCase()} · {cTotalMins} min
            </span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0" style={{ fontSize: 13 }}>
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  <th className="ps-4" style={{ width: 44, color: '#6b7280' }}>#</th>
                  <th style={{ color: '#6b7280' }}>{educationText('Lesson')}</th>
                  <th style={{ width: 72, color: '#6b7280' }}>{educationText('Time')}</th>
                  <th style={{ width: 120, color: '#6b7280' }}>{educationText('Level')}</th>
                  <th style={{ width: 72, color: '#6b7280' }}>{educationText('For')}</th>
                  <th style={{ minWidth: 250, color: '#6b7280' }}>{educationText('Progress & quiz')}</th>
                </tr>
              </thead>
              <tbody>
                {c.lessons_data.map((l, idx) => {
                  const tLTitle = T.lessonTitles?.[idx] || l.title
                  const tLNote  = T.lessonNotes?.[idx]  || l.note
                  const isRead = lessonProgress.some(progress => progress.lesson_number === l.n)
                  return (
                    <tr key={l.n}>
                      <td className="ps-4 align-middle">
                        <span className="fw-bold d-flex align-items-center justify-content-center rounded-circle"
                          style={{ width: 26, height: 26, background: c.colorLight, color: c.color, fontSize: 12 }}>
                          {l.n}
                        </span>
                      </td>
                      <td className="align-middle py-3">
                        <div className="fw-semibold mb-1">{tLTitle}</div>
                        <div className="text-muted" style={{
                          fontSize: 12,
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>{tLNote}</div>
                      </td>
                      <td className="align-middle text-muted small">{l.time} min</td>
                      <td className="align-middle"><LevelBadge level={l.level} /></td>
                      <td className="align-middle text-muted small">{l.for}</td>
                      <td className="align-middle">
                        <div className="d-flex gap-2 flex-wrap">
                          {isRead && <span className="badge rounded-pill text-bg-success align-self-center">{educationText('DONE')}</span>}
                          <button className="btn btn-sm btn-outline-primary rounded-pill"
                            onClick={() => openLesson(l)} disabled={assessmentBusy}>
                            <i className="bi bi-book-half me-1" />{educationText('View lesson')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── About the Author */}
        <div className="d-flex align-items-center gap-2 mb-3">
          <div className="rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 28, height: 28, background: '#0f172a' }}>
            <i className="bi bi-person-workspace text-white" style={{ fontSize: 12 }} />
          </div>
          <span className="fw-bold small text-uppercase" style={{ letterSpacing: 1, color: '#374151' }}>
            {educationText('About the Course Author')}
          </span>
        </div>
        <AuthorCard authorId={c.author} />

        {/* ── Disclaimer */}
        <div className="p-3 rounded-3 mt-2" style={{ background: '#f8fafc', fontSize: 11, color: '#9ca3af', lineHeight: 1.6 }}>
          <i className="bi bi-info-circle me-1" />
          Curriculum content is for education only. Health, nutrition, injury and first-aid lessons are general guidance and do not replace advice from a qualified professional. SportBridge is not affiliated with FIFA, WADA, CAF, UEFA or the NPFL.
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ─── DB Course Detail ──────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  if (view === 'db-detail' && selectedDb) {
    const c = selectedDb
    const communityLessons = Array.isArray(c.lesson_data) ? c.lesson_data : []
    const readCount = communityLessons.filter(lesson =>
      lessonProgress.some(progress => progress.lesson_number === lesson.n)
    ).length
    const passedQuizCount = communityLessons.filter(lesson =>
      courseAttempts.some(attempt => attempt.assessment_type === 'lesson' &&
        attempt.lesson_number === lesson.n && attempt.passed)
    ).length
    const finalPassed = courseAttempts.some(attempt => attempt.assessment_type === 'final' && attempt.passed)
    return (
      <div dir={displayLang === 'ar' ? 'rtl' : 'ltr'}>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={goBack}
          style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> {educationText('Back to Sport Education')}
        </button>
        <div className="card border-0 shadow-sm overflow-hidden mb-4 rounded-4">
          <div className="p-4 p-md-5" style={{ background: 'linear-gradient(135deg,#1e40af,#2563eb)' }}>
            <div className="text-white">
              <span className="badge mb-2 rounded-pill" style={{ background: 'rgba(255,255,255,0.2)', fontSize: 11 }}>{c.topic}</span>
              <h2 className="h4 fw-bold mb-1">{translatedDb.title || c.title}</h2>
              <div className="small opacity-75 d-flex align-items-center gap-2">
                {c.profiles?.avatar_url && (
                  <img src={c.profiles.avatar_url} alt="" width="24" height="24" className="rounded-circle object-fit-cover" />
                )}
                By {c.author_display_name || c.profiles?.full_name || 'Community member'} · {timeAgo(c.created_at)}
              </div>
            </div>
            {c.cover_image && <img src={c.cover_image} alt={`${c.title} course image`} className="w-100 object-fit-cover" style={{ maxHeight: 280 }} />}
          </div>
          <div className="card-body p-4 p-md-5">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
              <span className="small fw-semibold text-muted">{educationText('View in:')}</span>
              {SUPPORTED_LANGS.map(language => (
                <button key={language.code} className={`btn btn-sm rounded-pill ${displayLang === language.code ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setDisplayLang(language.code)}>{language.label}</button>
              ))}
              {translating && <span className="small text-muted"><span className="spinner-border spinner-border-sm me-1" />{educationText('Translating…')}</span>}
            </div>
            {translationWarning && <div className="small text-warning-emphasis mb-3" role="status">{educationText(translationWarning)}</div>}
            {(translatedDb.description || c.description) && <p className="text-muted mb-4">{translatedDb.description || c.description}</p>}
            {c.benefits && (
              <div className="mb-4">
                <div className="fw-bold small mb-2 text-primary">WHAT YOU WILL GAIN</div>
                <p className="small text-muted">{translatedDb.benefits || c.benefits}</p>
              </div>
            )}
            {c.content && (
              <div className="mb-4">
                <div className="fw-bold small mb-2">COURSE CONTENT</div>
                <div className="p-3 rounded-3" style={{ background: 'var(--bs-secondary-bg)', fontSize: 13, whiteSpace: 'pre-wrap' }}>{translatedDb.content || c.content}</div>
              </div>
            )}
            {(c.author_bio || c.author_qualifications) && (
              <div className="rounded-3 bg-light p-3 mb-4">
                <div className="d-flex align-items-center gap-2 fw-bold small mb-2">
                  {c.profiles?.avatar_url
                    ? <img src={c.profiles.avatar_url} alt="" width="36" height="36" className="rounded-circle object-fit-cover" />
                    : <i className="bi bi-person-circle text-primary fs-4" />}
                  <span><i className="bi bi-person-vcard me-2 text-primary" />{c.author_display_name || c.profiles?.full_name || 'Course author'}</span>
                </div>
                {c.author_bio && <p className="small mb-2">{c.author_bio}</p>}
                {c.author_qualifications && <div className="small text-muted"><strong>Experience:</strong> {c.author_qualifications}</div>}
              </div>
            )}
            {communityLessons.length > 0 && (
              <section aria-label="Community course lessons">
                <div className="card border-0 bg-light rounded-4 p-3 p-md-4 mb-4">
                  <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div>
                      <div className="fw-bold">{educationText('Your course progress')}</div>
                      <div className="small text-muted">{readCount}/{communityLessons.length} {educationText('lessons read')} · {passedQuizCount}/{communityLessons.length} {educationText('lesson quizzes passed')}</div>
                    </div>
                    <button className="btn btn-sm btn-outline-primary rounded-pill"
                      onClick={() => startAssessment({ courseKey: currentCourseKey, assessmentType: 'final' })}
                      disabled={assessmentBusy || readCount < communityLessons.length || passedQuizCount < communityLessons.length || finalPassed || Boolean(currentCertificate)}>
                      {currentCertificate || finalPassed ? educationText('Final exam passed') : educationText('Start final exam')}
                    </button>
                  </div>
                  {(learningError || assessmentError) && <div className="alert alert-danger small py-2 mt-3 mb-0">{learningError || assessmentError}</div>}
                  {currentCertificate && <div className="mt-3"><CertificateCard certificate={currentCertificate} onPrint={printCertificate} language={displayLang} /></div>}
                </div>
                <div className="d-grid gap-3 mb-4">
                  {communityLessons.slice().sort((a, b) => Number(a.n) - Number(b.n)).map(lesson => {
                    const isRead = lessonProgress.some(progress => progress.lesson_number === lesson.n)
                    return (
                      <article key={lesson.n} className="border rounded-4 p-3 p-md-4">
                        <div className="d-flex justify-content-between gap-3 flex-wrap">
                          <div>
                            <h3 className="h6 fw-bold mb-1">{educationText('Lesson')} {lesson.n}: {translatedDb.lessonTitles?.[String(lesson.n)] || lesson.title}</h3>
                            <div className="small text-muted mb-2">{lesson.time} min · {lesson.level} · For {lesson.for}</div>
                          </div>
                          <div className="d-flex gap-2 flex-wrap align-self-start">
                            {isRead && <span className="badge rounded-pill text-bg-success align-self-center">{educationText('DONE')}</span>}
                            <button className="btn btn-sm btn-outline-primary rounded-pill"
                              onClick={() => openLesson(lesson)} disabled={assessmentBusy}>
                              <i className="bi bi-book-half me-1" />{educationText('View lesson')}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            )}
            {isAdmin && c.status === 'pending' && (
              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-success btn-sm rounded-pill px-3" onClick={() => { reviewCourse(c.id,'approved'); goBack() }}>
                  <i className="bi bi-check2-circle me-1" />Approve
                </button>
                <button className="btn btn-danger btn-sm rounded-pill px-3" onClick={() => { reviewCourse(c.id,'rejected'); goBack() }}>
                  <i className="bi bi-x-circle me-1" />Reject
                </button>
              </div>
            )}
          </div>
        </div>
        {user && (
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-chat-dots-fill text-primary" />Comments
            </div>
            <div className="d-flex gap-2 mb-3">
              <input className="form-control form-control-sm rounded-pill" placeholder="Add a comment…"
                value={commentText} onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); postComment() } }} />
              <button className="btn btn-primary btn-sm flex-shrink-0 rounded-pill px-3" onClick={postComment}
                disabled={commentBusy || !commentText.trim()}>
                {commentBusy ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-send" />}
              </button>
            </div>
            {comments.length === 0
              ? <p className="text-muted small">No comments yet. Be the first!</p>
              : comments.map(cm => (
                <div key={cm.id} className="d-flex gap-2 mb-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 fw-bold"
                    style={{ width: 32, height: 32, background: '#2563eb', color: '#fff', fontSize: 12 }}>
                    {(cm.profiles?.full_name || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="fw-semibold small">{cm.profiles?.full_name ?? 'User'}{' '}
                      <span className="text-muted fw-normal">{timeAgo(cm.created_at)}</span>
                    </div>
                    <div className="small text-muted">{cm.content}</div>
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ─── Create Course ─────────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  if (view === 'create') {
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={() => setView('list')}
          style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> Back
        </button>
        <div className="card border-0 shadow-sm p-4 p-md-5 rounded-4">
          <img src={SPORTBRIDGE_LOGO} alt="SportBridge" width="48" height="48" className="mb-3" />
          <h2 className="h5 fw-bold mb-1" style={{ color: '#1e40af' }}>
            <i className="bi bi-mortarboard-fill me-2 text-primary" />{editingCourseId ? 'Edit Course' : 'Create a Course'}
          </h2>
          <p className="text-muted small mb-4">{editingCourseId ? 'Update course details, lessons, and assessment questions.' : 'Share your expertise with the SportBridge community. Submissions are reviewed before publishing.'}</p>
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          <form onSubmit={saveCourse}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold small" htmlFor="course-cover-image">Course image or logo</label>
                <input id="course-cover-image" className="form-control" type="file" accept="image/jpeg,image/png,image/webp"
                  onChange={event => setCoverImageFile(event.target.files?.[0] || null)} />
                <div className="form-text">Optional JPEG, PNG, or WebP image up to 3 MB. Your profile photo is shown as the author image.</div>
                {coverImageFile && <div className="small text-muted mt-2">Selected: {coverImageFile.name}</div>}
                {!coverImageFile && form.cover_image && (
                  <div className="d-flex align-items-center gap-2 mt-2">
                    <img src={form.cover_image} alt="Current course image" width="56" height="56" className="rounded-3 object-fit-cover" />
                    <button className="btn btn-sm btn-outline-danger rounded-pill" type="button"
                      onClick={() => setForm(current => ({ ...current, cover_image: '' }))}>Remove image</button>
                  </div>
                )}
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">Course Title <span className="text-danger">*</span></label>
                <input className="form-control" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Advanced Tactical Analysis for Coaches" required />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Topic <span className="text-danger">*</span></label>
                <select className="form-select" value={form.topic} onChange={e => setForm(f=>({...f,topic:e.target.value}))} required>
                  <option value="">— Select topic —</option>
                  {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Language</label>
                <select className="form-select" value={form.language} onChange={e => setForm(f=>({...f,language:e.target.value}))}>
                  {SUPPORTED_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">Description <span className="text-danger">*</span></label>
                <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="What is this course about? Who is it for?" required />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">What learners will gain</label>
                <textarea className="form-control" rows={2} value={form.benefits} onChange={e => setForm(f=>({...f,benefits:e.target.value}))} placeholder="e.g. Understand pressing triggers, improve session planning…" />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">Course Content / Outline</label>
                <textarea className="form-control" rows={6} value={form.content} onChange={e => setForm(f=>({...f,content:e.target.value}))} placeholder="Paste your lesson outlines, notes, or key points here…" />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">Tags (comma-separated)</label>
                <input className="form-control" value={form.tags} onChange={e => setForm(f=>({...f,tags:e.target.value}))} placeholder="e.g. football, tactics, pressing" />
              </div>
            </div>

            <section className="border rounded-4 p-3 p-md-4 mt-4" aria-labelledby="course-author-heading">
              <h3 id="course-author-heading" className="h6 fw-bold"><i className="bi bi-person-vcard me-2 text-primary" />Course author</h3>
              <p className="small text-muted">Your profile name is shown publicly with the course. Add optional professional details.</p>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Author full name</label>
                  <div className="d-flex align-items-center gap-2">
                    {profileAvatarUrl
                      ? <img src={profileAvatarUrl} alt="Your profile" width="40" height="40" className="rounded-circle object-fit-cover" />
                      : <span className="rounded-circle bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center fw-bold" style={{ width: 40, height: 40 }}>{profileFullName.trim().charAt(0).toUpperCase() || <i className="bi bi-person" />}</span>}
                    <input className="form-control" value={profileFullName} readOnly aria-describedby="author-name-note" />
                  </div>
                  <div className="form-text" id="author-name-note">Your registered full name and profile photo identify you as the author.</div>
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">SportBridge role</label>
                  <input className="form-control" value={profileRole || 'User'} readOnly />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Short biography</label>
                  <textarea className="form-control" rows={2} maxLength={1200} value={form.author_bio}
                    onChange={e => setForm(current => ({ ...current, author_bio: e.target.value }))}
                    placeholder="Share your experience and teaching approach." />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Qualifications and experience</label>
                  <textarea className="form-control" rows={2} maxLength={1200} value={form.author_qualifications}
                    onChange={e => setForm(current => ({ ...current, author_qualifications: e.target.value }))}
                    placeholder="Add relevant coaching licenses, education, or years of experience." />
                </div>
              </div>
            </section>

            <section className="border rounded-4 p-3 p-md-4 mt-4" aria-labelledby="course-lessons-heading">
              <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
                <div>
                  <h3 id="course-lessons-heading" className="h6 fw-bold mb-1">Lessons and learning material</h3>
                  <p className="small text-muted mb-0">Add at least four complete lessons. Each lesson needs a title and lesson notes.</p>
                </div>
                <button className="btn btn-sm btn-outline-primary rounded-pill" type="button" onClick={addAuthorLesson}>
                  <i className="bi bi-plus-lg me-1" />Add lesson
                </button>
              </div>
              <div className="d-grid gap-3 mt-3">
                {authorLessons.map((lesson, index) => (
                  <div key={lesson.n} className="bg-light rounded-3 p-3">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="small fw-bold">Lesson {lesson.n}</span>
                      {authorLessons.length > 1 && (
                        <button className="btn btn-sm btn-outline-danger rounded-pill" type="button"
                          aria-label={`Remove lesson ${lesson.n}`} onClick={() => removeAuthorLesson(index)}>
                          <i className="bi bi-trash" />
                        </button>
                      )}
                    </div>
                    <div className="row g-2">
                      <div className="col-12 col-md-8">
                        <label className="form-label small">Lesson title</label>
                        <input className="form-control form-control-sm" value={lesson.title}
                          onChange={e => updateAuthorLesson(index, { title: e.target.value })} required />
                      </div>
                      <div className="col-6 col-md-2">
                        <label className="form-label small">Minutes</label>
                        <input className="form-control form-control-sm" type="number" min="1" value={lesson.time}
                          onChange={e => updateAuthorLesson(index, { time: Number(e.target.value) })} required />
                      </div>
                      <div className="col-6 col-md-2">
                        <label className="form-label small">Level</label>
                        <select className="form-select form-select-sm" value={lesson.level}
                          onChange={e => updateAuthorLesson(index, { level: e.target.value })}>
                          {['Beginner', 'Intermediate', 'Advanced'].map(level => <option key={level}>{level}</option>)}
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label small">Lesson content / notes</label>
                        <textarea className="form-control form-control-sm" rows={3} value={lesson.note}
                          onChange={e => updateAuthorLesson(index, { note: e.target.value })}
                          placeholder="Write the learning material learners will read." required />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="border rounded-4 p-3 p-md-4 mt-4" aria-labelledby="course-questions-heading">
              <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                <div>
                  <h3 id="course-questions-heading" className="h6 fw-bold mb-1">Question bank</h3>
                  <p className="small text-muted mb-0">Generate 5 editable questions per lesson and a 10-question final exam from your lesson content.</p>
                </div>
                <button className="btn btn-outline-primary rounded-pill" type="button" onClick={generateAuthorAssessment}
                  disabled={authorLessons.length < 4 || authorLessons.some(lesson => !lesson.title.trim() || !lesson.note.trim())}>
                  <i className="bi bi-stars me-2" />{authorAssessment ? 'Regenerate questions' : 'Generate questions'}
                </button>
              </div>
              {authorAssessment && (
                <div className="mt-4">
                  <details className="mb-3">
                    <summary className="fw-semibold small">Final exam · {authorAssessment.questions.length} questions</summary>
                    <div className="mt-3">
                      <QuestionEditor questions={authorAssessment.questions}
                        onChange={questions => setAuthorAssessment(current => ({ ...current, questions }))}
                        label="Final exam question" />
                    </div>
                  </details>
                  {authorLessons.map(lesson => (
                    <details key={lesson.n} className="mb-3">
                      <summary className="fw-semibold small">Lesson {lesson.n} quiz · {authorAssessment.lesson_quizzes[String(lesson.n)]?.length ?? 0} questions</summary>
                      <div className="mt-3">
                        <QuestionEditor
                          questions={authorAssessment.lesson_quizzes[String(lesson.n)] ?? []}
                          onChange={questions => setAuthorAssessment(current => ({
                            ...current,
                            lesson_quizzes: { ...current.lesson_quizzes, [String(lesson.n)]: questions },
                          }))}
                          label={`Lesson ${lesson.n} question`} />
                      </div>
                    </details>
                  ))}
                </div>
              )}
            </section>

            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-primary px-4 rounded-pill" type="submit" disabled={saving}>
                {saving
                  ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</>
                  : <><i className={`bi ${editingCourseId ? 'bi-save' : 'bi-send'} me-2`} />{editingCourseId ? 'Save Changes' : 'Submit Course'}</>}
              </button>
              <button className="btn btn-outline-secondary rounded-pill" type="button" onClick={() => setView('list')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  if (view === 'curriculum-admin' && isAdmin) {
    const editorCourse = draftCurriculum.find(course => course.id === editorCourseId)
    const editorBank = editorCourse
      ? draftAssessments[editorCourseId] ?? buildCourseAssessment(editorCourse.lessons_data, user?.id)
      : null
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2"
          onClick={() => setView('list')} style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> Back to Sport Education
        </button>
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="rounded-3 d-flex align-items-center justify-content-center"
            style={{ width: 44, height: 44, background: '#eff6ff', color: '#2563eb' }}>
            <img src={SPORTBRIDGE_LOGO} alt="" width="34" height="34" />
          </div>
          <div>
            <h2 className="h5 fw-bold mb-1">Manage official curriculum</h2>
            <p className="small text-muted mb-0">Edit course details, lessons, lesson quizzes and final exam. Changes publish across SportBridge after saving.</p>
          </div>
        </div>

        {curriculumError && (
          <div className="alert alert-danger small">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {curriculumError}
            <div className="mt-1">Apply <code>supabase/sport-education-schema.sql</code> in the Supabase SQL editor to install the curriculum table and admin policies.</div>
          </div>
        )}

        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
          <label className="form-label fw-semibold small" htmlFor="curriculum-course-select">Choose a course to edit</label>
          <select id="curriculum-course-select" className="form-select"
            value={editorCourseId} onChange={event => setEditorCourseId(event.target.value)}>
            {draftCurriculum.slice().sort((a, b) => a.num - b.num).map(course => (
              <option key={course.id} value={course.id}>Course {course.num}: {course.title}</option>
            ))}
          </select>
        </div>

        {editorCourse ? (
          <form onSubmit={saveCurriculum}>
            <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
              <h3 className="h6 fw-bold mb-3">Course details</h3>
              <div className="row g-3">
                <div className="col-4 col-md-2">
                  <label className="form-label small fw-semibold">PDF order</label>
                  <input className="form-control" type="number" min="1" max={draftCurriculum.length}
                    value={editorCourse.num} onChange={event => updateDraftCourse({ num: Number(event.target.value) })} required />
                </div>
                <div className="col-8 col-md-10">
                  <label className="form-label small fw-semibold">Course title</label>
                  <input className="form-control" value={editorCourse.title}
                    onChange={event => updateDraftCourse({ title: event.target.value })} required />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Topic</label>
                  <input className="form-control" value={editorCourse.topic}
                    onChange={event => updateDraftCourse({ topic: event.target.value })} required />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Course description</label>
                  <textarea className="form-control" rows={3} value={editorCourse.description}
                    onChange={event => updateDraftCourse({ description: event.target.value })} required />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Learning outcomes (one per line)</label>
                  <textarea className="form-control" rows={4} value={(editorCourse.gains || []).join('\n')}
                    onChange={event => updateDraftCourse({ gains: event.target.value.split('\n') })} />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Reflection questions (one per line)</label>
                  <textarea className="form-control" rows={4} value={(editorCourse.reflect || []).join('\n')}
                    onChange={event => updateDraftCourse({ reflect: event.target.value.split('\n') })} />
                </div>
              </div>
            </section>

            <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3 gap-2 flex-wrap">
                <div>
                  <h3 className="h6 fw-bold mb-1">Lessons</h3>
                  <p className="small text-muted mb-0">Edit a lesson’s number, title, duration, level, audience and content notes.</p>
                </div>
                <span className="badge rounded-pill bg-primary-subtle text-primary">{editorCourse.lessons_data.length} lessons</span>
              </div>
              <div className="d-grid gap-2">
                {editorCourse.lessons_data.map((lesson, lessonIndex) => (
                  <details key={`${editorCourse.id}-${lessonIndex}`} className="border rounded-3 p-3">
                    <summary className="fw-semibold">
                      Lesson {lesson.n}: {lesson.title}
                      <span className="small text-muted ms-2">{lesson.time} min</span>
                    </summary>
                    <div className="row g-3 mt-1">
                      <div className="col-4 col-md-2">
                        <label className="form-label small">Order</label>
                        <input className="form-control form-control-sm" type="number" min="1"
                          value={lesson.n} onChange={event => updateDraftLesson(lessonIndex, { n: Number(event.target.value) })} />
                      </div>
                      <div className="col-8 col-md-7">
                        <label className="form-label small">Lesson title</label>
                        <input className="form-control form-control-sm" value={lesson.title}
                          onChange={event => updateDraftLesson(lessonIndex, { title: event.target.value })} required />
                      </div>
                      <div className="col-6 col-md-3">
                        <label className="form-label small">Minutes</label>
                        <input className="form-control form-control-sm" type="number" min="1"
                          value={lesson.time} onChange={event => updateDraftLesson(lessonIndex, { time: Number(event.target.value) })} required />
                      </div>
                      <div className="col-6 col-md-4">
                        <label className="form-label small">Level</label>
                        <select className="form-select form-select-sm" value={lesson.level}
                          onChange={event => updateDraftLesson(lessonIndex, { level: event.target.value })}>
                          {['Beginner', 'Intermediate', 'Advanced'].map(level => <option key={level}>{level}</option>)}
                        </select>
                      </div>
                      <div className="col-6 col-md-4">
                        <label className="form-label small">For</label>
                        <select className="form-select form-select-sm" value={lesson.for}
                          onChange={event => updateDraftLesson(lessonIndex, { for: event.target.value })}>
                          {['Both', 'Player', 'Coach'].map(audience => <option key={audience}>{audience}</option>)}
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label small">Lesson content / notes</label>
                        <textarea className="form-control form-control-sm" rows={4} value={lesson.note}
                          onChange={event => updateDraftLesson(lessonIndex, { note: event.target.value })} />
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                  <div>
                    <h3 className="h6 fw-bold mb-1">Assessment question banks</h3>
                    <p className="small text-muted mb-0">Review or edit every answer, option, prompt, and explanation. Required counts: five per lesson and ten final-exam questions.</p>
                  </div>
                  <button className="btn btn-sm btn-outline-primary rounded-pill" type="button" onClick={regenerateDraftQuestions}>
                    <i className="bi bi-stars me-1" />Regenerate from lessons
                  </button>
                </div>
              </div>
              <details className="border rounded-3 p-3 mb-3">
                <summary className="fw-semibold small">Final exam · {editorBank?.questions?.length ?? 0} / 10 questions</summary>
                <div className="mt-3">
                  <QuestionEditor questions={editorBank?.questions ?? []}
                    onChange={questions => updateDraftQuestions('final', null, questions)}
                    label="Final exam question" />
                </div>
              </details>
              {(editorCourse.lessons_data ?? []).map(lesson => (
                <details key={`quiz-${lesson.n}`} className="border rounded-3 p-3 mb-2">
                  <summary className="fw-semibold small">
                    Lesson {lesson.n} quiz · {editorBank?.lesson_quizzes?.[String(lesson.n)]?.length ?? 0} / 5 questions
                  </summary>
                  <div className="mt-3">
                    <QuestionEditor questions={editorBank?.lesson_quizzes?.[String(lesson.n)] ?? []}
                      onChange={questions => updateDraftQuestions('lesson', lesson.n, questions)}
                      label={`Lesson ${lesson.n} question`} />
                  </div>
                </details>
              ))}
            </section>

            <div className="d-flex gap-2 mb-5">
              <button className="btn btn-primary rounded-pill px-4" type="submit" disabled={curriculumSaving}>
                {curriculumSaving
                  ? <><span className="spinner-border spinner-border-sm me-2" />Saving curriculum…</>
                  : <><i className="bi bi-cloud-check me-2" />Save curriculum changes</>}
              </button>
              <button className="btn btn-outline-secondary rounded-pill" type="button" onClick={() => setView('list')}>Cancel</button>
            </div>
          </form>
        ) : <div className="alert alert-warning">No courses are available to edit.</div>}
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ─── Admin Panel ───────────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  if (view === 'admin' && isAdmin) {
    const tabCourses = adminTab === 'pending' ? pendingCourses : adminTab === 'approved' ? approvedCourses : rejectedCourses
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={() => setView('list')}
          style={{ borderRadius: 20 }}>
          <i className="bi bi-arrow-left" /> Back
        </button>
        <div className="d-flex align-items-center gap-2 mb-4">
          <img src={SPORTBRIDGE_LOGO} alt="SportBridge" width="36" height="36" />
          <h2 className="h5 fw-bold mb-0"><i className="bi bi-shield-check me-2 text-primary" />Course Review Panel</h2>
          {pendingCourses.length > 0 && <span className="badge bg-warning text-dark">{pendingCourses.length} pending</span>}
        </div>
        <ul className="nav nav-tabs mb-4">
          {[['pending','Pending','warning'],['approved','Approved','success'],['rejected','Rejected','danger']].map(([t,l,bsc]) => {
            const count = t==='pending'?pendingCourses.length:t==='approved'?approvedCourses.length:rejectedCourses.length
            return (
              <li className="nav-item" key={t}>
                <button className={`nav-link${adminTab===t?' active':''}`} onClick={() => setAdminTab(t)}>
                  {l} <span className={`badge ms-1 bg-${bsc}${bsc==='warning'?' text-dark':''}`}>{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {tabCourses.length === 0
          ? <p className="text-muted small">No {adminTab} courses.</p>
          : tabCourses.map(c => (
            <div key={c.id} className="card border-0 shadow-sm mb-3 p-3 rounded-4">
              <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                <div className="flex-grow-1">
                  <div className="fw-semibold mb-1">{c.title}</div>
                  <div className="small text-muted mb-1">{c.topic} · By {c.profiles?.full_name ?? 'User'} · {timeAgo(c.created_at)}</div>
                  <p className="small text-muted mb-0">{c.description}</p>
                </div>
                {adminTab === 'pending' && (
                  <div className="d-flex gap-2 flex-shrink-0">
                    <button className="btn btn-outline-primary btn-sm rounded-pill px-3" onClick={() => openEditCommunityCourse(c)}><i className="bi bi-pencil me-1" />Edit</button>
                    <button className="btn btn-success btn-sm rounded-pill px-3" onClick={() => reviewCourse(c.id,'approved')}><i className="bi bi-check2-circle me-1" />Approve</button>
                    <button className="btn btn-danger btn-sm rounded-pill px-3"  onClick={() => reviewCourse(c.id,'rejected')}><i className="bi bi-x-circle me-1" />Reject</button>
                  </div>
                )}
                {adminTab !== 'pending' && (
                  <div className="d-flex gap-2 align-items-center flex-shrink-0">
                    <button className="btn btn-outline-primary btn-sm rounded-pill px-3" onClick={() => openEditCommunityCourse(c)}><i className="bi bi-pencil me-1" />Edit</button>
                    <span className={`badge ${adminTab==='approved'?'bg-success':'bg-danger'}`}>{c.status}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        }
        <section className="mt-5" aria-labelledby="education-records-heading">
          <div className="d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-database-check text-primary" />
            <h3 id="education-records-heading" className="h6 fw-bold mb-0">Learning and certificate records</h3>
          </div>
          {adminDashboardError && <div className="alert alert-danger small">{adminDashboardError}</div>}
          <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
            <h4 className="small fw-bold mb-3">Recent assessments</h4>
            {adminAttempts.length === 0
              ? <div className="small text-muted">No assessment attempts recorded yet.</div>
              : <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead><tr><th>Learner</th><th>Role</th><th>Course / test</th><th>Score</th><th>Result</th><th>Date</th></tr></thead>
                  <tbody>{adminAttempts.map(attempt => (
                    <tr key={attempt.id}>
                      <td>{attempt.user_full_name}</td>
                      <td>{attempt.user_role}</td>
                      <td>{attempt.course_title}<div className="small text-muted">{attempt.assessment_type === 'lesson' ? `Lesson ${attempt.lesson_number} quiz` : 'Final exam'}</div></td>
                      <td>{attempt.score}/{attempt.question_count}</td>
                      <td><span className={`badge ${attempt.passed ? 'bg-success' : 'bg-secondary'}`}>{attempt.passed ? 'Passed' : 'Not passed'}</span></td>
                      <td className="small text-muted">{new Date(attempt.completed_at).toLocaleString()}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>}
          </div>
          <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4">
            <h4 className="small fw-bold mb-3">Issued certificates</h4>
            {adminCertificates.length === 0
              ? <div className="small text-muted">No certificates issued yet.</div>
              : <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead><tr><th>Learner</th><th>Role</th><th>Course</th><th>Serial</th><th>Verification ID</th><th>Issued</th></tr></thead>
                  <tbody>{adminCertificates.map(certificate => (
                    <tr key={certificate.id}>
                      <td>{certificate.user_full_name}</td>
                      <td>{certificate.user_role}</td>
                      <td>{certificate.course_title}</td>
                      <td><code>{certificate.serial_number}</code></td>
                      <td><code>{certificate.verification_id}</code></td>
                      <td className="small text-muted">{new Date(certificate.issued_at).toLocaleString()}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>}
          </div>
        </section>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ─── MAIN LIST VIEW ────────────────────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div>

      {/* ════════════════════════════════════════════════════════════════════
          HERO BANNER — SportBridge E-Learning Center
      ════════════════════════════════════════════════════════════════════ */}
      <div className="rounded-4 overflow-hidden mb-4 position-relative"
        style={{ background: 'linear-gradient(135deg, #0a1628 0%, #0f2347 40%, #1a3a6b 70%, #0a1628 100%)' }}>

        {/* Decorative dot pattern */}
        <div className="position-absolute top-0 start-0 w-100 h-100 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        {/* Accent lines */}
        <div className="position-absolute top-0 start-0 w-100" style={{ height: 3, background: 'linear-gradient(90deg, #2F7DF0, #F5B301, #2F7DF0)' }} />

        <div className="p-4 p-md-5 position-relative">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-8">

              {/* Badge row */}
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="badge px-3 py-2 rounded-pill d-flex align-items-center gap-1"
                  style={{ background: 'rgba(47,125,240,0.25)', color: '#93c5fd', border: '1px solid rgba(47,125,240,0.4)', fontSize: 11 }}>
                  <i className="bi bi-mortarboard-fill" />Sport Education E-Learning Center
                </span>
                <span className="badge px-3 py-2 rounded-pill"
                  style={{ background: 'rgba(245,179,1,0.2)', color: '#F5B301', border: '1px solid rgba(245,179,1,0.35)', fontSize: 11 }}>
                  <i className="bi bi-patch-check-fill me-1" />Verified Curriculum
                </span>
              </div>

              {/* Main heading */}
              <div className="d-flex align-items-center gap-3 mb-2">
                <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 52, height: 52, background: '#071a3d', boxShadow: '0 4px 16px rgba(47,125,240,0.4)' }}>
                  <img src={SPORTBRIDGE_LOGO} alt="SportBridge" width="46" height="46" />
                </div>
                <div>
                  <h1 className="h3 fw-bold mb-0 text-white" style={{ letterSpacing: -0.3 }}>SportBridge</h1>
                  <div className="small" style={{ color: '#93c5fd' }}>Sport Education · Online · World · 2026</div>
                </div>
              </div>

              {/* Stats row */}
              <div className="d-flex flex-wrap gap-2">
                {[
                  { icon:'bi-collection-fill', val:String(curriculum.length), label:'Courses' },
                  { icon:'bi-list-ul',          val:String(curriculum.reduce((sum, course) => sum + course.lessons_data.length, 0)), label:'Lessons' },
                  { icon:'bi-clock-fill',        val:`${hh}h ${mm}m`, label:'Total time' },
                  { icon:'bi-translate',         val:'5',           label:'Languages'  },
                  { icon:'bi-globe2',            val:'World',       label:'Focused'    },
                ].map(s => (
                  <div key={s.label} className="rounded-3 px-3 py-2 text-center"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', minWidth: 72 }}>
                    <i className={`bi ${s.icon} d-block mb-1`} style={{ color: '#F5B301', fontSize: 14 }} />
                    <div className="fw-bold text-white" style={{ fontSize: 15, lineHeight: 1.1 }}>{s.val}</div>
                    <div style={{ color: '#64748b', fontSize: 10 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — author pills */}
            <div className="col-12 col-lg-4 d-none d-lg-flex flex-column gap-3 align-items-end">
              {/* SportBridge pill */}
              <div className="rounded-3 p-3 d-flex align-items-center gap-3"
                style={{ background: 'rgba(47,125,240,0.15)', border: '1px solid rgba(47,125,240,0.3)', minWidth: 220 }}>
                <div className="d-flex align-items-center justify-content-center flex-shrink-0 rounded-3"
                  style={{ width: 44, height: 44, background: '#fff', padding: 4, boxShadow: '0 2px 10px rgba(47,125,240,0.5)' }}>
                  <img src={SPORTBRIDGE_LOGO} alt="SportBridge" style={{ width: 36, height: 36, objectFit: 'contain' }} />
                </div>
                <div>
                  <div className="fw-bold text-white" style={{ fontSize: 14 }}>SportBridge</div>
                  <div style={{ color: '#93c5fd', fontSize: 11 }}>{curriculum.filter(course => course.author === 'sportbridge').length} Sport Education courses</div>
                </div>
                <span className="badge ms-auto rounded-pill" style={{ background: '#2F7DF0', fontSize: 10 }}>sportbridge.online</span>
              </div>

              {/* OFA pill */}
              <div className="rounded-3 p-3 d-flex align-items-center gap-3"
                style={{ background: 'rgba(5,150,105,0.15)', border: '1px solid rgba(5,150,105,0.3)', minWidth: 220 }}>
                <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 44, height: 44, background: '#059669', boxShadow: '0 2px 10px rgba(5,150,105,0.4)' }}>
                  <i className="bi bi-award-fill text-white fs-6" />
                </div>
                <div>
                  <div className="fw-bold text-white" style={{ fontSize: 14 }}>OFA Lagos</div>
                  <div style={{ color: '#6ee7b7', fontSize: 11 }}>{curriculum.filter(course => course.author === 'ofa').length} academy courses</div>
                </div>
                <span className="badge ms-auto rounded-pill" style={{ background: '#059669', fontSize: 10 }}>Olufunke Football Academy</span>
              </div>

              <div className="text-end" style={{ fontSize: 11, color: '#475569' }}>
                <i className="bi bi-globe2 me-1" />All courses free · No login required to browse
              </div>
            </div>
          </div>
        </div>

        {/* Bottom accent */}
        <div className="position-absolute bottom-0 start-0 w-100" style={{ height: 2, background: 'linear-gradient(90deg, transparent, #2F7DF0, #F5B301, #2F7DF0, transparent)' }} />
      </div>

        {user && userCertificates.length > 0 && (
          <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4" aria-labelledby="my-certificates-heading">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 id="my-certificates-heading" className="h6 fw-bold mb-0">
                <i className="bi bi-award-fill text-success me-2" />
                My course certificates
                <span className="badge bg-success ms-2 rounded-pill" style={{ fontSize: 11 }}>{userCertificates.length}</span>
              </h2>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                onClick={() => setShowMyCertificates(prev => !prev)}
                aria-expanded={showMyCertificates}
                aria-controls="my-certificates-list"
              >
                <i className={`bi ${showMyCertificates ? 'bi-eye-slash' : 'bi-eye'} me-1`} />
                {showMyCertificates ? 'Hide' : 'Show'}
              </button>
            </div>
            {showMyCertificates && (
              <div id="my-certificates-list" className="row g-3">
                {userCertificates.map(certificate => (
                  <div className="col-12 col-md-6" key={certificate.id}>
                    <CertificateCard certificate={certificate} onPrint={printCertificate} language={displayLang} />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4" aria-labelledby="verify-certificate-heading">
          <div className="row align-items-end g-3">
            <div className="col-12 col-md-5">
              <h2 id="verify-certificate-heading" className="h6 fw-bold mb-1">Verify a certificate</h2>
              <p className="small text-muted mb-0">Enter its verification ID to check authenticity.</p>
            </div>
            <div className="col-12 col-md-7">
              <form onSubmit={verifyCertificate} className="d-flex gap-2">
                <input className="form-control" value={verifyId} onChange={event => setVerifyId(event.target.value)}
                  aria-label="Certificate verification ID" placeholder="Verification ID" required />
                <button className="btn btn-outline-primary rounded-pill px-3" type="submit">Verify</button>
              </form>
            </div>
          </div>
          {learningError && <div className="alert alert-danger small py-2 mt-3 mb-0">{learningError}</div>}
          {verificationResult && (
            <div className={`alert ${verificationResult.valid ? 'alert-success' : 'alert-warning'} mt-3 mb-0`}>
              {verificationResult.valid
                ? <><strong>Valid certificate:</strong> {verificationResult.full_name} · {verificationResult.course_title} · {verificationResult.serial_number}</>
                : 'No certificate matches that verification ID.'}
            </div>
          )}
        </section>

      {/* ── Page title + controls */}
      <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-3">
        <div>
          <h2 className="h5 fw-bold mb-0" style={{ color: '#1e40af' }}>
            <i className="bi bi-mortarboard-fill me-2 text-primary" />All Courses
          </h2>
        </div>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <select className="form-select form-select-sm rounded-pill" style={{ width:'auto', fontSize: 13 }}
            value={displayLang} onChange={e => setDisplayLang(e.target.value)}>
            {SUPPORTED_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          {canCreate && (
            <button className="btn btn-primary btn-sm d-flex align-items-center gap-2 rounded-pill px-3" onClick={openCreateCourse}>
              <i className="bi bi-plus-circle-fill" />Create Course
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 rounded-pill px-3" onClick={openCurriculumEditor}>
              <i className="bi bi-pencil-square" />Manage Curriculum
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-warning btn-sm d-flex align-items-center gap-2 position-relative rounded-pill px-3" onClick={() => setView('admin')}>
              <i className="bi bi-shield-check" />Review
              {pendingCourses.length > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: 9 }}>
                  {pendingCourses.length}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {notice && <div className="alert alert-success py-2 small mb-3 rounded-3"><i className="bi bi-check-circle me-2" />{notice}</div>}

      {/* ── Search + Filter bar */}
      <div className="card border-0 shadow-sm p-3 mb-4 rounded-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text rounded-start-pill border-end-0" style={{ background: '#f8fafc' }}>
                <i className="bi bi-search text-muted" />
              </span>
              <input className="form-control border-start-0 rounded-end-pill" type="search"
                placeholder="Search courses, lessons, topics…"
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ background: '#f8fafc' }} />
            </div>
          </div>
          <div className="col-6 col-md-2">
            <select className="form-select form-select-sm rounded-pill" value={authorFilter} onChange={e => setAuthorFilter(e.target.value)}>
              <option value="">— All authors —</option>
              <option value="sportbridge">SportBridge courses</option>
              <option value="ofa">Olufunke Football Academy</option>
              <option value="community">Community</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select className="form-select form-select-sm rounded-pill" aria-label="Filter by course topic" value={topicFilter} onChange={e => setTopicFilter(e.target.value)}>
              <option value="">— All topics —</option>
              {CURRICULUM_TOPICS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select className="form-select form-select-sm rounded-pill" value={levelFilter} onChange={e => setLevelFilter(e.target.value)}>
              <option value="">— All levels —</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="col-6 col-md-1">
            {(search || authorFilter || levelFilter || topicFilter) && (
              <button className="btn btn-outline-secondary btn-sm w-100 rounded-pill" style={{ fontSize: 12 }} aria-label="Clear all course filters"
                onClick={() => { setSearch(''); setAuthorFilter(''); setLevelFilter(''); setTopicFilter('') }}>
                <i className="bi bi-x-circle me-1" />Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          SPORTBRIDGE COURSES
      ════════════════════════════════════════════════════════════════════ */}
      {(!authorFilter || authorFilter === 'sportbridge') && (
        <section className="mb-5">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 42, height: 42, background: '#fff', border: '2px solid #2F7DF0', boxShadow: '0 2px 10px rgba(47,125,240,0.3)', padding: 4 }}>
              <img src={SPORTBRIDGE_LOGO} alt="SportBridge" style={{ width: 30, height: 30, objectFit: 'contain' }} />
            </div>
            <div className="flex-grow-1">
              <h2 className="h6 fw-bold mb-0" style={{ color: '#1e40af' }}>SportBridge Sport Education</h2>
            </div>
            <span className="badge px-3 py-2 rounded-pill"
              style={{ background: '#eff6ff', color: '#2F7DF0', border: '1px solid #bfdbfe', fontSize: 12 }}>
              {sportBridgeCourses.length} courses
            </span>
          </div>

          <div className="mb-4" style={{ height: 2, background: 'linear-gradient(90deg,#2F7DF0,#bfdbfe,transparent)', borderRadius: 2 }} />

          {sportBridgeCourses.length === 0 && (
            <div className="text-muted small py-3 ps-2">No SportBridge courses match your search.</div>
          )}

          <div className="row g-3">
            {sportBridgeCourses.map(course => (
              <CourseCard key={course.id} course={course} onClick={() => openCourse(course)} />
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          OLUFUNKE FOOTBALL ACADEMY COURSES
      ════════════════════════════════════════════════════════════════════ */}
      {(!authorFilter || authorFilter === 'ofa') && (
        <section className="mb-5">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 42, height: 42, background: 'linear-gradient(135deg,#059669,#047857)', boxShadow: '0 2px 10px rgba(5,150,105,0.3)' }}>
              <i className="bi bi-award-fill text-white" style={{ fontSize: 18 }} />
            </div>
            <div className="flex-grow-1">
              <h2 className="h6 fw-bold mb-0" style={{ color: '#065f46' }}>Olufunke Football Academy</h2>
              <div className="small text-muted">Three OFA courses · Ajeromi-Ifelodun, Lagos State</div>
            </div>
            <span className="badge px-3 py-2 rounded-pill"
              style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #bbf7d0', fontSize: 12 }}>
              {ofaCourses.length} courses
            </span>
          </div>

          <div className="mb-4" style={{ height: 2, background: 'linear-gradient(90deg,#059669,#bbf7d0,transparent)', borderRadius: 2 }} />

          {ofaCourses.length === 0 && (
            <div className="text-muted small py-3 ps-2">No Olufunke Football Academy courses match your search.</div>
          )}

          <div className="row g-3">
            {ofaCourses.map(course => (
              <CourseCard key={course.id} course={course} onClick={() => openCourse(course)} />
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          COMMUNITY COURSES (from DB)
      ════════════════════════════════════════════════════════════════════ */}
      {!loading && filteredDb.length > 0 && (
        <section className="mb-5">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 42, height: 42, background: 'linear-gradient(135deg,#0369a1,#0284c7)', boxShadow: '0 2px 10px rgba(3,105,161,0.3)' }}>
              <i className="bi bi-people-fill text-white" style={{ fontSize: 16 }} />
            </div>
            <div className="flex-grow-1">
              <h2 className="h6 fw-bold mb-0" style={{ color: '#0369a1' }}>Community Courses</h2>
              <div className="small text-muted">Submitted by verified coaches, agents, analysts and academies</div>
            </div>
            <span className="badge bg-primary px-3 py-2 rounded-pill" style={{ fontSize: 12 }}>{filteredDb.length}</span>
          </div>

          <div className="mb-4" style={{ height: 2, background: 'linear-gradient(90deg,#0369a1,#bae6fd,transparent)', borderRadius: 2 }} />

          <div className="row g-3">
            {filteredDb.map(c => (
              <div key={c.id} className="col-12 col-sm-6 col-xl-4">
                <div className="card border-0 shadow-sm h-100 rounded-4 overflow-hidden"
                  style={{ cursor: 'pointer', transition: 'transform .15s, box-shadow .15s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 10px 28px rgba(0,0,0,0.12)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
                  onClick={() => openDb(c)}>
                  <div style={{ height: 3, background: 'linear-gradient(90deg,#2563eb,#7c3aed)' }} />
                  <div className="card-body p-3 d-flex flex-column">
                    <div className="d-flex gap-2 align-items-start mb-2">
                      {c.cover_image
                        ? <img src={c.cover_image} alt="" width="56" height="48" className="rounded-3 object-fit-cover flex-shrink-0" />
                        : <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: 36, height: 36, background: '#eff6ff' }}>
                          <i className="bi bi-mortarboard-fill" style={{ color: '#2563eb', fontSize: 14 }} />
                        </div>}
                      <div className="flex-grow-1 min-w-0">
                        <div className="fw-semibold text-truncate" style={{ fontSize: 14 }}>{c.title}</div>
                        <div className="small text-muted">{c.topic}</div>
                      </div>
                      {isAdmin && c.status !== 'approved' && (
                        <span className={`badge ms-1 flex-shrink-0 rounded-pill ${c.status==='pending'?'bg-warning text-dark':'bg-danger'}`}>{c.status}</span>
                      )}
                    </div>
                    <p className="small text-muted flex-grow-1 mb-2" style={{ fontSize: 12 }}>
                      {(c.description||'').length > 90 ? c.description.slice(0,90)+'…' : c.description}
                    </p>
                    <div className="small text-muted mt-auto d-flex align-items-center gap-2">
                      {c.profiles?.avatar_url && <img src={c.profiles.avatar_url} alt="" width="22" height="22" className="rounded-circle object-fit-cover" />}
                      {c.profiles?.full_name ?? 'Community'} · {timeAgo(c.created_at)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="text-center py-4 text-muted small">
          <span className="spinner-border spinner-border-sm me-2" />Loading community courses…
        </div>
      )}

      {/* Empty state */}
      {!loading && filteredBuiltIn.length === 0 && filteredDb.length === 0 && (
        <div className="text-center py-5">
          <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
            style={{ width: 72, height: 72, background: '#eff6ff' }}>
            <i className="bi bi-mortarboard fs-2" style={{ color: '#93c5fd' }} />
          </div>
          <div className="fw-semibold mb-1">No courses match your search</div>
          <div className="text-muted small mb-3">Try different keywords or clear the filters.</div>
          <button className="btn btn-outline-secondary btn-sm rounded-pill px-3"
            onClick={() => { setSearch(''); setAuthorFilter(''); setLevelFilter(''); setTopicFilter('') }}>
            <i className="bi bi-x-circle me-1" />Clear filters
          </button>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          GUEST CTA
      ════════════════════════════════════════════════════════════════════ */}
      {!user && onSignup && (
        <div className="rounded-4 mt-4 p-4 p-md-5 text-center position-relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#0a1628,#0f2347,#1a3a6b)', color: '#fff' }}>
          <div className="position-absolute top-0 start-0 w-100 h-100 opacity-5"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="position-relative">
            <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{ width: 56, height: 56, background: 'rgba(245,179,1,0.2)', border: '2px solid rgba(245,179,1,0.4)' }}>
              <i className="bi bi-people-fill" style={{ color: '#F5B301', fontSize: 22 }} />
            </div>
            <div className="fw-bold mb-1 fs-5">Browse freely. Join the SportBridge community.</div>
            <div className="mb-4" style={{ color: '#94a3b8', fontSize: 14 }}>
              All eight course outlines are open to explore. Create a free account to connect with players, coaches, agents and academies.
            </div>
            <button className="btn btn-warning fw-bold px-5 rounded-pill" style={{ fontSize: 15 }} onClick={onSignup}>
              <i className="bi bi-person-plus me-2" />Join SportBridge — Free
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ─── CourseCard ─────────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
function CourseCard({ course: c, onClick }) {
  const a      = AUTHORS[c.author]
  const levels = [...new Set(c.lessons_data.map(l => l.level))]

  return (
    <div className="col-12 col-sm-6 col-xl-4">
      <div className="card border-0 shadow-sm h-100 overflow-hidden rounded-4"
        style={{ cursor: 'pointer', transition: 'transform .18s, box-shadow .18s' }}
        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 12px 32px rgba(0,0,0,0.13)' }}
        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
        onClick={onClick}>

        {/* Top colour bar */}
        <div style={{ height: 4, background: `linear-gradient(90deg,${c.color},${c.color}88)` }} />

        <div className="card-body d-flex flex-column p-3">

          {/* ── Card header: icon + number + title */}
          <div className="d-flex gap-3 align-items-start mb-3">
            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 48, height: 48, background: c.colorLight, boxShadow: `0 2px 8px ${c.color}22` }}>
              <i className={`bi ${c.icon}`} style={{ color: c.color, fontSize: 22 }} />
            </div>
            <div className="flex-grow-1 min-w-0">
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.6, color: '#9ca3af', marginBottom: 2 }}>
                COURSE {c.num}
              </div>
              <div className="fw-bold" style={{ color: c.color, fontSize: 14, lineHeight: 1.25 }}>{c.title}</div>
            </div>
          </div>

          {/* ── Author chip */}
          <div className="d-flex align-items-center gap-2 mb-3 px-2 py-2 rounded-3"
            style={{ background: a?.logoBg, border: `1px solid ${a?.logoColor}25` }}>
            {a?.logoImg
              ? <img src={SPORTBRIDGE_LOGO} alt={a?.name} style={{ width: 14, height: 14, objectFit: 'contain', flexShrink: 0 }} />
              : <i className={`bi ${a?.logo}`} style={{ color: a?.logoColor, fontSize: 13, flexShrink: 0 }} />
            }
            <span className="fw-semibold text-truncate" style={{ color: a?.logoColor, fontSize: 12 }}>{a?.name}</span>
            <span className="ms-auto flex-shrink-0 badge rounded-pill" style={{ background: a?.logoColor, color: '#fff', fontSize: 10 }}>
              <i className="bi bi-patch-check-fill me-1" />Verified
            </span>
          </div>

          {/* ── Description */}
          <p className="small text-muted mb-3 flex-grow-1" style={{ lineHeight: 1.55, fontSize: 12 }}>
            {c.description.length > 95 ? c.description.slice(0,95)+'…' : c.description}
          </p>

          {/* ── Lesson previews */}
          <div className="mb-3">
            {c.lessons_data.slice(0,3).map((l, i) => (
              <div key={i} className="d-flex align-items-center gap-2 mb-1">
                <i className="bi bi-play-circle-fill" style={{ color: c.color, fontSize: 12, flexShrink: 0 }} />
                <span className="text-muted text-truncate" style={{ fontSize: 12 }}>{l.title}</span>
              </div>
            ))}
            {c.lessons_data.length > 3 && (
              <div className="text-muted" style={{ fontSize: 11, paddingLeft: 20, color: '#9ca3af' }}>
                +{c.lessons_data.length - 3} more lessons
              </div>
            )}
          </div>

          {/* ── Meta badges */}
          <div className="d-flex flex-wrap gap-1 mb-3">
            <span className="badge" style={{ background: c.colorLight, color: c.color, border: `1px solid ${c.color}30`, fontSize: 11 }}>
              <i className="bi bi-collection-fill me-1" />{c.lessons} lessons
            </span>
            <span className="badge" style={{ background: '#f8fafc', color: '#6b7280', fontSize: 11, border: '1px solid #e5e7eb' }}>
              <i className="bi bi-clock me-1" />{c.minutes} min
            </span>
            {levels.slice(0,2).map(lv => <LevelBadge key={lv} level={lv} />)}
          </div>

          {/* ── CTA button */}
          <button className="btn btn-sm w-100 fw-semibold rounded-3"
            style={{ background: c.color, color: '#fff', fontSize: 13, letterSpacing: 0.2 }}>
            <i className="bi bi-arrow-up-right-circle me-2" />View curriculum
          </button>
        </div>
      </div>
    </div>
  )
}
