import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import './Auth.css'
const Dashboard = lazy(() => import('./Dashboard.jsx'))
const FeedPage = lazy(() => import('./FeedPage.jsx'))
const InboxPage = lazy(() => import('./InboxPage.jsx'))
const MembersDirectory = lazy(() => import('./MembersDirectory.jsx'))
const GroupsPage = lazy(() => import('./GroupsPage.jsx'))
const ContactPage = lazy(() => import('./ContactPage.jsx'))
import NotificationPopup from './NotificationPopup.jsx'
const SportEducationPage = lazy(() => import('./SportEducationPage.jsx'))
const PaymentPage = lazy(() => import('./PaymentPage.jsx'))
const PlayerProfile = lazy(() => import('./PlayerProfile.jsx'))
const PlayerSearch = lazy(() => import('./PlayerSearch.jsx'))
const JobsPage = lazy(() => import('./JobsPage.jsx'))
const TryoutsPage = lazy(() => import('./TryoutsPage.jsx'))
const RegisterForm = lazy(() => import('./RegisterForm.jsx'))
const PlayersInfoPage = lazy(() => import('./PlayersInfoPage.jsx'))
const ScoutsAgentsPage = lazy(() => import('./ScoutsAgentsPage.jsx'))
const AcademiesPage = lazy(() => import('./AcademiesPage.jsx'))
const SafetyPage = lazy(() => import('./SafetyPage.jsx'))
const PrivacyPolicyPage = lazy(() => import('./PrivacyPolicyPage.jsx'))
const TermsOfServicePage = lazy(() => import('./TermsOfServicePage.jsx'))
const ChildSafetyPage = lazy(() => import('./ChildSafetyPage.jsx'))
import logoMark from '../../public/img/logo-mark.svg'
import worldCupBallImage from '../../public/img/world-cup-ball.avif'
import { supabase, getStorageUrl } from './lib/supabase'
import { BASKETBALL_ENABLED } from './lib/features'
import { getPreferredLanguage, observeLocalization, SUPPORTED_LANGUAGES } from './lib/i18n.js'

const _ROLES = [
  { value: 'player',  label: 'Player',          icon: 'bi-person-arms-up'   },
  { value: 'academy', label: 'Academy / Club',   icon: 'bi-building'         },
  { value: 'agent',   label: 'Agent / Scout',    icon: 'bi-binoculars'       },
  { value: 'coach',   label: 'Coach / Manager',  icon: 'bi-clipboard2-pulse' },
  { value: 'sports_analyst', label: 'Sports Analyst', icon: 'bi-graph-up-arrow' },
]

const _SPORTS = BASKETBALL_ENABLED
  ? [
      { value: 'football',   label: 'Football',   icon: 'bi-dribbble' },
      { value: 'basketball', label: 'Basketball', icon: 'bi-circle'   },
    ]
  : [
      { value: 'football', label: 'Football', icon: 'bi-dribbble' },
    ]

const VIEW_PATHS = {
  home: '/',
  'info-players': '/players',
  'info-scouts': '/scouts-and-agents',
  'info-academies': '/academies',
  'info-safety': '/safety',
  jobs: '/jobs',
  tryouts: '/tryouts',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  'child-safety': '/child-safety',
}
const PATH_VIEWS = Object.fromEntries(Object.entries(VIEW_PATHS).map(([view, path]) => [path, view]))
const getViewFromPath = (pathname) => PATH_VIEWS[pathname.replace(/\/+$/, '') || '/'] ?? 'home'

const roleCards = [
  {
    accountRole: 'player',
    cardIcon: 'bi-person-arms-up',
    heroIcon: 'bi-person-arms-up',
    title: 'For Players',
    heroTitle: 'Players',
    heroCopy: 'Free profile. Get discovered.',
    copy: 'Create a free profile with photos, full-match videos and your CV. Go public and get discovered by verified clubs, academies and agents — no middleman required.',
    action: 'Create your player profile',
  },
  {
    accountRole: 'academy',
    cardIcon: 'bi-person-badge',
    heroIcon: 'bi-building',
    title: 'For Clubs & Academies',
    heroTitle: 'Clubs ✓ Verified',
    heroCopy: 'Showcase your squad to the world.',
    copy: 'Create players, build your squad roster, post Player Needed & Staff Needed jobs, and showcase your verified club to scouts and agents worldwide.',
    action: 'Register your club / academy',
  },
  {
    accountRole: 'agent',
    cardIcon: 'bi-search',
    heroIcon: 'bi-binoculars',
    title: 'For Agents & Scouts',
    heroTitle: 'Agents',
    heroCopy: 'Scout the next generation.',
    copy: 'Search verified players by position, age and region. Build a watchlist, post Player Positions Needed on behalf of clubs, and run verified tryout opportunities.',
    action: 'Register as an agent / scout',
  },
  {
    accountRole: 'coach',
    cardIcon: 'bi-briefcase',
    heroIcon: 'bi-clipboard2-pulse',
    title: 'For Coaches & Sporting Directors',
    heroTitle: 'Coaches',
    heroCopy: 'Land your next role.',
    copy: 'Browse coaching and management roles, apply with your verified profile, and recommend talented players directly to agents and clubs from your dashboard.',
    action: 'Register as a coach / manager',
  },
  {
    accountRole: 'sports_analyst',
    cardIcon: 'bi-graph-up-arrow',
    heroIcon: 'bi-graph-up-arrow',
    title: 'For Sports Analysts',
    heroTitle: 'Sports Analysts',
    heroCopy: 'Share your expertise.',
    copy: 'Build a professional profile, add courses and achievements, recommend players, and share analysis with the SportBridge community.',
    action: 'Register as a sports analyst',
  },
  {
    accountRole: 'player',
    cardIcon: 'bi-award-fill',
    heroIcon: 'bi-award-fill',
    title: 'Free FIFA Guidance',
    heroTitle: 'FIFA Guidance',
    heroCopy: 'Free FIFA TMS & Agent Exam help.',
    copy: 'Get free consultation on FIFA TMS, FIFA Connect and the FIFA Football Agent Exam. Our team will guide you through the requirements and next steps — at no cost.',
    action: 'Contact Admin for free help',
    isFifa: true,
  },
]

const worldClocks = [
  ['London',   'Europe/London'   ],
  ['New York', 'America/New_York'],
  ['Tokyo',    'Asia/Tokyo'      ],
  ['Lagos',    'Africa/Lagos'    ],
  ['Qatar',    'Asia/Qatar'      ],
]

// ─── Storage URL helper (delegates to supabase.js getStorageUrl) ─────────────
function storageUrl(_supabaseClient, path, bucket = 'public-media') {
  return getStorageUrl(path, bucket)
}

// ─── CommunityProfilesSection — visible to ALL users (including guests) ───────
// Replaces the old "Scout the next generation / Player Directory" section.
// Shows profiles from ALL roles pulled from Supabase, with role tabs.
// Players tab also shows the full PlayerSearch component below the cards.

const PROFILE_ROLE_META = {
  player:         { icon: 'bi-person-arms-up',  label: 'Player',         colour: '#2F7DF0' },
  coach:          { icon: 'bi-clipboard2-pulse', label: 'Coach',          colour: '#F5B301' },
  agent:          { icon: 'bi-binoculars',       label: 'Agent / Scout',  colour: '#198754' },
  academy:        { icon: 'bi-building',         label: 'Club / Academy', colour: '#6f42c1' },
  sports_analyst: { icon: 'bi-graph-up-arrow',   label: 'Sports Analyst', colour: '#fd7e14' },
}

