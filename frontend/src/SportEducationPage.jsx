/**
 * SportEducationPage.jsx
 * SportBridge Sport Education — OFA E-Learning Curriculum
 * 8 Courses · 52 Lessons · 18h 40m · 5 Languages
 * Curriculum by Olufunke Football Academy, Ajeromi-Ifelodun, Lagos
 * Presented on SportBridge · December 2026 · www.sportbridge.online
 */
import { useCallback, useEffect, useRef, useState } from 'react'

// ─── Language support ─────────────────────────────────────────────────────────
const SUPPORTED_LANGS = [
  { code: 'en', label: 'English'   },
  { code: 'fr', label: 'Français'  },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية'   },
  { code: 'es', label: 'Español'   },
]

// ─── Level badge styles ───────────────────────────────────────────────────────
const LEVEL_STYLE = {
  Beginner:     { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' },
  Intermediate: { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  Advanced:     { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
}

// ─── Official OFA Curriculum (from SportBridge Sport Education PDF) ───────────
const OFA_CURRICULUM = [
  {
    id: 'c1', num: 1,
    title: 'Football Education',
    topic: 'education',
    color: '#2563eb',
    colorLight: '#eff6ff',
    icon: 'bi-book-fill',
    lessons: 8, minutes: 190,
    description: 'Learn rules, ethics, leadership, and tactical knowledge: the mental and social foundations of a complete footballer.',
    gains: [
      'Explain the Laws of the Game and apply fair play on and off the pitch',
      'Read positions and formations, and review your own match footage',
      'Understand how players develop and how scouts evaluate them',
    ],
    reflect: [
      'Which Law of the Game do you understand least, and how will you learn it?',
      'What does fair play look like in your next match?',
      'What would a scout notice first about you?',
    ],
    lessons_data: [
      { n:1, title:'The Laws of the Game',                   time:20, level:'Beginner',     for:'Both',  note:'The 17 Laws are the foundation of every player\'s education. Law 1: a pitch of 90-120 m by 45-90 m, centre circle radius 9.15 m.' },
      { n:2, title:'Football Ethics & Fair Play',             time:15, level:'Beginner',     for:'Both',  note:'Respect teammates, opponents, referees and coaches. Accept decisions and move on.' },
      { n:3, title:'Understanding Positions & Formations',    time:25, level:'Intermediate', for:'Both',  note:'Formations are the tactical blueprint of a team; knowing them helps you read the game.' },
      { n:4, title:'Video Analysis & Match Intelligence',     time:30, level:'Advanced',     for:'Both',  note:'Elite players study the game as much as they practise it. Review your positioning in your own footage.' },
      { n:5, title:'Coaching Principles & Session Planning',  time:30, level:'Intermediate', for:'Coach', note:'The coaching cycle: Plan, Deliver, Observe, Analyse, Reflect.' },
      { n:6, title:'Player Development Pathways',             time:20, level:'Intermediate', for:'Both',  note:'The Long-Term Athlete Development model, from Active Start (under 6) to elite level.' },
      { n:7, title:'The History of African Football',         time:25, level:'Beginner',     for:'Both',  note:'Key milestones, from the first Africa Cup of Nations in 1957 (Sudan, won by Egypt).' },
      { n:8, title:'Scouting, Trials & Getting Noticed',      time:25, level:'Intermediate', for:'Player',note:'Talent is not enough: how scouts evaluate technical ability and what to do to be ready.' },
    ],
  },
  {
    id: 'c2', num: 2,
    title: 'Technical Training',
    topic: 'technical',
    color: '#d97706',
    colorLight: '#fffbeb',
    icon: 'bi-lightning-fill',
    lessons: 9, minutes: 230,
    description: 'Master ball control, passing, shooting, and tactical awareness: structured modules for every skill level.',
    gains: [
      'Improve first touch, passing, finishing and dribbling with structured drills',
      'Apply pressing, defending and set-piece principles',
      'Understand conditioning and goalkeeper fundamentals',
    ],
    reflect: [
      'Which drill will you repeat three times this week?',
      'Where do you lose the ball under pressure, and why?',
      'What is your best finishing technique, and when should you choose another?',
    ],
    lessons_data: [
      { n:1, title:'Ball Mastery & First Touch',              time:20, level:'Beginner',     for:'Player',note:'Your first touch sets up everything that follows. Drills such as toe taps, 30 seconds x 3 sets.' },
      { n:2, title:'Passing & Receiving Under Pressure',      time:25, level:'Intermediate', for:'Player',note:'Types of passes and when to use them, including the short inside-foot pass in tight spaces.' },
      { n:3, title:'Shooting Technique & Finishing',          time:25, level:'Intermediate', for:'Player',note:'Instep drive for power, inside-foot placement for accuracy. Finishing can be trained.' },
      { n:4, title:'Tactical Awareness & Pressing',           time:30, level:'Advanced',     for:'Both',  note:'Modern football is won and lost in transitions. Types of pressing, including the high press.' },
      { n:5, title:'Defending: Principles & Techniques',      time:25, level:'Intermediate', for:'Both',  note:'The 4 principles of defending, starting with delay: do not dive in.' },
      { n:6, title:'Set Pieces: Attacking & Defending',       time:25, level:'Advanced',     for:'Both',  note:'Set pieces account for roughly 30% of professional goals. Corners, including the near-post flick-on.' },
      { n:7, title:'Physical Conditioning for Footballers',   time:25, level:'Intermediate', for:'Both',  note:'An outfield player covers 10-13 km per match with 200-300 sprints.' },
      { n:8, title:'Goalkeeper Training & Fundamentals',      time:30, level:'Intermediate', for:'Both',  note:'The modern goalkeeper\'s role: last line of defence and the most specialised position.' },
      { n:9, title:'Dribbling, Skill Moves & 1v1 Dominance',  time:25, level:'Intermediate', for:'Player',note:'Know when to dribble, not just how: dribble when you have space to exploit.' },
    ],
  },
  {
    id: 'c3', num: 3,
    title: 'Sports Psychology',
    topic: 'psychology',
    color: '#7c3aed',
    colorLight: '#f5f3ff',
    icon: 'bi-lightbulb-fill',
    lessons: 7, minutes: 125,
    description: 'Build mental resilience, focus, and emotional intelligence for peak performance on and off the pitch.',
    gains: [
      'Develop a growth mindset and a reliable pre-match routine',
      'Stay focused under pressure and recover from setbacks',
      'Use visualisation and handle rejection constructively',
    ],
    reflect: [
      'What is your pre-match routine, and does it help?',
      'Describe a setback. What did it teach you?',
      'How do you contribute to trust in your team?',
    ],
    lessons_data: [
      { n:1, title:'The Winning Mindset',                     time:20, level:'Beginner',     for:'Both',  note:'Growth mindset versus fixed mindset: ability can be developed through dedication.' },
      { n:2, title:'Focus, Concentration & Pressure',         time:20, level:'Intermediate', for:'Both',  note:'Elite performance needs full focus on the present moment. Build a pre-performance routine.' },
      { n:3, title:'Resilience & Bouncing Back',              time:15, level:'Intermediate', for:'Both',  note:'Resilience is getting up every time you fall. Real stories of players who came back.' },
      { n:4, title:'Team Dynamics & Leadership',              time:20, level:'Intermediate', for:'Both',  note:'Great teams have psychological safety, clear roles, shared goals, trust and accountability.' },
      { n:5, title:'Pre-Match Preparation & Routine',         time:15, level:'Beginner',     for:'Both',  note:'How you prepare in the hours before a match decides how you perform: sleep, food, visualise.' },
      { n:6, title:'Visualisation & Mental Rehearsal',        time:15, level:'Intermediate', for:'Both',  note:'A vividly imagined experience trains the mind. A step-by-step method to visualise well.' },
      { n:7, title:'Dealing with Rejection & Career Setbacks',time:20, level:'Intermediate', for:'Both',  note:'Rejection is information about one club\'s needs at one moment, not a verdict on your ability.' },
    ],
  },
  {
    id: 'c4', num: 4,
    title: 'Health Education',
    topic: 'health',
    color: '#059669',
    colorLight: '#ecfdf5',
    icon: 'bi-heart-pulse-fill',
    lessons: 7, minutes: 145,
    description: 'Nutrition, mental health, injury prevention, and wellbeing: fuel your body and protect your career.',
    gains: [
      'Fuel training and matches with the right foods',
      'Prevent common injuries and recover well',
      'Know the warning signs for mental health, the anti-doping rules and basic first aid',
    ],
    reflect: [
      'What do you eat 2-3 hours before training?',
      'How many hours do you sleep on a normal night?',
      'Who would you ask for help if your mental health was struggling?',
    ],
    lessons_data: [
      { n:1, title:'Nutrition for Footballers',               time:20, level:'Beginner',     for:'Both',  note:'Carbohydrates are your primary fuel: rice, pasta, yam, sweet potato, oats, 2-3 hours before training or a match.' },
      { n:2, title:'Injury Prevention & Recovery',            time:25, level:'Intermediate', for:'Both',  note:'Most injuries can be prevented. Ankle sprains, hamstring strains, knee ligament injuries, groin strains, shin splints.' },
      { n:3, title:'Mental Health & Wellbeing',               time:20, level:'Beginner',     for:'Both',  note:'Mental health is as important as physical health. Learn the warning signs, such as persistent low mood.' },
      { n:4, title:'Sleep, Recovery & Performance',           time:15, level:'Beginner',     for:'Both',  note:'Sleep is the most powerful recovery tool. Ages 13-17 need 9-10 hours per night.' },
      { n:5, title:'Substance Awareness & Anti-Doping',       time:20, level:'Intermediate', for:'Both',  note:'FIFA and WADA prohibit performance-enhancing substances. Bans run from 2 years to life.' },
      { n:6, title:'First Aid & Emergency Response in Football',time:25,level:'Intermediate', for:'Both',  note:'The chain of survival for cardiac arrest. First step: call for help (112 in Nigeria).' },
      { n:7, title:"The Player's Body: Puberty, Growth & Development",time:20,level:'Beginner',for:'Player',note:'Ages 11-17 bring the biggest physical changes of life. Understand them to train smarter.' },
    ],
  },
  {
    id: 'c5', num: 5,
    title: 'Environmental Initiatives',
    topic: 'environment',
    color: '#16a34a',
    colorLight: '#f0fdf4',
    icon: 'bi-tree-fill',
    lessons: 6, minutes: 105,
    description: "Sustainability, stewardship of playing fields, and respect for the game's natural environment.",
    gains: [
      'Understand why sustainability matters in grassroots football',
      'Reduce waste and carbon footprint at venues',
      'Look after pitches, water and the social environment of the game',
    ],
    reflect: [
      'What is one waste habit at your pitch you could change?',
      'How can your team share transport to matches?',
      'Why does pitch quality affect injuries?',
    ],
    lessons_data: [
      { n:1, title:'Why Sustainability Matters in Grassroots Football',time:15,level:'Beginner',    for:'Both',  note:'Many Lagos community pitches suffer from poor drainage, erosion and litter. Clubs and players can help.' },
      { n:2, title:'Respect for Opponents, Officials & the Game',time:15,level:'Beginner',          for:'Both',  note:'Your opponent is your partner in the game. Compete hard, compete fairly.' },
      { n:3, title:'Green Football: Reducing Our Carbon Footprint',time:20,level:'Intermediate',    for:'Both',  note:'What players can do, for example sharing transport to training and matches.' },
      { n:4, title:'Waste Management at Football Venues',     time:15, level:'Beginner',            for:'Both',  note:'The 3 Rs: reduce, reuse, recycle. Bring a reusable bottle; use digital flyers.' },
      { n:5, title:'Climate Change & Its Impact on Football', time:20, level:'Intermediate',        for:'Both',  note:'Extreme heat (the 2022 World Cup moved to November) and flooding on community pitches.' },
      { n:6, title:'Water, Pitches & Facility Stewardship',   time:20, level:'Beginner',            for:'Both',  note:'The pitch is a shared resource. Good pitches significantly reduce injury rates.' },
    ],
  },
  {
    id: 'c6', num: 6,
    title: 'Community Engagement',
    topic: 'community',
    color: '#ea580c',
    colorLight: '#fff7ed',
    icon: 'bi-people-fill',
    lessons: 6, minutes: 120,
    description: 'Volunteering, mentorship, and outreach programmes that use football as a force for community change.',
    gains: [
      'See how football can change a community',
      'Mentor younger players and promote education',
      'Build a responsible personal brand and life skills',
    ],
    reflect: [
      'Who could you mentor this season?',
      'Who is excluded from football in your area, and why?',
      'What does your online profile say about you?',
    ],
    lessons_data: [
      { n:1, title:'Football as a Tool for Community Change', time:15, level:'Beginner',     for:'Both',  note:"OFA's mission in Ajeromi-Ifelodun: keep young people off the streets and build discipline and pathways." },
      { n:2, title:'Volunteering & Mentorship in Football',   time:20, level:'Beginner',     for:'Both',  note:'Giving back develops leadership, communication and empathy. Lead by example.' },
      { n:3, title:'Inclusivity & Outreach in Grassroots Football',time:20,level:'Intermediate',for:'Both',note:'Football belongs to everyone. Identify the barriers to participation, such as cost of kit or transport.' },
      { n:4, title:'Using Football to Promote Education',     time:20, level:'Intermediate', for:'Both',  note:'Football and education are complementary. OFA players must stay in school or vocational training.' },
      { n:5, title:'Social Media, Personal Brand & Responsibility',time:20,level:'Intermediate',for:'Both',note:'Your online presence can open doors or close them. What to avoid posting.' },
      { n:6, title:'Life Skills Through Football',            time:25, level:'Beginner',     for:'Both',  note:'Five life skills football builds, starting with decision-making under pressure.' },
    ],
  },
  {
    id: 'c7', num: 7,
    title: 'Football Tactics & Game Intelligence',
    topic: 'tactics',
    color: '#dc2626',
    colorLight: '#fef2f2',
    icon: 'bi-grid-fill',
    lessons: 5, minutes: 115,
    description: 'Understand how the modern game is structured, read the pitch like a professional, and make smarter decisions.',
    gains: [
      'Use spatial awareness and positioning to be in the right place',
      'Apply attacking principles and defensive shape',
      'Design counter-attacks and a simple set-piece system',
    ],
    reflect: [
      'Where should you stand when your team loses the ball?',
      'What triggers a good counter-attack?',
      'Which set piece could your team practise this week?',
    ],
    lessons_data: [
      { n:1, title:'Spatial Awareness & Positioning',         time:25, level:'Intermediate', for:'Both',  note:'Position yourself in relation to the ball, teammates, opponents and the goal.' },
      { n:2, title:'Attacking Principles: Creating & Using Space',time:25,level:'Intermediate',for:'Both',note:'The 4 principles of attacking play, starting with penetration.' },
      { n:3, title:'Defensive Organisation: Shape, Compactness & Pressing Traps',time:25,level:'Advanced',for:'Both',note:'Stay compact horizontally and vertically. Defend smarter, not just harder.' },
      { n:4, title:'Counter-Attacking Football',              time:20, level:'Advanced',     for:'Both',  note:'The most decisive and most underused weapon in grassroots football. Know the conditions for success.' },
      { n:5, title:'Set-Piece Design: Creating a Set-Piece System',time:20,level:'Advanced',  for:'Both',  note:'Set pieces matter even more at grassroots level, where defensive organisation is weaker.' },
    ],
  },
  {
    id: 'c8', num: 8,
    title: 'Career & Life After Football',
    topic: 'career',
    color: '#0891b2',
    colorLight: '#ecfeff',
    icon: 'bi-briefcase-fill',
    lessons: 4, minutes: 90,
    description: 'Prepare for professional football and life beyond it: financial literacy, career planning, and entrepreneurship.',
    gains: [
      'Understand income versus wealth and manage money wisely',
      'Know the pathways into professional football',
      'Plan a dual career and explore roles beyond playing',
    ],
    reflect: [
      'What is your plan if football does not work out?',
      'Which non-playing football career interests you?',
      'How are you balancing school and training?',
    ],
    lessons_data: [
      { n:1, title:'Financial Literacy for Young Athletes',   time:25, level:'Intermediate', for:'Both',  note:'Income is what you earn; wealth is what you keep and grow. Most footballers who struggle were never taught to manage money.' },
      { n:2, title:'Pathways into Professional Football',     time:20, level:'Intermediate', for:'Player',note:'Routes into the pro game, such as the NPFL academy pathway: watch annual trial announcements.' },
      { n:3, title:'Careers in Football Beyond Playing',      time:25, level:'Beginner',     for:'Both',  note:'Coaching (UEFA/CAF licences) and many other direct football roles.' },
      { n:4, title:'The Dual Career: Balancing Football and Education',time:20,level:'Beginner',for:'Both',note:'Less than 1% of youth academy players reach the professional game. Education is the safest path.' },
    ],
  },
]

// ─── Learning paths by role (from PDF page 3) ─────────────────────────────────
const LEARNING_PATHS = [
  {
    role: 'Players',
    color: '#2563eb',
    icon: 'bi-person-arms-up',
    path: 'Courses 2, 3 and 4 first. Then Course 1 (Laws, Ethics, Positions, Scouting and Trials) and Course 8 (Pathways, Dual Career).',
    courses: [2, 3, 4, 1, 8],
  },
  {
    role: 'Coaches',
    color: '#d97706',
    icon: 'bi-clipboard2-pulse',
    path: 'Course 1 (Coaching Principles, Player Development, Video Analysis), Course 7 (Tactics), Course 2 (Pressing, Defending, Set Pieces) and Course 3 (Team Dynamics).',
    courses: [1, 7, 2, 3],
  },
  {
    role: 'Academies & Clubs',
    color: '#7c3aed',
    icon: 'bi-building',
    path: 'Use the full curriculum as a player education programme. Courses 1, 4, 6 and 8 cover education, wellbeing, community and life after football.',
    courses: [1, 4, 6, 8],
  },
  {
    role: 'Sports Analysts',
    color: '#059669',
    icon: 'bi-graph-up-arrow',
    path: 'Course 1 Lesson 4 (Video Analysis), Course 7 (Tactics and Game Intelligence) and Course 2 Lesson 4 (Pressing).',
    courses: [1, 7, 2],
  },
  {
    role: 'Agents & Scouts',
    color: '#dc2626',
    icon: 'bi-binoculars',
    path: 'Course 1 Lessons 6 and 8 (Development Pathways, How Scouts Evaluate), Course 3 Lesson 7 (Rejection) and Course 8 Lessons 2 and 3 (Pathways, Careers).',
    courses: [1, 3, 8],
  },
]

// ─── 4-week suggested plan (from PDF page 3) ──────────────────────────────────
const FOUR_WEEK_PLAN = [
  { week: 'Week 1: Foundations',       desc: 'Course 1 Lessons 1 to 3, Course 3 Lesson 1, Course 4 Lesson 1.' },
  { week: 'Week 2: Skills and mindset',desc: 'Course 2 Lessons 1 to 3, Course 3 Lessons 2 and 5, Course 4 Lesson 4.' },
  { week: 'Week 3: Game intelligence', desc: 'Course 7 Lessons 1 and 2, Course 2 Lessons 4 and 5, Course 4 Lessons 2 and 3.' },
  { week: 'Week 4: Your future',       desc: 'Course 1 Lesson 8, Course 8 Lessons 1 to 4, Course 6 Lesson 5.' },
]

const TOPICS = [
  'Football Education','Technical Training','Sports Psychology','Health Education',
  'Environmental Initiatives','Community Engagement','Football Tactics','Career Planning',
  'Goalkeeping','Set Pieces','Player Development','Scouting & Recruitment',
  'Nutrition & Recovery','Coaching Methodology','Sports Analytics',
  'Agent & Transfer','Club Management','Video Analysis','Youth Development',
  'FIFA Regulations','Sports Medicine','Other',
]

const EMPTY_FORM = { title:'', topic:'', description:'', benefits:'', content:'', language:'en', tags:'' }

async function translateText(text, lang) {
  if (!text || lang === 'en') return text
  try {
    const r = await fetch('https://libretranslate.de/translate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text, source: 'en', target: lang, format: 'text' }),
    })
    if (!r.ok) throw new Error()
    const d = await r.json()
    return d.translatedText || text
  } catch { return text }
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

function ForBadge({ forWho }) {
  if (!forWho || forWho === 'Both') return null
  return (
    <span className="badge" style={{ background: '#f0f0f0', color: '#555', fontSize: 11 }}>{forWho}</span>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SportEducationPage({ supabase, user, userRole, onSignup, isAdmin }) {
  // Views: 'list' | 'course' | 'create' | 'admin' | 'paths'
  const [view,          setView]         = useState('list')
  const [selectedCourse,setSelectedCourse] = useState(null)
  const [dbCourses,     setDbCourses]    = useState([])
  const [loading,       setLoading]      = useState(true)
  const [form,          setForm]         = useState(EMPTY_FORM)
  const [saving,        setSaving]       = useState(false)
  const [error,         setError]        = useState('')
  const [notice,        setNotice]       = useState('')
  const [search,        setSearch]       = useState('')
  const [topicFilter,   setTopicFilter]  = useState('')
  const [levelFilter,   setLevelFilter]  = useState('')
  const [displayLang,   setDisplayLang]  = useState('en')
  const [translated,    setTranslated]   = useState({})
  const [translating,   setTranslating]  = useState(false)
  const [adminTab,      setAdminTab]     = useState('pending')
  const [comments,      setComments]     = useState([])
  const [commentText,   setCommentText]  = useState('')
  const [commentBusy,   setCommentBusy]  = useState(false)
  const [selectedDb,    setSelectedDb]   = useState(null)

  const canCreate = user && ['coach','agent','sports_analyst','academy','super_admin'].includes(userRole)

  // Load DB courses
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let alive = true
    const q = isAdmin
      ? supabase.from('courses').select('*, profiles(full_name,role)').order('created_at', { ascending: false })
      : supabase.from('courses').select('*, profiles(full_name,role)').eq('status', 'approved').order('created_at', { ascending: false })
    q.then(({ data }) => { if (alive) { setDbCourses(data ?? []); setLoading(false) } })
    return () => { alive = false }
  }, [supabase, isAdmin])

  // Translate selected OFA course when language changes
  useEffect(() => {
    if (displayLang === 'en' || !selectedCourse) { setTranslated({}); return }
    setTranslating(true)
    const c = selectedCourse
    Promise.all([
      translateText(c.title, displayLang),
      translateText(c.description, displayLang),
      Promise.all(c.lessons_data.map(l => translateText(l.title, displayLang))),
      Promise.all(c.lessons_data.map(l => translateText(l.note, displayLang))),
      Promise.all(c.gains.map(g => translateText(g, displayLang))),
      Promise.all(c.reflect.map(r => translateText(r, displayLang))),
    ]).then(([tTitle, tDesc, tTitles, tNotes, tGains, tReflect]) => {
      setTranslated({ title: tTitle, description: tDesc, lessonTitles: tTitles, lessonNotes: tNotes, gains: tGains, reflect: tReflect })
      setTranslating(false)
    })
  }, [displayLang, selectedCourse])

  // Filtered OFA courses
  const filteredOfa = OFA_CURRICULUM.filter(c => {
    if (topicFilter && c.topic !== topicFilter) return false
    if (levelFilter) {
      const hasLevel = c.lessons_data.some(l => l.level === levelFilter)
      if (!hasLevel) return false
    }
    if (search) {
      const q = search.toLowerCase()
      return c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.lessons_data.some(l => l.title.toLowerCase().includes(q) || l.note.toLowerCase().includes(q))
    }
    return true
  })

  // Filtered DB courses
  const filteredDb = dbCourses.filter(c => {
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

  const saveCourse = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.topic || !form.description.trim()) {
      setError('Title, topic and description are required.'); return
    }
    setSaving(true); setError('')
    const payload = {
      created_by: user.id, title: form.title.trim(), topic: form.topic,
      description: form.description.trim(), benefits: form.benefits.trim() || null,
      content: form.content.trim() || null, language: form.language,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      status: userRole === 'super_admin' ? 'approved' : 'pending',
    }
    const { data, error: err } = await supabase.from('courses').insert(payload).select().single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setDbCourses(prev => [data, ...prev])
    setForm(EMPTY_FORM); setView('list')
    setNotice(userRole === 'super_admin' ? 'Course published.' : 'Course submitted for review. Admin will approve it shortly.')
  }

  const goBack = () => {
    setView('list'); setSelectedCourse(null); setSelectedDb(null)
    setTranslated({}); setDisplayLang('en')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ─── OFA Course Detail ───────────────────────────────────────────────────────
  if (view === 'course' && selectedCourse) {
    const c = selectedCourse
    const T = translated
    const tTitle = T.title || c.title
    const tDesc  = T.description || c.description
    const totalMins = c.lessons_data.reduce((s, l) => s + l.time, 0)
    const levels = [...new Set(c.lessons_data.map(l => l.level))]
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={goBack}>
          <i className="bi bi-arrow-left" /> Back to Sport Education
        </button>

        {/* Hero banner */}
        <div className="rounded-4 p-4 mb-4 position-relative overflow-hidden text-white"
          style={{ background: `linear-gradient(135deg, ${c.color}ee, ${c.color}99)` }}>
          <div className="position-absolute top-0 end-0 p-3 opacity-10 d-none d-md-block">
            <i className={`bi ${c.icon}`} style={{ fontSize: 100 }} />
          </div>
          <div className="d-flex gap-3 align-items-center mb-3 flex-wrap">
            <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width:56, height:56, background:'rgba(255,255,255,0.2)' }}>
              <i className={`bi ${c.icon} fs-4`} />
            </div>
            <div>
              <div className="small opacity-75 mb-1 fw-semibold">COURSE {c.num} · OFA CURRICULUM</div>
              <h1 className="h4 fw-bold mb-0">{translating ? <span className="spinner-border spinner-border-sm me-2 opacity-75" /> : null}{tTitle}</h1>
            </div>
          </div>
          <p className="mb-3 opacity-90" style={{ maxWidth: 640 }}>{tDesc}</p>
          <div className="d-flex flex-wrap gap-2">
            <span className="badge px-3 py-2" style={{ background:'rgba(255,255,255,0.2)', fontSize:12 }}>
              <i className="bi bi-collection-fill me-1" />{c.lessons} Lessons
            </span>
            <span className="badge px-3 py-2" style={{ background:'rgba(255,255,255,0.2)', fontSize:12 }}>
              <i className="bi bi-clock me-1" />{totalMins} min
            </span>
            {levels.map(lv => (
              <span key={lv} className="badge px-3 py-2" style={{ background:'rgba(255,255,255,0.2)', fontSize:12 }}>{lv}</span>
            ))}
            <span className="badge px-3 py-2" style={{ background:'rgba(255,255,255,0.2)', fontSize:12 }}>
              <i className="bi bi-award me-1" />Free · Verified
            </span>
          </div>
        </div>

        {/* Language selector */}
        <div className="card border-0 shadow-sm p-3 mb-4">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="small fw-semibold text-muted me-1"><i className="bi bi-translate me-1" />View in:</span>
            {SUPPORTED_LANGS.map(l => (
              <button key={l.code}
                className={`btn btn-sm ${displayLang === l.code ? 'btn-primary' : 'btn-outline-secondary'}`}
                style={{ fontSize: 12 }}
                onClick={() => setDisplayLang(l.code)}>
                {l.label}
              </button>
            ))}
            {translating && (
              <span className="text-muted small ms-2">
                <span className="spinner-border spinner-border-sm me-1" />Translating…
              </span>
            )}
          </div>
        </div>

        {/* What you will gain + Reflect */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6">
            <div className="card border-0 h-100 p-3" style={{ background: c.colorLight }}>
              <div className="fw-bold small mb-2" style={{ color: c.color }}>
                <i className="bi bi-check2-all me-2" />WHAT YOU WILL GAIN
              </div>
              <ul className="mb-0 ps-3">
                {(T.gains || c.gains).map((g, i) => (
                  <li key={i} className="small text-muted mb-1" style={{ lineHeight: 1.5 }}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="card border-0 h-100 p-3" style={{ background: '#f8fafc' }}>
              <div className="fw-bold small mb-2 text-primary">
                <i className="bi bi-question-circle me-2" />REFLECT AND SELF-CHECK
              </div>
              <ul className="mb-0 ps-3">
                {(T.reflect || c.reflect).map((r, i) => (
                  <li key={i} className="small text-muted mb-1" style={{ lineHeight: 1.5 }}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Lessons table */}
        <div className="card border-0 shadow-sm overflow-hidden mb-5">
          <div className="p-3 border-bottom d-flex align-items-center gap-2"
            style={{ background: c.colorLight }}>
            <i className={`bi ${c.icon}`} style={{ color: c.color }} />
            <span className="fw-bold small" style={{ color: c.color }}>LESSONS IN THIS COURSE</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0" style={{ fontSize: 13 }}>
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  <th className="ps-3" style={{ width: 36 }}>#</th>
                  <th>Lesson</th>
                  <th style={{ width: 70 }}>Time</th>
                  <th style={{ width: 110 }}>Level</th>
                  <th style={{ width: 70 }}>For</th>
                </tr>
              </thead>
              <tbody>
                {c.lessons_data.map((l, idx) => {
                  const tLessonTitle = T.lessonTitles?.[idx] || l.title
                  const tLessonNote  = T.lessonNotes?.[idx]  || l.note
                  return (
                    <tr key={l.n}>
                      <td className="ps-3 fw-bold align-middle" style={{ color: c.color }}>{l.n}</td>
                      <td className="align-middle py-3">
                        <div className="fw-semibold mb-1">{tLessonTitle}</div>
                        <div className="text-muted" style={{ fontSize: 12, lineHeight: 1.4 }}>{tLessonNote}</div>
                      </td>
                      <td className="align-middle text-muted">{l.time} min</td>
                      <td className="align-middle"><LevelBadge level={l.level} /></td>
                      <td className="align-middle text-muted small">{l.for}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* OFA Footer card */}
        <div className="card border-0 p-4 mb-4" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0 !important' }}>
          <div className="d-flex gap-3 align-items-start">
            <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width:48, height:48, background:'#059669', color:'#fff' }}>
              <i className="bi bi-award-fill fs-5" />
            </div>
            <div>
              <div className="fw-bold mb-1">Olufunke Football Academy (OFA)</div>
              <div className="small text-muted mb-1">Ajeromi-Ifelodun, Lagos State, Nigeria</div>
              <div className="small text-muted">
                <i className="bi bi-envelope me-1" />olufunkefootballacademy@gmail.com
                &nbsp;·&nbsp;
                <i className="bi bi-telephone me-1" />09079917993
              </div>
              <div className="small text-muted mt-1">
                This course is part of the OFA E-Learning Curriculum · 8 Courses · 52 Lessons · 18h 40m · December 2026
              </div>
              <div className="small mt-1" style={{ color:'#6b7280' }}>
                Curriculum content is for education only. Health and first-aid lessons do not replace advice from a qualified professional. SportBridge is not affiliated with FIFA, WADA, CAF, UEFA or the NPFL.
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── DB Course Detail ────────────────────────────────────────────────────────
  if (view === 'db-detail' && selectedDb) {
    const c = selectedDb
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={goBack}>
          <i className="bi bi-arrow-left" /> Back to Sport Education
        </button>
        <div className="card border-0 shadow-sm overflow-hidden mb-4">
          <div className="p-4" style={{ background: 'linear-gradient(135deg,#1e40af,#2563eb)' }}>
            <div className="text-white">
              <span className="badge mb-2" style={{ background:'rgba(255,255,255,0.2)', fontSize:11 }}>{c.topic}</span>
              <h2 className="h4 fw-bold mb-1">{c.title}</h2>
              <div className="small opacity-75">By {c.profiles?.full_name ?? 'Community member'} · {timeAgo(c.created_at)}</div>
            </div>
          </div>
          <div className="card-body p-4">
            {c.description && <p className="text-muted mb-4">{c.description}</p>}
            {c.benefits && (
              <div className="mb-4">
                <div className="fw-bold small mb-2 text-primary">WHAT YOU WILL GAIN</div>
                <p className="small text-muted">{c.benefits}</p>
              </div>
            )}
            {c.content && (
              <div className="mb-4">
                <div className="fw-bold small mb-2">COURSE CONTENT</div>
                <div className="p-3 rounded" style={{ background:'var(--bs-secondary-bg)', fontSize:13, whiteSpace:'pre-wrap' }}>{c.content}</div>
              </div>
            )}
            {isAdmin && c.status === 'pending' && (
              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-success btn-sm" onClick={() => { reviewCourse(c.id,'approved'); goBack() }}>
                  <i className="bi bi-check2-circle me-1" />Approve
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => { reviewCourse(c.id,'rejected'); goBack() }}>
                  <i className="bi bi-x-circle me-1" />Reject
                </button>
              </div>
            )}
          </div>
        </div>
        {user && (
          <div className="card border-0 shadow-sm p-4">
            <div className="fw-bold mb-3">Comments</div>
            <div className="d-flex gap-2 mb-3">
              <input className="form-control form-control-sm" placeholder="Add a comment…"
                value={commentText} onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); postComment() } }} />
              <button className="btn btn-primary btn-sm flex-shrink-0" onClick={postComment} disabled={commentBusy || !commentText.trim()}>
                {commentBusy ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-send" />}
              </button>
            </div>
            {comments.length === 0
              ? <p className="text-muted small">No comments yet. Be the first!</p>
              : comments.map(cm => (
                <div key={cm.id} className="d-flex gap-2 mb-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 fw-bold"
                    style={{ width:32, height:32, background:'#2563eb', color:'#fff', fontSize:12 }}>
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

  // ─── Create Course ───────────────────────────────────────────────────────────
  if (view === 'create') {
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={() => setView('list')}>
          <i className="bi bi-arrow-left" /> Back
        </button>
        <div className="card border-0 shadow-sm p-4">
          <h2 className="h5 fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-mortarboard-fill me-2 text-primary" />Create a Course
          </h2>
          <p className="text-muted small mb-4">Share your knowledge with the SportBridge community. Your course will be reviewed before publishing.</p>
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          <form onSubmit={saveCourse}>
            <div className="row g-3">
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
                <textarea className="form-control" rows={6} value={form.content} onChange={e => setForm(f=>({...f,content:e.target.value}))} placeholder="Paste lesson outlines, notes, or key points here…" />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small">Tags (comma-separated)</label>
                <input className="form-control" value={form.tags} onChange={e => setForm(f=>({...f,tags:e.target.value}))} placeholder="e.g. football, tactics, pressing" />
              </div>
            </div>
            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-primary px-4" type="submit" disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-send me-2" />Submit Course</>}
              </button>
              <button className="btn btn-outline-secondary" type="button" onClick={() => setView('list')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // ─── Admin Panel ─────────────────────────────────────────────────────────────
  if (view === 'admin' && isAdmin) {
    const tabCourses = adminTab === 'pending' ? pendingCourses : adminTab === 'approved' ? approvedCourses : rejectedCourses
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={() => setView('list')}>
          <i className="bi bi-arrow-left" /> Back
        </button>
        <div className="d-flex align-items-center gap-2 mb-4 flex-wrap">
          <h2 className="h5 fw-bold mb-0"><i className="bi bi-shield-check me-2 text-primary" />Course Review Panel</h2>
          {pendingCourses.length > 0 && <span className="badge bg-warning text-dark">{pendingCourses.length} pending</span>}
        </div>
        <ul className="nav nav-tabs mb-4">
          {[['pending','Pending','warning'],[' approved','Approved','success'],['rejected','Rejected','danger']].map(([t,l,c]) => {
            const tab = t.trim()
            const count = tab==='pending'?pendingCourses.length:tab==='approved'?approvedCourses.length:rejectedCourses.length
            return (
              <li className="nav-item" key={tab}>
                <button className={`nav-link${adminTab===tab?' active':''}`} onClick={() => setAdminTab(tab)}>
                  {l} <span className={`badge ms-1 bg-${c}${c==='warning'?' text-dark':''}`}>{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {tabCourses.length === 0
          ? <p className="text-muted small">No {adminTab} courses.</p>
          : tabCourses.map(c => (
            <div key={c.id} className="card border-0 shadow-sm mb-3 p-3">
              <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                <div className="flex-grow-1">
                  <div className="fw-semibold mb-1">{c.title}</div>
                  <div className="small text-muted mb-1">{c.topic} · By {c.profiles?.full_name ?? 'User'} · {timeAgo(c.created_at)}</div>
                  <p className="small text-muted mb-0">{c.description}</p>
                </div>
                {adminTab === 'pending' && (
                  <div className="d-flex gap-2 flex-shrink-0">
                    <button className="btn btn-success btn-sm" onClick={() => reviewCourse(c.id,'approved')}>
                      <i className="bi bi-check2-circle me-1" />Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => reviewCourse(c.id,'rejected')}>
                      <i className="bi bi-x-circle me-1" />Reject
                    </button>
                  </div>
                )}
                {adminTab !== 'pending' && (
                  <span className={`badge flex-shrink-0 ${adminTab==='approved'?'bg-success':'bg-danger'}`}>{c.status}</span>
                )}
              </div>
            </div>
          ))
        }
      </div>
    )
  }

  // ─── Learning Paths ───────────────────────────────────────────────────────────
  if (view === 'paths') {
    return (
      <div>
        <button className="btn btn-sm btn-outline-secondary mb-4 d-flex align-items-center gap-2" onClick={() => setView('list')}>
          <i className="bi bi-arrow-left" /> Back
        </button>
        <h2 className="h5 fw-bold mb-1"><i className="bi bi-signpost-fill me-2 text-primary" />Learning Paths by Role</h2>
        <p className="text-muted small mb-4">You do not have to take every course. Start with the path that matches your role, then explore the rest.</p>
        <div className="d-grid gap-3 mb-5">
          {LEARNING_PATHS.map(lp => (
            <div key={lp.role} className="card border-0 shadow-sm overflow-hidden">
              <div className="d-flex">
                <div className="d-flex align-items-center justify-content-center flex-shrink-0 p-3"
                  style={{ background: lp.color, width: 64 }}>
                  <i className={`bi ${lp.icon} text-white fs-4`} />
                </div>
                <div className="p-3 flex-grow-1">
                  <div className="fw-bold mb-1" style={{ color: lp.color }}>{lp.role}</div>
                  <div className="small text-muted mb-2">{lp.path}</div>
                  <div className="d-flex flex-wrap gap-1">
                    {lp.courses.map(n => {
                      const course = OFA_CURRICULUM.find(c => c.num === n)
                      if (!course) return null
                      return (
                        <button key={n} className="btn btn-sm" style={{ background: course.colorLight, color: course.color, fontSize: 11, border:`1px solid ${course.color}33` }}
                          onClick={() => { setSelectedCourse(course); setView('course'); window.scrollTo({top:0, behavior:'smooth'}) }}>
                          Course {n}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <h3 className="h6 fw-bold mb-3"><i className="bi bi-calendar-check me-2 text-primary" />A Suggested 4-Week Plan</h3>
        <p className="text-muted small mb-3">About 20 to 30 minutes a day, five days a week. Adjust to your own schedule.</p>
        <div className="d-grid gap-2 mb-4">
          {FOUR_WEEK_PLAN.map(w => (
            <div key={w.week} className="card border-0 shadow-sm p-3 d-flex flex-row gap-3 align-items-start">
              <div className="rounded px-2 py-1 fw-bold flex-shrink-0" style={{ background:'#eff6ff', color:'#2563eb', fontSize:12 }}>{w.week.split(':')[0]}</div>
              <div>
                <div className="fw-semibold small mb-0">{w.week}</div>
                <div className="small text-muted">{w.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="card border-0 p-3" style={{ background:'#f8fafc' }}>
          <div className="fw-bold small mb-2">Tips for getting the most from every lesson</div>
          <ul className="mb-0 ps-3">
            <li className="small text-muted mb-1">Take one lesson, then put one idea into practice at your next training session.</li>
            <li className="small text-muted mb-1">Write down your answers to the reflection questions. Share them with your coach or teammates.</li>
            <li className="small text-muted mb-1">Revisit Beginner lessons after a few weeks. You will notice more.</li>
            <li className="small text-muted">Coaches and academies: choose one course a month for your whole squad and discuss it together.</li>
          </ul>
        </div>
      </div>
    )
  }

  // ─── Main List ────────────────────────────────────────────────────────────────
  const totalMinsAll = OFA_CURRICULUM.reduce((s, c) => s + c.minutes, 0)
  const hh = Math.floor(totalMinsAll / 60), mm = totalMinsAll % 60

  return (
    <div>
      {/* Header row */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-mortarboard-fill me-2 text-primary" />Sport Education
          </h1>
          <p className="text-muted small mb-0">
            Courses, guides and training materials from verified coaches, analysts, academies and agents.
          </p>
        </div>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <select className="form-select form-select-sm" style={{ width:'auto' }}
            value={displayLang} onChange={e => setDisplayLang(e.target.value)}>
            {SUPPORTED_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
            onClick={() => setView('paths')}>
            <i className="bi bi-signpost-fill" />Learning Paths
          </button>
          {canCreate && (
            <button className="btn btn-primary btn-sm d-flex align-items-center gap-2"
              onClick={() => setView('create')}>
              <i className="bi bi-plus-circle-fill" />Create Course
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-warning btn-sm d-flex align-items-center gap-2 position-relative"
              onClick={() => setView('admin')}>
              <i className="bi bi-shield-check" />Review
              {pendingCourses.length > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize:9 }}>
                  {pendingCourses.length}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {notice && <div className="alert alert-success py-2 small mb-3"><i className="bi bi-check-circle me-2" />{notice}</div>}

      {/* OFA Banner */}
      <div className="card border-0 mb-4 overflow-hidden rounded-4"
        style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)' }}>
        <div className="card-body p-4">
          <div className="row align-items-center g-3">
            <div className="col-12 col-md-9">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width:52, height:52, background:'rgba(255,255,255,0.1)' }}>
                  <i className="bi bi-award-fill fs-4 text-warning" />
                </div>
                <div>
                  <div className="fw-bold text-white fs-6">OFA E-Learning Curriculum</div>
                  <div className="small" style={{ color:'#94a3b8' }}>Olufunke Football Academy · Ajeromi-Ifelodun, Lagos · December 2026</div>
                </div>
              </div>
              <p className="mb-3" style={{ color:'#cbd5e1', fontSize:13, maxWidth:580 }}>
                A complete football education, built for Nigeria and open to the world. Each lesson is 15 to 30 minutes — learn between training sessions.
              </p>
              <div className="d-flex flex-wrap gap-3">
                {[
                  { icon:'bi-collection', val:'8', label:'Courses' },
                  { icon:'bi-list-ul',    val:'52', label:'Lessons' },
                  { icon:'bi-clock',      val:`${hh}h ${mm}m`, label:'Total time' },
                  { icon:'bi-translate',  val:'5', label:'Languages' },
                  { icon:'bi-globe-africa', val:'Nigeria', label:'Focused' },
                ].map(stat => (
                  <div key={stat.label} className="rounded-3 px-3 py-2 text-center" style={{ background:'rgba(255,255,255,0.08)', minWidth:72 }}>
                    <div className="fw-bold text-warning" style={{ fontSize:16 }}>{stat.val}</div>
                    <div style={{ color:'#94a3b8', fontSize:11 }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12 col-md-3 text-md-end d-none d-md-block">
              <div className="display-3 fw-black opacity-10 text-white" style={{ fontWeight:900 }}>OFA</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control" type="search" placeholder="Search courses, lessons, topics…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="col-6 col-md-4">
            <select className="form-select form-select-sm" value={topicFilter} onChange={e => setTopicFilter(e.target.value)}>
              <option value="">— All topics —</option>
              {OFA_CURRICULUM.map(c => <option key={c.topic} value={c.topic}>{c.title}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select form-select-sm" value={levelFilter} onChange={e => setLevelFilter(e.target.value)}>
              <option value="">— All levels —</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* OFA Course grid */}
      <div className="mb-3 d-flex align-items-center gap-2 flex-wrap">
        <h2 className="h6 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
          <i className="bi bi-award me-2 text-warning" />OFA Academy Curriculum
        </h2>
        <span className="badge bg-success" style={{ fontSize:11 }}>Verified · Free</span>
        {(search || topicFilter || levelFilter) && (
          <button className="btn btn-outline-secondary btn-sm ms-auto" style={{ fontSize:11 }}
            onClick={() => { setSearch(''); setTopicFilter(''); setLevelFilter('') }}>
            <i className="bi bi-x-circle me-1" />Clear filters
          </button>
        )}
      </div>

      {filteredOfa.length === 0 && (
        <div className="text-center py-4 text-muted small mb-4">No OFA courses match your filter.</div>
      )}

      <div className="row g-3 mb-5">
        {filteredOfa.map(course => {
          const levels = [...new Set(course.lessons_data.map(l => l.level))]
          return (
            <div key={course.id} className="col-12 col-sm-6 col-xl-4">
              <div className="card border-0 shadow-sm h-100 overflow-hidden"
                style={{ cursor:'pointer', transition:'transform .15s, box-shadow .15s' }}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 10px 28px rgba(0,0,0,0.12)' }}
                onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
                onClick={() => { setSelectedCourse(course); setView('course'); window.scrollTo({top:0, behavior:'smooth'}) }}>
                {/* Colour strip header */}
                <div style={{ height:4, background: course.color }} />
                <div className="card-body d-flex flex-column p-3">
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width:44, height:44, background: course.colorLight }}>
                      <i className={`bi ${course.icon}`} style={{ color: course.color, fontSize:20 }} />
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize:11, fontWeight:600 }}>COURSE {course.num}</div>
                      <div className="fw-bold" style={{ color: course.color, fontSize:14, lineHeight:1.3 }}>{course.title}</div>
                    </div>
                  </div>
                  <p className="small text-muted mb-3 flex-grow-1" style={{ lineHeight:1.5, fontSize:12 }}>
                    {course.description.length > 100 ? course.description.slice(0,100)+'…' : course.description}
                  </p>
                  {/* Lesson previews */}
                  <div className="mb-3">
                    {course.lessons_data.slice(0,3).map((l,i) => (
                      <div key={i} className="d-flex align-items-center gap-2 mb-1">
                        <i className="bi bi-play-circle-fill" style={{ color: course.color, fontSize:12, flexShrink:0 }} />
                        <span className="text-muted text-truncate" style={{ fontSize:12 }}>{l.title}</span>
                      </div>
                    ))}
                    {course.lessons_data.length > 3 && (
                      <div className="text-muted" style={{ fontSize:11, paddingLeft:20 }}>+{course.lessons_data.length - 3} more lessons</div>
                    )}
                  </div>
                  {/* Meta chips */}
                  <div className="d-flex flex-wrap gap-1 mb-3">
                    <span className="badge" style={{ background: course.colorLight, color: course.color, border:`1px solid ${course.color}33`, fontSize:11 }}>
                      <i className="bi bi-collection-fill me-1" />{course.lessons} lessons
                    </span>
                    <span className="badge" style={{ background:'#f8fafc', color:'#555', fontSize:11 }}>
                      <i className="bi bi-clock me-1" />{course.minutes} min
                    </span>
                    {levels.slice(0,2).map(lv => <LevelBadge key={lv} level={lv} />)}
                  </div>
                  <button className="btn btn-sm w-100 fw-semibold"
                    style={{ background: course.color, color:'#fff', fontSize:13 }}>
                    <i className="bi bi-book-fill me-2" />Start Learning
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Community courses (from DB) */}
      {!loading && filteredDb.length > 0 && (
        <div className="mb-5">
          <div className="d-flex align-items-center gap-2 mb-3">
            <h2 className="h6 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-people me-2 text-primary" />Community Courses
            </h2>
            <span className="badge bg-primary" style={{ fontSize:11 }}>{filteredDb.length}</span>
          </div>
          <div className="row g-3">
            {filteredDb.map(c => (
              <div key={c.id} className="col-12 col-sm-6 col-xl-4">
                <div className="card border-0 shadow-sm h-100" style={{ cursor:'pointer' }}
                  onClick={() => { setSelectedDb(c); loadComments(c.id); setView('db-detail'); window.scrollTo({top:0, behavior:'smooth'}) }}>
                  <div className="card-body p-3 d-flex flex-column">
                    <div className="d-flex align-items-start gap-2 mb-2">
                      <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width:36, height:36, background:'var(--fc-blue-500)', color:'#fff' }}>
                        <i className="bi bi-mortarboard-fill" style={{ fontSize:14 }} />
                      </div>
                      <div className="flex-grow-1 min-w-0">
                        <div className="fw-semibold text-truncate" style={{ fontSize:14 }}>{c.title}</div>
                        <div className="small text-muted">{c.topic}</div>
                      </div>
                      {isAdmin && c.status !== 'approved' && (
                        <span className={`badge ms-1 flex-shrink-0 ${c.status==='pending'?'bg-warning text-dark':'bg-danger'}`}>{c.status}</span>
                      )}
                    </div>
                    <p className="small text-muted flex-grow-1 mb-2" style={{ fontSize:12 }}>
                      {(c.description||'').length > 90 ? c.description.slice(0,90)+'…' : c.description}
                    </p>
                    <div className="small text-muted mt-auto">{c.profiles?.full_name ?? 'Community'} · {timeAgo(c.created_at)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-4 text-muted small">
          <span className="spinner-border spinner-border-sm me-2" />Loading community courses…
        </div>
      )}

      {/* Empty */}
      {!loading && filteredOfa.length === 0 && filteredDb.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-mortarboard fs-1 d-block mb-3" style={{ color:'var(--fc-blue-300)' }} />
          <div className="fw-semibold mb-1">No courses match your search</div>
          <div className="text-muted small mb-3">Try different keywords or clear the filter.</div>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => { setSearch(''); setTopicFilter(''); setLevelFilter('') }}>
            Clear filters
          </button>
        </div>
      )}

      {/* Guest CTA */}
      {!user && onSignup && (
        <div className="card border-0 mt-4 p-4 text-center rounded-4"
          style={{ background:'linear-gradient(135deg,#0f172a,#1e3a5f)', color:'#fff' }}>
          <i className="bi bi-lock-fill fs-3 mb-2 text-warning" />
          <div className="fw-bold mb-1">Create a free account to access all courses</div>
          <div className="small mb-3" style={{ color:'#94a3b8' }}>Join coaches, agents, players and academies sharing knowledge on SportBridge.</div>
          <button className="btn btn-warning fw-bold" onClick={onSignup}>
            <i className="bi bi-person-plus me-2" />Join SportBridge — Free
          </button>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 p-3 rounded" style={{ background:'#f8fafc', fontSize:11, color:'#94a3b8', lineHeight:1.6 }}>
        Curriculum content is provided by Olufunke Football Academy and is for education only. Health, nutrition, injury and first-aid lessons are general guidance and do not replace advice from a doctor, physiotherapist or qualified first-aider. SportBridge is an independent platform and is not affiliated with FIFA, WADA, CAF, UEFA or the NPFL.
      </div>
    </div>
  )
}