function CommunityProfilesSection({ supabase, user, viewerVerified, onSignup, onPlayerClick, onMemberClick }) {
  const [profiles,   setProfiles]   = useState([])
  const [players,    setPlayers]    = useState([])
  const [coaches,    setCoaches]    = useState([])
  const [agents,     setAgents]     = useState([])
  const [academies,  setAcademies]  = useState([])
  const [analysts,   setAnalysts]   = useState([])
  const [activeRole, setActiveRole] = useState('all')
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }

    Promise.all([
      // All active profiles (for the "All" tab cards + photo lookup)
      supabase.from('profiles')
        .select('id, full_name, role, verification_status, created_at, sport, avatar_path')
        .neq('role', 'super_admin')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(48),

      // Public players with position/country + photo
      supabase.from('players')
        .select('id, display_name, position, country, nationality, is_public, views_count, profile_id, current_club, primary_photo_path')
        .eq('is_public', true)
        .order('views_count', { ascending: false })
        .limit(48),

      // Public coaches + photo
      supabase.from('coach_profiles')
        .select('id, full_name, preferred_role, nationality, current_club, is_public, user_id, photo_path')
        .eq('is_public', true)
        .limit(24),

      // Public agents + photo
      supabase.from('agent_profiles')
        .select('id, agency_name, nationality, experience_years, is_public, user_id, photo_path')
        .eq('is_public', true)
        .limit(24),

      // Public academies via clubs
      supabase.from('clubs')
        .select('id, name, country, verified_badge, owner_id, logo_path, cover_image_path')
        .eq('status', 'active')
        .limit(24),
    ]).then(([
      { data: prof },
      { data: play },
      { data: coa },
      { data: ag },
      { data: acad },
    ]) => {
      setProfiles(prof ?? [])
      setPlayers(play ?? [])
      setCoaches(coa ?? [])
      setAgents(ag ?? [])
      setAcademies(acad ?? [])

      // Extract analysts from profiles (role = sports_analyst)
      setAnalysts((prof ?? []).filter((p) => p.role === 'sports_analyst'))
      setLoading(false)
    }).catch(() => {
      // If any table doesn't exist yet, fail gracefully
      setLoading(false)
    })
  }, [supabase])

  const roleTabs = [
    { key: 'all',            label: 'All members',  count: profiles.length },
    { key: 'player',         label: 'Players',      count: players.length },
    { key: 'coach',          label: 'Coaches',      count: coaches.length },
    { key: 'agent',          label: 'Agents',       count: agents.length },
    { key: 'academy',        label: 'Clubs',        count: academies.length },
    { key: 'sports_analyst', label: 'Analysts',     count: analysts.length },
  ]

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]))
  const playerMap  = Object.fromEntries((players  ?? []).map((p) => [p.profile_id, p]))

  const meta = (role) => PROFILE_ROLE_META[role] ?? { icon: 'bi-person', label: role ?? 'Member', colour: '#6c757d' }

  // Build cards for each tab
  const getCards = () => {
    switch (activeRole) {
      case 'player':
        return players.slice(0, 12).map((p) => ({
          id:       p.id,
          name:     p.display_name,
          sub1:     p.position,
          sub2:     p.country || p.nationality,
          sub3:     p.current_club || null,
          role:     'player',
          verified: profileMap[p.profile_id]?.verification_status === 'verified',
          photoUrl: storageUrl(supabase, p.primary_photo_path) || storageUrl(supabase, profileMap[p.profile_id]?.avatar_path) || null,
          onClick:  onPlayerClick ? () => onPlayerClick(p.profile_id) : null,
          cta:      'View profile →',
        }))

      case 'coach':
        return coaches.slice(0, 12).map((c) => ({
          id:       c.id,
          name:     c.full_name,
          sub1:     c.preferred_role || 'Coach / Manager',
          sub2:     c.nationality,
          sub3:     c.current_club || null,
          role:     'coach',
          verified: profileMap[c.user_id]?.verification_status === 'verified',
          photoUrl: storageUrl(supabase, c.photo_path) || storageUrl(supabase, profileMap[c.user_id]?.avatar_path) || null,
          onClick:  onMemberClick ? () => onMemberClick('coach', c) : null,
          cta:      'View profile →',
        }))

      case 'agent':
        return agents.slice(0, 12).map((a) => ({
          id:       a.id,
          name:     a.agency_name || 'Agent',
          sub1:     `${a.experience_years ?? '?'} yrs experience`,
          sub2:     a.nationality,
          sub3:     null,
          role:     'agent',
          verified: profileMap[a.user_id]?.verification_status === 'verified',
          photoUrl: storageUrl(supabase, a.photo_path) || storageUrl(supabase, profileMap[a.user_id]?.avatar_path) || null,
          onClick:  onMemberClick ? () => onMemberClick('agent', a) : null,
          cta:      'View profile →',
        }))

      case 'academy':
        return academies.slice(0, 12).map((ac) => ({
          id:       ac.id,
          name:     ac.name,
          sub1:     ac.country,
          sub2:     null,
          sub3:     null,
          role:     'academy',
          verified: ac.verified_badge,
          photoUrl: storageUrl(supabase, ac.logo_path) || null,
          onClick:  onMemberClick ? () => onMemberClick('academy', ac) : null,
          cta:      'View profile →',
        }))

      case 'sports_analyst':
        return analysts.slice(0, 12).map((a) => ({
          id:       a.id,
          name:     a.full_name || 'Analyst',
          sub1:     'Sports Analyst',
          sub2:     null,
          sub3:     null,
          role:     'sports_analyst',
          verified: a.verification_status === 'verified',
          photoUrl: storageUrl(supabase, profileMap[a.id]?.avatar_path) || null,
          onClick:  onMemberClick ? () => onMemberClick('sports_analyst', a) : null,
          cta:      'View profile →',
        }))

      default: // 'all'
        return profiles.slice(0, 12).map((p) => {
          const pl = playerMap[p.id]
          const isPlayer = p.role === 'player'
          // For non-player roles, find the matching role-specific item so we can deep-link
          const roleItem = !isPlayer && coaches.find(c => c.user_id === p.id)
                        || !isPlayer && agents.find(a => a.user_id === p.id)
                        || !isPlayer && academies.find(a => a.owner_id === p.id)
                        || null
          const roleType = p.role === 'coach' || p.role === 'sports_analyst' ? p.role
                         : p.role === 'agent' ? 'agent'
                         : p.role === 'academy' ? 'academy'
                         : null
          return {
            id:       p.id,
            name:     p.full_name || 'Member',
            sub1:     pl?.position ?? (p.role === 'coach' ? 'Coach / Manager' : null),
            sub2:     pl?.country  ?? null,
            sub3:     pl?.current_club ?? null,
            role:     p.role,
            verified: p.verification_status === 'verified',
            photoUrl: storageUrl(supabase, pl?.primary_photo_path) || storageUrl(supabase, p.avatar_path) || null,
            onClick:  isPlayer && onPlayerClick
                        ? () => onPlayerClick(p.id)
                        : (onMemberClick && roleType && roleItem
                            ? () => onMemberClick(roleType, roleItem)
                            : (onMemberClick ? () => onMemberClick(null, null) : null)),
            cta:      isPlayer ? 'View profile →' : 'View in directory →',
          }
        })
    }
  }

  const cards = getCards()

  if (!supabase) return null

  return (
    <>
      {/* ── Section header ── */}
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <span className="text-uppercase small fw-semibold text-muted">Who's on SportBridge</span>
          <h2 id="directory-heading" className="h3 fw-bold mb-0" style={{ color: 'var(--fc-blue-700)' }}>
            Meet the community
          </h2>
          <p className="text-muted mb-0">
            Verified players, coaches, agents, clubs and analysts from around the world.
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => onMemberClick(null, null)}>
            <i className="bi bi-people me-1" />Browse directory
          </button>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => onSignup('player')}>
            <i className="bi bi-person-plus me-1" />Join free
          </button>
        </div>
      </div>

      {/* ── Role filter tabs ── */}
      <ul className="nav nav-pills mb-4 flex-wrap gap-1" role="tablist" aria-label="Filter community by role">
        {roleTabs.map(({ key, label, count }) => (
          <li className="nav-item" key={key}>
            <button
              className={`nav-link py-1 px-3 d-flex align-items-center gap-1${activeRole === key ? ' active' : ''}`}
              type="button" role="tab"
              aria-selected={activeRole === key}
              onClick={() => setActiveRole(key)}
              style={{ fontSize: 13 }}
            >
              {label}
              {count > 0 && (
                <span className={`badge rounded-pill ms-1 ${activeRole === key ? 'bg-white text-primary' : 'text-bg-secondary'}`}
                  style={{ fontSize: 10 }}>
                  {count}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {/* ── Profile cards ── */}
      {/* Gate: non-player tabs require verified membership */}
      {!viewerVerified && activeRole !== 'player' && activeRole !== 'all' && (
        <div className="card p-5 text-center mb-4"
          style={{ background: 'rgba(47,125,240,.05)', border: '1.5px solid rgba(47,125,240,.2)', borderRadius: 12 }}>
          <i className="bi bi-patch-check-fill fs-2 mb-3 d-block" style={{ color: 'var(--fc-blue-500)' }} />
          <h3 className="h5 fw-bold mb-2">Verified members only</h3>
          <p className="text-muted small mb-4" style={{ maxWidth: 360, margin: '0 auto 16px' }}>
            Full profiles of coaches, agents, clubs and analysts are visible to verified SportBridge members only.
            Create a free account and complete identity verification to unlock the full directory.
          </p>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            {!user ? (
              <>
                <button className="btn btn-primary btn-sm" type="button" onClick={() => onSignup('player')}>
                  <i className="bi bi-person-plus me-1" />Create free account
                </button>
                <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => onSignup('signin')}>
                  <i className="bi bi-box-arrow-in-right me-1" />Sign in
                </button>
              </>
            ) : (
              <div className="alert alert-warning py-2 small mb-0" style={{ maxWidth: 360 }}>
                <i className="bi bi-hourglass-split me-1" />
                Complete identity verification in your dashboard to unlock all community profiles.
              </div>
            )}
          </div>
        </div>
      )}

      {(viewerVerified || activeRole === 'player' || activeRole === 'all') && (
      <>
      {loading ? (
        <div className="py-5 text-center text-muted">
          <span className="spinner-border spinner-border-sm me-2" />Loading community profiles…
        </div>
      ) : cards.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-people fs-1 d-block mb-3" style={{ opacity: 0.25 }} />
          <p className="fw-semibold mb-1">No {activeRole === 'all' ? '' : activeRole} profiles yet</p>
          <p className="small mb-3">Be the first to join SportBridge!</p>
          <button className="btn btn-primary btn-sm" type="button"
            onClick={() => onSignup(activeRole === 'all' ? 'player' : activeRole)}>
            <i className="bi bi-person-plus me-2" />Join free
          </button>
        </div>
      ) : (
        <>
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3 mb-4">
            {cards.map((card) => {
              const m = meta(card.role)
              return (
                <div className="col" key={card.id}>
                  <div
                    className={`card h-100 text-center p-3${card.onClick ? ' fc-profile-card-hover' : ''}`}
                    style={{
                      border: 'none',
                      boxShadow: '0 1px 6px rgba(0,0,0,.08)',
                      cursor: card.onClick ? 'pointer' : 'default',
                      transition: 'transform .15s, box-shadow .15s',
                    }}
                    onClick={card.onClick || undefined}
                    role={card.onClick ? 'button' : undefined}
                    tabIndex={card.onClick ? 0 : undefined}
                    onKeyDown={card.onClick ? (e) => e.key === 'Enter' && card.onClick() : undefined}
                  >
                    {/* Role avatar — real photo if available, role-colour circle as fallback */}
                    {card.photoUrl ? (
                      <img
                        src={card.photoUrl}
                        alt={card.name}
                        className="rounded-circle mx-auto mb-2 d-block"
                        style={{ width: 52, height: 52, objectFit: 'cover', flexShrink: 0, border: `2px solid ${m.colour}` }}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div className="align-items-center justify-content-center rounded-circle mx-auto mb-2"
                      style={{
                        width: 52, height: 52,
                        background: m.colour,
                        color: '#fff',
                        fontSize: '1.25rem',
                        flexShrink: 0,
                        display: card.photoUrl ? 'none' : 'flex',
                      }}>
                      <i className={`bi ${m.icon}`} aria-hidden="true" />
                    </div>

                    {/* Name + verified badge */}
                    <div className="fw-semibold lh-sm text-truncate" style={{ fontSize: 13, color: 'var(--fc-blue-700)' }}>
                      {card.name}
                      {card.verified && (
                        <i className="bi bi-patch-check-fill text-primary ms-1" style={{ fontSize: 11 }} aria-label="Verified" />
                      )}
                    </div>

                    {/* Sub info */}
                    {card.sub1 && <div className="small text-muted text-truncate mt-1">{card.sub1}</div>}
                    {card.sub2 && <div className="small text-muted text-truncate">{card.sub2}</div>}
                    {card.sub3 && <div className="small text-muted text-truncate fst-italic">{card.sub3}</div>}

                    {/* Role badge */}
                    <span className="badge mt-2" style={{ background: m.colour, color: '#fff', fontSize: 10 }}>
                      {m.label}
                    </span>

                    {/* Action hint */}
                    {card.onClick && (
                      <div className="small text-primary mt-1" style={{ fontSize: 11 }}>
                        {card.cta || 'View profile →'}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* View all in Members Directory */}
          <div className="text-center mt-2 mb-4">
            <button
              className="btn btn-outline-primary btn-sm"
              type="button"
              onClick={onMemberClick}
            >
              <i className="bi bi-people me-2" />View all members in directory
            </button>
          </div>
        </>
      )}
      </> /* end viewerVerified gate */
      )}

      {/* ── Full player search — visible to ALL users (guests + unverified + verified) ── */}
      <div className="border-top pt-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <span className="text-uppercase small fw-semibold text-muted">Advanced search</span>
            <h3 className="h5 fw-bold mb-0" style={{ color: 'var(--fc-blue-700)' }}>Search all players</h3>
            <p className="text-muted small mb-0">Filter by position, age group, region and foot.</p>
          </div>
        </div>
        <Suspense fallback={<div className="text-center text-muted py-3" role="status">Loading player search…</div>}>
          <PlayerSearch
            supabase={supabase}
            onPlayerClick={(id) => { if (onPlayerClick) { onPlayerClick(id); window.scrollTo(0, 0) } }}
          />
        </Suspense>
      </div>
    </>
  )
}

// ─── AuthModal ───────────────────────────────────────────────────———————————————————————————————————————————————————————————————

function AuthModal({ onClose, initialMode, initialRole }) {
  const [mode, setMode]               = useState(initialMode)   // 'signin' | 'signup' | 'forgot' | 'confirmed' | 'reset-sent'
  const [_role, _setRole]            = useState(initialRole)
  const [_sport, _setSport]           = useState('football')
  const [message, setMessage]         = useState('')
  const [msgType, setMsgType]         = useState('error')       // 'error' | 'info'
  const [busy, setBusy]               = useState(false)
  const [showPw, setShowPw]           = useState(false)
  const backdropRef                   = useRef(null)
  const firstInputRef                 = useRef(null)
  useEffect(() => {
    firstInputRef.current?.focus()
  }, [mode])

  // close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const showMsg = (text, type = 'error') => {
    setMessage(text)
    setMsgType(type)
  }

  const clearMsg = () => setMessage('')

  const switchMode = (next) => {
    clearMsg()
    setShowPw(false)
    setMode(next)
  }

  // —— sign in ——————————————————————————————————————————————————————————————————
  const handleSignIn = async (e) => {
    e.preventDefault()
    if (!supabase) {
      showMsg('Connection error. Please try refreshing the page.', 'info')
      return
    }
    setBusy(true)
    clearMsg()
    const fd    = new FormData(e.currentTarget)
    const email = String(fd.get('email') ?? '').trim()
    const pw    = String(fd.get('password') ?? '')

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
      if (error) {
        showMsg(error.message || 'Unable to sign in. Check your email and password and try again.')
      }
    } catch {
      showMsg('Unable to sign in. Check your connection and try again.')
    } finally {
      setBusy(false)
    }

    // Success — onAuthStateChange fires SIGNED_IN and closes modal automatically
    // The parent App's onAuthStateChange handler calls setAuthOpen(false)
  }

  // —— sign up is now handled by the RegisterForm component ─────────────────

  // —— forgot password ———————————————————————————————————————————————————————————
  const handleForgot = async (e) => {
    e.preventDefault()
    if (!supabase) {
      showMsg('Connection error. Please try refreshing the page.', 'info')
      return
    }
    setBusy(true)
    clearMsg()
    const fd    = new FormData(e.currentTarget)
    const email = String(fd.get('email') ?? '').trim()

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/?reset=1`,
      })
      if (error) {
        showMsg('If an account matches that email, password reset instructions will be sent. Please try again later if the request does not arrive.')
      } else {
        setMode('reset-sent')
      }
    } catch {
      showMsg('Could not request a password reset. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  // ───  ────────────────────────────────────────────────────────────—————————————————————————————————————————————————————————————————————————

  const panelContent = () => {

    // —— email confirmed screen ———————————————————————————————————————————————
    if (mode === 'confirmed') {
      return (
        <div className="auth-confirm">
          <div className="auth-confirm-icon">
            <i className="bi bi-envelope-check" aria-hidden="true" />
          </div>
          <h3>Check your inbox</h3>
          <p>
            We sent a confirmation link to <strong>{confirmedEmail}</strong>.
            Click the link in that email to activate your account, then come back here to sign in.
          </p>
          <p style={{ fontSize: 12, color: 'var(--fc-muted)' }}>
            Can&apos;t find it? Check your spam / junk folder.
          </p>
          <button
            className="auth-submit mt-2"
            type="button"
            disabled={busy}
            onClick={async () => {
              if (!supabase) {
                showMsg('Connection error. Please try refreshing the page.', 'info')
                return
              }
              setBusy(true)
              try {
                const { error } = await supabase.auth.resend({ type: 'signup', email: confirmedEmail })
                showMsg(error
                  ? 'Could not resend the confirmation email. Please try again later.'
                  : 'If the address can receive a confirmation email, it will arrive shortly. Check your inbox and spam folder.',
                'info')
              } catch {
                showMsg('Could not resend the confirmation email. Check your connection and try again.')
              } finally {
                setBusy(false)
              }
            }}
            style={{ background: 'var(--fc-gradient-gold)', color: 'var(--fc-navy-900)' }}
          >
            {busy ? <><span className="spinner-border spinner-border-sm me-2" />Sending…</> : 'Resend confirmation email'}
          </button>
          <button
            className="auth-submit mt-2"
            type="button"
            onClick={() => switchMode('signin')}
            style={{ background: 'transparent', border: '1.5px solid var(--bs-border-color)', color: 'var(--bs-body-color)' }}
          >
            Back to sign in
          </button>
          {message && (
            <p className={`auth-message mt-2 ${msgType === 'error' ? 'is-error' : 'is-info'}`} role="status">
              {message}
            </p>
          )}
        </div>
      )
    }

    // —— password reset sent ——————————————————————————————————————————————————
    if (mode === 'reset-sent') {
      return (
        <div className="auth-confirm">
          <div className="auth-confirm-icon">
            <i className="bi bi-lock" aria-hidden="true" />
          </div>
          <h3>Reset link sent</h3>
          <p>
            Check your inbox for a password reset link. It expires in 1 hour.
          </p>
          <button
            className="auth-submit mt-3"
            type="button"
            onClick={() => switchMode('signin')}
          >
            Back to sign in
          </button>
        </div>
      )
    }

    // —— forgot password form —————————————————————————————————————————————————
    if (mode === 'forgot') {
      return (
        <>
          <p className="eyebrow">Account recovery</p>
          <h2 id="auth-heading">Reset your password</h2>
          <form className="auth-form" onSubmit={handleForgot} noValidate>
            <label className="auth-label">
              <span>Email address</span>
              <input
                ref={firstInputRef}
                className="auth-input"
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </label>
            {message && (
              <p className={`auth-message ${msgType === 'error' ? 'is-error' : 'is-info'}`} role="status">
                {message}
              </p>
            )}
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? <><span className="spinner-border spinner-border-sm me-2" />Sending…</> : 'Send reset link'}
            </button>
          </form>
          <p className="auth-switch">
            Remembered it?{' '}
            <button type="button" onClick={() => switchMode('signin')}>Sign in</button>
          </p>
        </>
      )
    }

    // —— sign in form —————————————————————————————————————————————————————————
    if (mode === 'signin') {
      return (
        <>
          <p className="eyebrow">Welcome back</p>
          <h2 id="auth-heading">Sign in to SportBridge</h2>
          <form className="auth-form" onSubmit={handleSignIn} noValidate>
            <label className="auth-label">
              <span>Email address</span>
              <input
                ref={firstInputRef}
                className="auth-input"
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </label>

            <div>
              <label className="auth-label">
                <span>Password</span>
                <div className="auth-password-wrap">
                  <input
                    className="auth-input"
                    type={showPw ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    placeholder="Your password"
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPw(!showPw)}
                  >
                    <i className={`bi ${showPw ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                  </button>
                </div>
              </label>
              <div className="auth-forgot">
                <button type="button" onClick={() => switchMode('forgot')}>
                  Forgot password?
                </button>
              </div>
            </div>

            {message && (
              <p className={`auth-message ${msgType === 'error' ? 'is-error' : 'is-info'}`} role="status">
                {message}
              </p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? <><span className="spinner-border spinner-border-sm me-2" />Signing in…</>
                : <><i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />Sign in</>}
            </button>
          </form>

          <p className="auth-switch">
            New to SportBridge?{' '}
            <button type="button" onClick={() => switchMode('signup')}>Create an account</button>
          </p>
        </>
      )
    }

    // —— sign up form — uses RegisterForm component ────────────────────────────
    return (
      <RegisterForm
        initialRole={_role}
        onSuccess={() => {
          // session present: onAuthStateChange fires SIGNED_IN → modal closes
        }}
        onSwitchToSignIn={() => switchMode('signin')}
      />
    )
  }

  return (
    <div
      className="sb-auth-backdrop"
      ref={backdropRef}
      onMouseDown={(e) => { if (e.target === backdropRef.current) onClose() }}
      role="presentation"
    >
      <section
        aria-labelledby="auth-heading"
        aria-modal="true"
        className="auth-panel"
        role="dialog"
      >
        {mode !== 'confirmed' && mode !== 'reset-sent' && (
          <button
            aria-label="Close sign in panel"
            className="modal-close"
            onClick={onClose}
            type="button"
          >
            <i className="bi bi-x" aria-hidden="true" />
          </button>
        )}
        {panelContent()}
      </section>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────—————————————————————————————————————————————————————————————————————

// Send welcome inbox message to new users (only once — checks if already sent)
async function sendWelcomeMessageIfNew(user, supabase) {
  if (!user?.id || !supabase) return
  try {    // Check if user was created in last 5 minutes (new signup)
    const createdAt = new Date(user.created_at || user.email_confirmed_at || 0)
    const isNew = (Date.now() - createdAt.getTime()) < 5 * 60 * 1000
    if (!isNew) return

    // Find admin user
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('id')
      .in('role', ['super_admin', 'admin'])
      .limit(1)
      .maybeSingle()

    if (!adminProfile?.id) return
    if (adminProfile.id === user.id) return // admin is not new user

    const welcomeMsg = `Welcome to SportBridge! 🎉⚽

Your profile is your first impression. Complete profiles appear more often in searches and get noticed faster by clubs, academies, agents and scouts around the world.

Take five minutes today to update your information:

✅ Add a clear profile photo
✅ Complete your role, location and background
✅ Add your highlights, achievements and experience
✅ Submit your documents to receive your Verified badge

Verified members are trusted, and trusted members are noticed first.

Open your dashboard and update your profile now. We're glad to have you!

Warm regards,
The SportBridge Team`

    // Find or create conversation between admin and new user
    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .or(`and(initiator_id.eq.${adminProfile.id},recipient_id.eq.${user.id}),and(initiator_id.eq.${user.id},recipient_id.eq.${adminProfile.id})`)
      .limit(1)
      .maybeSingle()

    let convId = existing?.id
    if (!convId) {
      const { data: nc } = await supabase.from('conversations').insert({
        initiator_id: adminProfile.id,
        recipient_id: user.id,
        subject: 'Welcome to SportBridge! Complete your profile ⚽',
        last_message_at: new Date().toISOString(),
      }).select('id').single()
      convId = nc?.id
    }

    if (!convId) return

    // Insert welcome message
    await supabase.from('messages').insert({
      conversation_id: convId,
      sender_id: adminProfile.id,
      content: welcomeMsg,
    })

    // Update conversation timestamp
    await supabase.from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', convId)

    // Push notification
    await supabase.from('notifications').insert({
      user_id: user.id,
      notification_type: 'admin_message',
      data: { message: 'Welcome to SportBridge! Check your inbox to get started.' },
    })
  } catch (err) {
    console.warn('Welcome message (non-critical):', err?.message)
  }
}

function App() {
  const [view,            setViewState]       = useState(() => getViewFromPath(window.location.pathname))
  const [selectedPlayerId,setSelectedPlayerId]= useState(null)
  const [selectedMember,  setSelectedMember]  = useState(null) // { type, item } for Members Directory
  const [inboxRecipient,  setInboxRecipient]  = useState(null)
  const [user,            setUser]            = useState(null)
  const [profileName,     setProfileName]     = useState('')  // full_name for navbar display
  const [profileRole,     setProfileRole]     = useState('')  // role for navbar display
  const [accountStatus,   setAccountStatus]   = useState(null)
  const [viewerVerified,  setViewerVerified]  = useState(false)
  const [statusCheckKey,  setStatusCheckKey]  = useState(0)
  const [authOpen,        setAuthOpen]        = useState(false)
  const [authInitMode,    setAuthInitMode]    = useState('signin')
  const [authInitRole,    setAuthInitRole]    = useState('player')
  const [menuOpen,        setMenuOpen]        = useState(false)
  const [darkTheme,       setDarkTheme]       = useState(false)
  const [sport,           setSport]           = useState('football')
  const [sportMenuOpen,   setSportMenuOpen]   = useState(false)
  const [exploreOpen,     setExploreOpen]     = useState(false)
  const [language,        setLanguage]        = useState(getPreferredLanguage)
  const [languageMenuOpen,setLanguageMenuOpen]= useState(false)
  const [clockNow,        setClockNow]        = useState(() => new Date())
  const appRootRef = useRef(null)
  const setView = useCallback((nextView) => {
    setViewState(nextView)
    const path = VIEW_PATHS[nextView] ?? '/'
    if (window.location.pathname !== path) window.history.pushState({ view: nextView }, '', path)
  }, [])

  const openSignup = (role = 'player') => {
    setAuthInitRole(role)
    setAuthInitMode('signup')
    setAuthOpen(true)
  }

  const openSignin = () => {
    setAuthInitMode('signin')
    setAuthOpen(false)
    requestAnimationFrame(() => setAuthOpen(true))
  }

  // Listen for SafetyPage internal navigation events
  useEffect(() => {
    const handler = (e) => { setView(e.detail); window.scrollTo(0, 0) }
    window.addEventListener('sb-nav', handler)
    return () => window.removeEventListener('sb-nav', handler)
  }, [setView])

  useEffect(() => {
    const handlePopState = () => setViewState(getViewFromPath(window.location.pathname))
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Dynamic document title + meta description per view
  useEffect(() => {
    const META = {
      'home':          { title: 'SportBridge — Stop Chasing Fake Agents. Get Verified.', desc: 'The verified football network connecting players, clubs, academies, agents, scouts and coaches worldwide. Free for players.' },
      'info-players':  { title: 'For Players — SportBridge', desc: 'Create a free verified football profile. Upload full-match video, get discovered by real clubs and agents. Always free for players.', noindex: false },
      'info-scouts':   { title: 'For Scouts & Agents — SportBridge', desc: 'Find verified players by position, age and region. Full-match video access, watchlist, and secure contact unlock.', noindex: false },
      'info-academies':{ title: 'For Clubs & Academies — SportBridge', desc: 'Get your club verified. Post Player Needed jobs, build your squad roster and showcase your academy worldwide.', noindex: false },
      'info-safety':   { title: 'How to Spot a Fake Agent — SportBridge Safety Guide', desc: 'Learn the warning signs of football scams. How SportBridge protects players and what to do if you suspect fraud.', noindex: false },
      'jobs':          { title: 'Football Jobs — SportBridge', desc: 'Browse Player Needed and Staff Needed football jobs by position, region and age group.', noindex: false },
      'tryouts':       { title: 'Football Tryouts — SportBridge', desc: 'Find verified football tryouts near you. All fee-based tryouts reviewed before going live.', noindex: false },
      'feed':          { title: 'Community Feed — SportBridge', desc: 'Updates, highlights and opportunities from the SportBridge football community.', noindex: false },
      'dashboard':     { title: 'Dashboard — SportBridge', noindex: true },
      'inbox':         { title: 'Inbox — SportBridge', noindex: true },
      'members':       { title: 'Members Directory — SportBridge', noindex: true },
      'player':        { title: 'Player Profile — SportBridge', noindex: true },
      'contact':       { title: 'Contact Us — SportBridge', desc: 'Get in touch with the SportBridge team. Free FIFA guidance and support.' },
      'pricing':       { title: 'Pricing — SportBridge', noindex: true },
      'privacy':       { title: 'Privacy Policy — SportBridge', desc: 'How SportBridge collects, stores and protects your personal data.' },
      'terms':         { title: 'Terms of Service — SportBridge', desc: 'SportBridge terms of service — acceptable use, verification and account rules.' },
      'child-safety':  { title: 'Child Safety Policy — SportBridge', desc: 'How SportBridge protects under-18 players on the platform.' },
    }
    const m = META[view] ?? META['home']
    document.title = m.title

    // description
    let descTag = document.querySelector('meta[name="description"]')
    if (descTag && m.desc) descTag.setAttribute('content', m.desc)

    // noindex for private views
    let robotsTag = document.querySelector('meta[name="robots"]')
    if (!robotsTag) {
      robotsTag = document.createElement('meta')
      robotsTag.setAttribute('name', 'robots')
      document.head.appendChild(robotsTag)
    }
    robotsTag.setAttribute('content', m.noindex ? 'noindex, nofollow' : 'index, follow')

    // og:title + og:description dynamic update
    const ogTitle = document.querySelector('meta[property="og:title"]')
    const ogDesc  = document.querySelector('meta[property="og:description"]')
    const ogUrl   = document.querySelector('meta[property="og:url"]')
    if (ogTitle) ogTitle.setAttribute('content', m.title)
    if (ogDesc && m.desc) ogDesc.setAttribute('content', m.desc)
    if (ogUrl) ogUrl.setAttribute('content', `https://www.sportbridge.online${VIEW_PATHS[view] ?? '/'}`)
  }, [view])

  // Dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', darkTheme ? 'dark' : 'light')
  }, [darkTheme])

  // Language — update HTML lang attribute and direction (Arabic is RTL)
  useEffect(() => {
    document.documentElement.setAttribute('lang', language)
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    try {
      window.localStorage.setItem('sportbridge-language', language)
    } catch (error) {
      console.warn('Could not save the language preference.', error)
    }

    const appRoot = appRootRef.current
    if (!appRoot) return
    return observeLocalization(appRoot, language)
  }, [language])

  useEffect(() => {
    const dismissMenus = (event) => {
      if (!(event.target instanceof Element)) return
      if (event.target.closest('.navbar .dropdown')) return
      setExploreOpen(false)
      setSportMenuOpen(false)
      setLanguageMenuOpen(false)
      if (!event.target.closest('.navbar')) setMenuOpen(false)
    }
    const dismissMenusOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setExploreOpen(false)
      setSportMenuOpen(false)
      setLanguageMenuOpen(false)
      setMenuOpen(false)
    }
    document.addEventListener('pointerdown', dismissMenus)
    document.addEventListener('keydown', dismissMenusOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissMenus)
      document.removeEventListener('keydown', dismissMenusOnEscape)
    }
  }, [])

  const closeDropdownMenus = () => {
    setExploreOpen(false)
    setSportMenuOpen(false)
    setLanguageMenuOpen(false)
  }

  // World clock tick
  useEffect(() => {
    const t = window.setInterval(() => setClockNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])

  // Auth state — restore session on mount and subscribe to future changes.
  // eslint-disable-next-line react/set-state-in-effect -- getSession is async external I/O; setState here is correct.
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null
      // Only restore to dashboard if the session is genuinely valid
      // (has an access token that hasn't expired). An expired session
      // will trigger SIGNED_OUT shortly after, which resets view to 'home'.
      const isValid = u && data.session?.expires_at
        ? data.session.expires_at * 1000 > Date.now()
        : !!u
      setUser(isValid ? u : null)
      setAccountStatus(isValid ? 'checking' : null)
      if (isValid) setView('dashboard')
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null
      setUser(u)
      setAccountStatus(u ? 'checking' : null)
      if (event === 'SIGNED_IN')  { setView('dashboard'); setAuthOpen(false) }
      if (event === 'SIGNED_OUT') { setView('home'); setViewerVerified(false); setProfileName(''); setProfileRole('') }
      // PASSWORD_RECOVERY: Only open the auth modal if the user intentionally
      // followed a password reset link (URL contains ?reset=1 or has a hash
      // token from Supabase). Otherwise ignore — prevents spurious modal on
      // direct auth.users SQL edits in Supabase dashboard.
      if (event === 'PASSWORD_RECOVERY') {
        const isIntentionalReset = window.location.search.includes('reset=1') ||
          window.location.hash.includes('type=recovery')
        if (isIntentionalReset) {
          setAuthInitMode('reset')
          setAuthOpen(true)
        }
        return
      }
      // Send welcome message to new users on first sign-up
      if (event === 'SIGNED_IN' && u) {
        sendWelcomeMessageIfNew(u, supabase)
      }
    })
    return () => subscription.unsubscribe()
  }, [setView])

  useEffect(() => {
    if (!supabase || !user?.id) {
      setAccountStatus(null)
      return
    }
    let alive = true
    const checkStatus = async () => {
      const { data, error } = await supabase.from('profiles')
        .select('status, verification_status, full_name, role').eq('id', user.id).single()
      if (alive) {
        if (error) {
          // Log the actual error for debugging — visible in browser console
          console.warn('[SportBridge] Profile load error:', error.code, error.message, error.hint)
          setAccountStatus('unavailable')
          setViewerVerified(false)
        } else {
          setAccountStatus(data?.status ?? 'active')
          setViewerVerified(data?.verification_status === 'verified')
          // Set display name for navbar — full_name, fallback to email prefix
          setProfileName(data?.full_name || user.email?.split('@')[0] || '')
          setProfileRole(data?.role || '')
        }
      }
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkStatus()
    }
    checkStatus()
    const interval = window.setInterval(checkStatus, 60_000)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      alive = false
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [user?.id, user?.email, statusCheckKey])

  return (
    <div ref={appRootRef} data-bs-theme={darkTheme ? 'dark' : 'light'}>
      {/* Skip link */}
      <a className="visually-hidden-focusable btn btn-primary position-absolute top-0 start-0 m-2" href="#main-content">
        Skip to main content
      </a>

      {/* —— Navbar ——————————————————————————————————————————————————————————— */}
      <nav className="navbar navbar-expand-lg sticky-top shadow-sm" data-bs-theme="dark" id="home">
        <div className="container">
          <a className="navbar-brand" href="#home" aria-label="SportBridge home">
            <span className="d-inline-flex align-items-center gap-2">
              <img src={logoMark} alt="" width="24" height="24" />
              <span className="fw-bold" style={{ fontFamily: 'var(--fc-font-heading)' }}>
                <span className="fc-gradient-text">SportBridge</span>
              </span>
            </span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNavbar"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`} id="mainNavbar">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link" href="#home" onClick={() => { setView('home'); setMenuOpen(false); closeDropdownMenus() }}>Home</a>
              </li>
              {user && (
                <li className="nav-item">
                  <button
                    className={`btn btn-link nav-link${view === 'dashboard' ? ' active' : ''}`}
                    type="button"
                    onClick={() => { setView('dashboard'); setMenuOpen(false); closeDropdownMenus() }}
                  >
                    Dashboard
                  </button>
                </li>
              )}
              <li className="nav-item">
                <a className="nav-link" href="#players" onClick={() => { setMenuOpen(false); closeDropdownMenus() }}>Players</a>
              </li>
              {/* Explore dropdown — React-state controlled (no Bootstrap JS dependency) */}
              <li className={`nav-item dropdown${exploreOpen ? ' show' : ''}`}>
                <button
                  className={`btn btn-link nav-link d-flex align-items-center gap-1${exploreOpen ? ' show' : ''}${['jobs','tryouts','feed'].includes(view) ? ' active' : ''}`}
                  type="button"
                  aria-haspopup="true"
                  aria-controls="explore-menu"
                  aria-expanded={exploreOpen}
                  onClick={() => { setExploreOpen((open) => !open); setSportMenuOpen(false); setLanguageMenuOpen(false) }}
                >
                  Explore <i className="bi bi-chevron-down" style={{ fontSize: 11 }} aria-hidden="true" />
                </button>
                <ul id="explore-menu" className={`dropdown-menu${exploreOpen ? ' show' : ''}`}>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('jobs'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-briefcase text-primary" />Jobs</button></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('tryouts'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-calendar-event text-primary" />Tryouts</button></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('feed'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-newspaper text-primary" />Community Feed</button></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('members'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-people text-primary" />Members Directory</button></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('education'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-mortarboard-fill text-primary" />Sport Education</button></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('info-scouts'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-binoculars text-success" />Scouts &amp; Agents</button></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('info-academies'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-building text-primary" style={{ color: '#6f42c1' }} />Academies</button></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('info-safety'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-shield-exclamation text-danger" />Safety Guide</button></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item d-flex align-items-center gap-2" type="button"
                    onClick={() => { setView('contact'); setMenuOpen(false); closeDropdownMenus(); window.scrollTo(0,0) }}>
                    <i className="bi bi-envelope text-primary" />Contact Us</button></li>
                </ul>
              </li>
            </ul>

            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              {/* Sport switcher / badge */}
              {BASKETBALL_ENABLED ? (
                <li className="nav-item dropdown">
                  <button
                    className="btn btn-sm btn-outline-light dropdown-toggle d-inline-flex align-items-center gap-1"
                    type="button"
                    aria-expanded={sportMenuOpen}
                    aria-label="Switch sport"
                    onClick={() => { setSportMenuOpen((open) => !open); setExploreOpen(false); setLanguageMenuOpen(false) }}
                  >
                    <i className={`bi ${sport === 'football' ? 'bi-dribbble' : 'bi-circle'}`} aria-hidden="true" />
                    <span>{sport === 'football' ? 'Football' : 'Basketball'}</span>
                  </button>
                  <ul className={`dropdown-menu dropdown-menu-end${sportMenuOpen ? ' show' : ''}`}>
                    {['football', 'basketball'].map((s) => (
                      <li key={s}>
                        <button
                          className={`dropdown-item d-flex align-items-center justify-content-between${sport === s ? ' active' : ''}`}
                          type="button"
                          onClick={() => { setSport(s); setSportMenuOpen(false) }}
                        >
                          {s === 'football' ? 'Football' : 'Basketball'}
                          {sport === s && <i className="bi bi-check-lg" aria-hidden="true" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li className="nav-item">
                  <span
                    className="badge d-inline-flex align-items-center gap-1 px-3 py-2"
                    style={{ background: 'var(--fc-gradient-gold)', color: 'var(--fc-navy-900)', fontSize: 11, fontWeight: 700, letterSpacing: '.04em', borderRadius: 'var(--fc-radius-pill)', cursor: 'default' }}
                    title="Basketball coming soon"
                  >
                    <i className="bi bi-dribbble" aria-hidden="true" />
                    FOOTBALL <span style={{ opacity: .65, fontWeight: 400 }}></span>
                  </span>
                </li>
              )}

              {/* Language switcher */}
              <li className="nav-item dropdown">
                <button
                  className="btn btn-sm btn-outline-light dropdown-toggle d-inline-flex align-items-center gap-1"
                  type="button"
                  aria-expanded={languageMenuOpen}
                  aria-controls="language-menu"
                  aria-label="Switch language"
                  onClick={() => { setLanguageMenuOpen((open) => !open); setExploreOpen(false); setSportMenuOpen(false) }}
                >
                  <i className="bi bi-globe2" aria-hidden="true" />
                  <span className="text-uppercase">{language}</span>
                </button>
                <ul id="language-menu" className={`dropdown-menu dropdown-menu-end${languageMenuOpen ? ' show' : ''}`}>
                  {SUPPORTED_LANGUAGES.map(({ code, label }) => (
                    <li key={code}>
                      <button
                        className={`dropdown-item d-flex align-items-center justify-content-between${language === code ? ' active' : ''}`}
                        type="button"
                        lang={code}
                        onClick={() => { setLanguage(code); setLanguageMenuOpen(false); setMenuOpen(false) }}
                      >
                        {label}
                        {language === code && <i className="bi bi-check-lg" aria-hidden="true" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>

              {/* Dark mode */}
              <li className="nav-item">
                <button
                  type="button"
                  className="btn btn-link nav-link"
                  aria-pressed={darkTheme}
                  aria-label="Toggle dark mode"
                  onClick={() => setDarkTheme(!darkTheme)}
                >
                  <i className={`bi ${darkTheme ? 'bi-sun' : 'bi-moon-stars'}`} aria-hidden="true" />
                </button>
              </li>

              {/* Auth */}
              {user ? (
                <>
                  <li className="nav-item">
                    <span className="nav-link d-none d-lg-inline" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {profileName || user.email?.split('@')[0] || user.email}
                    </span>
                  </li>
                  <li className="nav-item">
                    <button
                      className="btn btn-link nav-link"
                      type="button"
                      onClick={() => supabase?.auth.signOut()}
                    >
                      <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />Log out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <button className="btn btn-link nav-link" type="button" onClick={openSignin}>
                      Log in
                    </button>
                  </li>
                  {/* Desktop: Create Account Profile + Find Players */}
                  <li className="nav-item d-none d-lg-flex gap-2 align-items-center ms-lg-1">
                    <button
                      className="btn btn-secondary btn-sm"
                      type="button"
                      onClick={() => openSignup('player')}
                    >
                      <i className="bi bi-person-plus me-1" aria-hidden="true" />
                      Create Account
                    </button>
                    <button
                      className="btn btn-outline-light btn-sm"
                      type="button"
                      onClick={() => document.getElementById('players')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      <i className="bi bi-search me-1" aria-hidden="true" />
                      Find Players
                    </button>
                  </li>
                  {/* Mobile: single join button */}
                  <li className="nav-item d-lg-none">
                    <button className="btn btn-secondary btn-sm" type="button" onClick={() => openSignup()}>
                      Join SportBridge
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* —— Main content ————————————————————————————————————————————————————— */}
      <main id="main-content" className="flex-grow-1">
        <Suspense fallback={<div className="container py-5 text-center" role="status"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>}>
        {user && accountStatus !== 'active' ? (
          <div className="container py-5">
            {accountStatus === 'checking' ? (
              <div className="text-center text-muted" role="status"><span className="spinner-border spinner-border-sm me-2" />Checking account access…</div>
            ) : (
              <div className="alert alert-warning mx-auto" style={{ maxWidth: 640 }} role="alert">
                <h1 className="h5">Account access unavailable</h1>
                <p className="mb-3">{accountStatus === 'unavailable'
                  ? 'We could not confirm your account status. Please retry or sign out and contact support.'
                  : `This account is ${accountStatus}. Account access is currently disabled.`}</p>
                <div className="d-flex gap-2">
                  {accountStatus === 'unavailable' && <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => setStatusCheckKey((key) => key + 1)}>Retry</button>}
                  <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => supabase?.auth.signOut()}>Sign out</button>
                </div>
              </div>
            )}
          </div>
        ) : view === 'dashboard' && user ? (
          <Dashboard supabase={supabase} user={user} onBack={() => setView('home')} onCommunity={() => setView('feed')} onContactUs={() => { setView('contact'); window.scrollTo(0,0) }}
            onProfileSaved={(p) => { if (p?.full_name) setProfileName(p.full_name) }}
          />
        ) : view === 'player' && selectedPlayerId ? (
          <PlayerProfile
            playerId={selectedPlayerId}
            supabase={supabase}
            user={user}
            onBack={() => { setSelectedPlayerId(null); setView('home') }}
            onSignup={(role) => openSignup(role)}
          />
        ) : view === 'jobs' ? (
          <JobsPage supabase={supabase} user={user} onSignup={openSignup} />
        ) : view === 'tryouts' ? (
          <TryoutsPage supabase={supabase} user={user} onSignup={openSignup} />
        ) : view === 'feed' ? (
          <FeedPage supabase={supabase} user={user} onSignup={openSignup} />
        ) : view === 'inbox' ? (
          <InboxPage supabase={supabase} user={user} onSignup={openSignup}
            viewerVerified={viewerVerified}
            startConvWith={inboxRecipient}
            onConvStarted={() => setInboxRecipient(null)}
          />
        ) : view === 'members' ? (
          <MembersDirectory
            supabase={supabase}
            user={user}
            onSignup={openSignup}
            initialSelection={selectedMember}
            onBack={() => { setSelectedMember(null); setView('home'); window.scrollTo(0,0) }}
            onMessageUser={(recipientId, recipientName, recipientRole) => {
              setInboxRecipient({ id: recipientId, name: recipientName, role: recipientRole })
              setView('inbox')
              window.scrollTo(0, 0)
            }}
          />
        ) : view === 'groups' ? (
          <GroupsPage supabase={supabase} user={user} onSignup={openSignup} />
        ) : view === 'education' ? (
          <SportEducationPage
            supabase={supabase} user={user}
            userRole={profileRole || null}
            onSignup={openSignup}
            isAdmin={false}
          />
        ) : view === 'contact' ? (
          <ContactPage user={user} onSignup={openSignup} />
        ) : view === 'pricing' ? (
          <PaymentPage user={user} onSignup={openSignup} onBack={() => setView('home')} />
        ) : view === 'info-players' ? (
          <PlayersInfoPage onSignup={openSignup} onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'info-scouts' ? (
          <ScoutsAgentsPage onSignup={openSignup} onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'info-academies' ? (
          <AcademiesPage onSignup={openSignup} onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'info-safety' ? (
          <SafetyPage onSignup={openSignup} onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'privacy' ? (
          <PrivacyPolicyPage onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'terms' ? (
          <TermsOfServicePage onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : view === 'child-safety' ? (
          <ChildSafetyPage onBack={() => { setView('home'); window.scrollTo(0,0) }} />
        ) : (
          <>


            {/* —— Hero ———————————————————————————————————————————————————— */}
            <section className="fc-hero px-3 px-md-5 py-5 mb-0" aria-labelledby="home-heading">
              <img src={worldCupBallImage} alt="" className="fc-hero-ball d-none d-md-block" />
              <div className="container py-4">
                <div className="row align-items-center g-5">
                  <div className="col-12 col-lg-7">

                    {/* Badge */}
                    <span className="fc-hero-badge fc-animate-in">
                      <i className="bi bi-shield-check me-1" aria-hidden="true" />
                      The World&apos;s #1 Verified Football Network
                    </span>

                    {/* Headline */}
                    <h1 id="home-heading" className="display-4 fw-bold mt-3 mb-3 fc-animate-in fc-delay-1">
                      Stop Chasing Fake Agents.{' '}
                      <span className="fc-gradient-text">Get Verified.</span>
                    </h1>

                    {/* Sub-headline */}
                    <p className="lead fc-animate-in fc-delay-2" style={{ color: 'rgba(247,249,248,.84)', maxWidth: '56ch' }}>
                      SportBridge connects <strong style={{ color: '#fff' }}>Verified Players</strong> with{' '}
                      <strong style={{ color: '#fff' }}>Verified Clubs, Academies, Agents &amp; Managers</strong>{' '}
                      <span>across The World.</span>{' '}
                      <span>Full CV + Full-Match Video + Highlights + Stats + Secure Unlock —</span>{' '}
                      <em>not just highlights.</em>
                    </p>

                    {/* Comparison pills */}
                    <div className="d-flex flex-wrap gap-2 mt-4 fc-animate-in fc-delay-2" role="list" aria-label="SportBridge vs other platforms">
                      {[
                        { vs: 'Social Media', vsText: 'Edited highlights only',          sbText: 'Verified CV + Full Match Video + Availability', icon: 'bi-camera-video' },
                        { vs: 'Job sites',  vsText: 'Corporate jobs only',            sbText: 'Football jobs by position · age group · region',  icon: 'bi-briefcase' },
                        { vs: 'Groups',        vsText: 'Scams & phone number leaks',    sbText: 'NIN verified · video hash · no leaked contacts',   icon: 'bi-shield-lock' },
                      ].map(({ vs, vsText, sbText, icon }) => (
                        <div
                          key={vs}
                          role="listitem"
                          className="d-flex align-items-start gap-2 rounded-3 px-3 py-2"
                          style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.13)', maxWidth: 360, fontSize: 12 }}
                        >
                          <i className={`bi ${icon} mt-1 flex-shrink-0`} style={{ color: 'var(--fc-gold-400)', fontSize: 14 }} aria-hidden="true" />
                          <div>
                            <span style={{ color: 'rgba(247,249,248,.76)' }}>{vs}: <span style={{ textDecoration: 'line-through' }}>{vsText}</span></span>
                            <br />
                            <span style={{ color: '#fff', fontWeight: 700 }}>SportBridge: {sbText}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* CTAs — different for logged-in vs guest */}
                    <div className="d-flex flex-wrap gap-2 mt-4 fc-animate-in fc-delay-3">
                      {user ? (
                        <>
                          <button type="button" className="btn btn-warning fw-bold btn-lg px-4 d-flex align-items-center gap-2"
                            style={{ color: '#071a3d' }}
                            onClick={() => { setView('feed'); window.scrollTo(0, 0) }}>
                            <i className="bi bi-newspaper me-1" aria-hidden="true" />
                            Community Feed
                          </button>
                          <a href="#players" className="btn btn-outline-light btn-lg">
                            <i className="bi bi-search me-2" aria-hidden="true" />
                            Find Players
                          </a>
                        </>
                      ) : (
                        <>
                          <button type="button" className="btn btn-warning fw-bold btn-lg px-4 d-flex align-items-center gap-2"
                            style={{ color: '#071a3d' }}
                            onClick={() => { setView('feed'); window.scrollTo(0,0) }}>
                            <i className="bi bi-newspaper me-1" aria-hidden="true" />
                            Community Feed
                          </button>
                          <a href="#players" className="btn btn-outline-light btn-lg">
                            <i className="bi bi-search me-2" aria-hidden="true" />
                            Find Players
                          </a>
                        </>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="row g-4 mt-4 fc-animate-in fc-delay-3">
                      <div className="col-4"><div className="fc-stat-value fc-gradient-text">500+</div><div className="small" style={{ color: 'rgba(247,249,248,.65)' }}>Player profiles</div></div>
                      <div className="col-4"><div className="fc-stat-value fc-gradient-text">120+</div><div className="small" style={{ color: 'rgba(247,249,248,.65)' }}>Verified clubs</div></div>
                      <div className="col-4"><div className="fc-stat-value fc-gradient-text">40+</div><div className="small" style={{ color: 'rgba(247,249,248,.65)' }}>Countries reached</div></div>
                    </div>
                  </div>

                  {/* Right: role cards */}
                  <div className="col-12 col-lg-5">
                    <div className="d-flex flex-column gap-3">
                      {roleCards.map((role) => (
                        <button
                          key={role.accountRole + (role.isFifa ? '-fifa-hero' : '')}
                          type="button"
                          className="btn text-start p-0 border-0"
                          onClick={() => {
                            if (role.isFifa) {
                              setView('contact')
                              window.scrollTo(0, 0)
                            } else if (user) {
                              setView('members')
                              window.scrollTo(0, 0)
                            } else {
                              openSignup(role.accountRole)
                            }
                          }}
                          style={{ background: 'none' }}
                        >
                          <div
                            className="d-flex align-items-center gap-3 rounded-3 px-3 py-3"
                            style={{
                              background: 'rgba(255,255,255,.06)',
                              border: '1px solid rgba(255,255,255,.12)',
                              transition: 'background .2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,.12)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,.06)'}
                          >
                            <span className={`fc-icon-badge flex-shrink-0${role.accountRole === 'player' && !role.isFifa ? ' fc-icon-badge-gold' : ''}`}
                              style={{ width: 44, height: 44, fontSize: '1.1rem', ...(role.isFifa ? { background: 'linear-gradient(135deg,#F5B301,#e09000)' } : {}) }}>
                              <i className={`bi ${role.heroIcon}`} aria-hidden="true" />
                            </span>
                            <div>
                              <div className="fw-bold text-white" style={{ fontSize: 14 }}>{role.heroTitle}</div>
                              <div style={{ fontSize: 12, color: 'rgba(247,249,248,.65)' }}>
                                {role.isFifa ? 'Free FIFA TMS, Connect & Agent Exam help →' : user ? 'Browse directory →' : role.heroCopy}
                              </div>
                            </div>
                            <i className={`bi ${role.isFifa ? 'bi-award-fill' : user ? 'bi-people-fill' : 'bi-arrow-right'} ms-auto text-white opacity-50`} aria-hidden="true" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* —— Problem / Solution bar (answers "why not WhatsApp/Instagram") —— */}
            <div className="mb-5" style={{ background: 'var(--fc-navy-900)', borderBottom: '1px solid rgba(245,179,1,.15)' }}>
              <div className="container">
                <div className="row g-0">
                  {[
                    {
                      problem: 'Fake agents collecting fees',
                      solution: 'Verified Agent badge + fee warning on every post',
                      problemIcon: 'bi-person-x',
                      solutionIcon: 'bi-patch-check-fill',
                    },
                    {
                      problem: 'Edited highlight clips',
                      solution: 'Full-match video required + SHA-256 duplicate detector',
                      problemIcon: 'bi-camera-video-off',
                      solutionIcon: 'bi-film',
                    },
                    {
                      problem: 'Phone numbers scraped from WhatsApp',
                      solution: 'Contact unlock only after identity verification',
                      problemIcon: 'bi-telephone-x',
                      solutionIcon: 'bi-lock-fill',
                    },
                  ].map(({ problem, solution, problemIcon, solutionIcon }, i) => (
                    <div key={i} className="col-12 col-md-4 sb-trust-comparison-cell">
                      <div className="px-4 py-4">
                        {/* Problem */}
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <i className={`bi ${problemIcon}`} style={{ color: '#dc3545', fontSize: 15 }} aria-hidden="true" />
                          <span className="small sb-trust-comparison-copy" style={{ color: 'rgba(247,249,248,.78)', textDecoration: 'line-through' }}>{problem}</span>
                        </div>
                        {/* Solution */}
                        <div className="d-flex align-items-center gap-2">
                          <i className={`bi ${solutionIcon}`} style={{ color: 'var(--fc-gold-400)', fontSize: 15 }} aria-hidden="true" />
                          <span className="small fw-semibold sb-trust-comparison-copy" style={{ color: '#fff' }}>{solution}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="container">
              {/* —— Role cards —————————————————————————————————————————— */}
              <div className="text-center mb-5" id="roles">
                <h2 className="h3 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>One platform, every side of the game</h2>
                <p className="text-muted">Purpose-built tools for players, clubs, agents, scouts, coaches and sporting directors alike.</p>
              </div>

              <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4 pb-5">
                {roleCards.map((role) => (
                  <div className="col" key={role.accountRole + (role.isFifa ? '-fifa' : '')}>
                    <div className={`card h-100 p-4 ${role.isFifa ? 'border-warning' : ''}`}
                      style={{ border: role.isFifa ? '2px solid #F5B301' : 'none', background: role.isFifa ? 'linear-gradient(135deg,#fffbea,#fff9e0)' : '' }}>
                      <span className={`fc-icon-badge mb-3${role.accountRole === 'player' && !role.isFifa ? ' fc-icon-badge-gold' : ''}`}
                        style={role.isFifa ? { background: 'linear-gradient(135deg,#F5B301,#e09000)' } : {}}>
                        <i className={`bi ${role.cardIcon}`} aria-hidden="true" />
                      </span>
                      <h2 className="h5" style={role.isFifa ? { color: '#8a6000' } : {}}>{role.title}</h2>
                      <p className="text-muted">{role.copy}</p>
                      {role.isFifa ? (
                        <div>
                          <button
                            type="button"
                            className="btn btn-warning fw-bold btn-sm d-inline-flex align-items-center gap-2 mb-2"
                            style={{ color: '#071a3d' }}
                            onClick={() => { setView('contact'); window.scrollTo(0,0) }}>
                            <i className="bi bi-award-fill" />Free FIFA Guidance →
                          </button>
                          <div className="small text-muted fst-italic" style={{ fontSize: 10 }}>
                            SportBridge is an independent platform and is not affiliated with FIFA.
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="fw-semibold btn btn-link p-0 justify-content-start"
                          onClick={() => { if (user) { setView('members'); window.scrollTo(0, 0) } else { openSignup(role.accountRole) } }}
                        >
                          {user ? 'Browse directory' : role.action} <i className={`bi ${user ? 'bi-people-fill' : 'bi-arrow-right'}`} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* —— Visual showcase ————————————————————————————————————— */}
              <section className="mb-5" aria-labelledby="sportbridge-visuals-title">
                <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
                  <div>
                    <span className="text-uppercase small fw-semibold text-muted">Built for the game</span>
                    <h2 id="sportbridge-visuals-title" className="h3 fw-bold mb-0" style={{ color: 'var(--fc-blue-700)' }}>
                      A connected sporting world
                    </h2>
                  </div>
                  <p className="text-muted mb-0">From the pitch to the next opportunity.</p>
                </div>
                <div className="fc-visual-showcase mb-3">
                  <figure><img src="/img/football-stadium.jpg"  alt="Football stadium ready for a match" /><figcaption>Find your next stage</figcaption></figure>
                  <figure><img src="/img/football-stadium1.jpg" alt="Football stadium from the stands"   loading="lazy" /><figcaption>Make your move</figcaption></figure>
                  <figure><img src="/img/world-cup-ball.avif"   alt="Football"                          loading="lazy" /><figcaption>Every level. Every ambition.</figcaption></figure>
                </div>
                {BASKETBALL_ENABLED && (
                  <div className="fc-sport-strip">
                    <img src="/img/basketball.jpg"         alt="Basketball on court"  loading="lazy" />
                    <img src="/img/basketball-court.jpg"   alt="Basketball court"     loading="lazy" />
                    <img src="/img/basketball-journal.jpg" alt="Basketball journal"   loading="lazy" />
                  </div>
                )}
              </section>

              {/* ── Meet the community — public profiles ──────────────────── */}
              {/* Moved below as the main directory section */}

              {/* —— CTA band ———————————————————————————————————————————— */}
              <div className="rounded-4 p-5 mb-5 text-center fc-band-photo position-relative overflow-hidden">
                {user ? (
                  /* ── Logged-in: personalised CTA ── */
                  <>
                    <div className="position-relative" style={{ zIndex: 1 }}>
                      <span className="badge mb-3 d-inline-flex align-items-center gap-2 px-3 py-2"
                        style={{ background: 'rgba(255,255,255,.18)', border: '1px solid rgba(255,255,255,.3)', color: '#fff', fontSize: 12 }}>
                        <i className="bi bi-patch-check-fill text-warning" />Welcome back to SportBridge
                      </span>
                      <h2 className="h3 fw-bold text-white mb-3">
                        Your next opportunity is waiting.
                      </h2>
                      <p className="mb-4" style={{ color: 'rgba(255,255,255,.85)', maxWidth: 480, margin: '0 auto 24px' }}>
                        Browse verified players, coaches, agents and clubs. Post jobs, tryouts and updates — all from your dashboard.
                      </p>
                      <div className="d-flex gap-3 justify-content-center flex-wrap">
                        <button type="button" className="btn btn-warning fw-bold px-4 py-2 d-flex align-items-center gap-2"
                          style={{ color: '#071a3d' }}
                          onClick={() => { window.scrollTo(0,0); document.getElementById('directory-heading')?.scrollIntoView({ behavior: 'smooth' }) }}>
                          <i className="bi bi-people-fill" />Browse community
                        </button>
                        <button type="button" className="btn btn-outline-light fw-semibold px-4 py-2 d-flex align-items-center gap-2"
                          onClick={() => { setView('feed'); window.scrollTo(0, 0) }}>
                          <i className="bi bi-newspaper" />Community Feed
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  /* ── Guest: join CTA ── */
                  <>
                    <div className="position-relative" style={{ zIndex: 1 }}>
                      <span className="badge mb-3 d-inline-flex align-items-center gap-2 px-3 py-2"
                        style={{ background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.25)', color: '#fff', fontSize: 12 }}>
                        <i className="bi bi-shield-check text-warning" />Free for players · Verified clubs · Trusted network
                      </span>
                      <h2 className="h3 fw-bold text-white mb-2">Ready to make your next move?</h2>
                      <p className="mb-4" style={{ color: 'rgba(255,255,255,.85)' }}>
                        Join SportBridge free. Build your profile, get discovered by verified clubs and agents — takes one minute.
                      </p>
                      <div className="d-flex gap-3 justify-content-center flex-wrap">
                        <button type="button" className="btn btn-warning fw-bold btn-lg px-5 d-flex align-items-center gap-2"
                          style={{ color: '#071a3d' }}
                          onClick={() => openSignup('player')}>
                          <i className="bi bi-person-plus" />Create free account
                        </button>
                        <button type="button" className="btn btn-outline-light px-4 d-flex align-items-center gap-2"
                          onClick={() => openSignup('signin')}>
                          <i className="bi bi-box-arrow-in-right" />Sign in
                        </button>
                      </div>
                      <p className="mt-3 mb-0 small" style={{ color: 'rgba(255,255,255,.55)' }}>
                        No credit card required · Players always free · 25+ countries
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ── Who's on SportBridge — replaces old Player Directory header ── */}
            <section className="container py-5" id="players" aria-labelledby="directory-heading">
              <CommunityProfilesSection
                supabase={supabase}
                user={user}
                viewerVerified={viewerVerified}
                onSignup={openSignup}
                onPlayerClick={(id) => { setSelectedPlayerId(id); setView('player'); window.scrollTo(0, 0) }}
                onMemberClick={(type, item) => { setSelectedMember(type && item ? { type, item } : null); setView('members'); window.scrollTo(0, 0) }}
              />
            </section>
          </>
        )}
        </Suspense>
      </main>

      {/* —— Footer ——————————————————————————————————————————————————————————— */}
      <footer
        className="mt-auto py-5"
        style={{ background: 'linear-gradient(160deg, var(--fc-navy-800) 0%, var(--fc-blue-900) 100%)', color: 'rgba(247,249,248,.82)' }}
        data-bs-theme="dark"
      >
        <div className="container">
          <div className="row g-4">

            {/* Col 1 — Brand */}
            <div className="col-12 col-sm-6 col-lg-3">
              <a className="navbar-brand d-inline-flex align-items-center gap-2 mb-2" href="#home"
                onClick={() => { setView('home'); window.scrollTo(0,0) }}>
                <img src={logoMark} alt="" width="22" height="22" />
                <span className="fw-bold"><span className="fc-gradient-text">SportBridge</span></span>
              </a>
              <p className="small mb-3">
                Connecting players, clubs, academies, agents, scouts and coaches across the world.
                Free for players. Always.
              </p>
              <div className="small text-white-50 fst-italic" style={{ fontSize: 10 }}>
                SportBridge is an independent platform and is not affiliated with FIFA.
              </div>
            </div>

            {/* Col 2 — Platform */}
            <div className="col-6 col-sm-3 col-lg-2">
              <h2 className="h6 text-uppercase text-white-50 mb-3" style={{ fontSize: 11, letterSpacing: '.06em' }}>Platform</h2>
              <ul className="list-unstyled small d-grid gap-2">
                {[
                  ['info-players',   'bi-person-arms-up',  'For Players'],
                  ['info-scouts',    'bi-binoculars',      'Scouts & Agents'],
                  ['info-academies', 'bi-building',        'Clubs & Academies'],
                  ['info-safety',    'bi-shield-check',    'Safety Guide'],
                ].map(([v, icon, label]) => (
                  <li key={v}>
                    <button className="btn btn-link link-light link-underline-opacity-0 p-0 small d-flex align-items-center gap-2"
                      type="button" onClick={() => { setView(v); window.scrollTo(0,0) }}>
                      <i className={`bi ${icon} opacity-50`} />{label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 — Explore */}
            <div className="col-6 col-sm-3 col-lg-2">
              <h2 className="h6 text-uppercase text-white-50 mb-3" style={{ fontSize: 11, letterSpacing: '.06em' }}>Explore</h2>
              <ul className="list-unstyled small d-grid gap-2">
                <li><a className="link-light link-underline-opacity-0 d-flex align-items-center gap-2" href="#players">
                  <i className="bi bi-search opacity-50" />Find Players</a></li>
                {[
                  ['jobs',       'bi-briefcase',          'Jobs'],
                  ['tryouts',    'bi-calendar-event',     'Tryouts'],
                  ['feed',       'bi-newspaper',          'Community Feed'],
                  ['members',   'bi-people',              'Members Directory'],
                  ['education', 'bi-mortarboard-fill',    'Sport Education'],
                  ['contact',   'bi-envelope',            'Contact Us'],
                ].map(([v, icon, label]) => (
                  <li key={v}>
                    <button className="btn btn-link link-light link-underline-opacity-0 p-0 small d-flex align-items-center gap-2"
                      type="button" onClick={() => { setView(v); window.scrollTo(0,0) }}>
                      <i className={`bi ${icon} opacity-50`} />{label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4 — Legal + Clock */}
            <div className="col-12 col-sm-6 col-lg-3">
              <h2 className="h6 text-uppercase text-white-50 mb-3" style={{ fontSize: 11, letterSpacing: '.06em' }}>Legal</h2>
              <ul className="list-unstyled small d-grid gap-2 mb-4">
                {[
                  ['privacy',      'bi-file-earmark-lock', 'Privacy Policy'],
                  ['terms',        'bi-file-earmark-text', 'Terms of Service'],
                  ['child-safety', 'bi-shield-fill-check', 'Child Safety Policy'],
                ].map(([v, icon, label]) => (
                  <li key={v}>
                    <button className="btn btn-link link-light link-underline-opacity-0 p-0 small d-flex align-items-center gap-2"
                      type="button" onClick={() => { setView(v); window.scrollTo(0,0) }}>
                      <i className={`bi ${icon} opacity-50`} />{label}
                    </button>
                  </li>
                ))}
              </ul>

              <h2 className="h6 text-uppercase text-white-50 mb-2" style={{ fontSize: 11, letterSpacing: '.06em' }}>World Clock</h2>
              <div className="d-flex flex-column gap-1 small">
                {worldClocks.map(([city, zone]) => (
                  <div className="d-flex justify-content-between gap-2" key={zone}>
                    <span><i className="bi bi-geo-alt me-1 opacity-50" aria-hidden="true" />{city}</span>
                    <span className="fw-semibold font-monospace">
                      {new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(clockNow)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <hr className="border-light opacity-25 mt-4" />

          {/* Disclaimer */}
          <p className="small mb-3 fw-bold" style={{ maxWidth: '70ch' }}>
            SportBridge connects players, academies, agents, scouts and coaches, but is not a party to
            any agreement between them and does not process payments between users. Credentials shown
            on profiles are self-reported unless marked with a Verified badge. Always independently
            verify who you are dealing with, and never send money to arrange a trial or introduction.
          </p>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <p className="small mb-0 text-white-50">&copy; {new Date().getFullYear()} SportBridge. All rights reserved.</p>
            <button className="btn btn-link small link-light link-underline-opacity-0 p-0"
              type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Back to top <i className="bi bi-arrow-up-short" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      {/* —— Auth modal ——————————————————————————————————————————————————————— */}
      {authOpen && (
        <Suspense fallback={<div className="modal-backdrop show" />}>
          <AuthModal
            key={`${authInitMode}-${authInitRole}`}
            initialMode={authInitMode}
            initialRole={authInitRole}
            onClose={() => setAuthOpen(false)}
          />
        </Suspense>
      )}

      {/* Real-time popup notifications — all users + admin */}
      <NotificationPopup
        supabase={supabase}
        user={user}
        isAdmin={viewerVerified && user}
      />
    </div>
  )
}

export default App
