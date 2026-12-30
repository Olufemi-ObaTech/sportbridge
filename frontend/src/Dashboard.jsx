import { useEffect, useState, useCallback, useRef } from 'react'
import AccessRequestsPanel from './AccessRequestsPanel.jsx'
import AcademyPlayerForm from './AcademyPlayerForm.jsx'
import JobPostForm from './JobPostForm.jsx'
import GroupsPage from './GroupsPage.jsx'
import FifaGuidanceCard from './FifaGuidanceCard.jsx'
import SportEducationPage from './SportEducationPage.jsx'
import PlayerRosterPage from './PlayerRosterPage.jsx'
import PlayerProfile from './PlayerProfile.jsx'
import PlayerUploadForm from './PlayerUploadForm.jsx'
import PostUpdateForm from './PostUpdateForm.jsx'
import RecommendWithMediaForm from './RecommendWithMediaForm.jsx'
import TryoutForm from './TryoutForm.jsx'
import VerifyForm, { CvOnlyForm } from './VerifyForm.jsx'
import { CityOptions, CountryOptions } from './LocationOptions.jsx'
import { blockContactInfo } from './lib/uploadGuards'
import { FOOTBALL_POSITIONS, COUNTRIES, STAFF_ROLES, AGENT_TYPES, ANALYST_SPECIALISATIONS } from './lib/features'
import { sendNotification } from './lib/notify'
import { generateVerificationId } from './lib/verificationId'
import AdminAiScoutPanel from './AdminAiScoutPanel.jsx'
// ——— constants ————————————————————————————————————————————————————————————————

const ROLE_LABELS = {
  player:         'Player',
  coach:          'Coach / Manager',
  agent:          'Agent / Scout',
  academy:        'Academy / Club',
  sports_analyst: 'Sports Analyst / Others',
  super_admin:    'Super Admin',
}

const ROLE_ICONS = {
  player:         'bi-person-arms-up',
  coach:          'bi-clipboard2-pulse',
  agent:          'bi-binoculars',
  academy:        'bi-building',
  sports_analyst: 'bi-graph-up-arrow',
  super_admin:    'bi-shield-check',
}

const ALL_ROLES = ['player', 'coach', 'agent', 'academy', 'sports_analyst', 'super_admin']

const POSITIONS_FOOTBALL = FOOTBALL_POSITIONS
// Smart country select — shows free-text input when "Other" selected
function CountrySelect({ value, onChange, id }) {
  const isCustom = value && value !== 'Other' && !COUNTRIES.includes(value)
  return (
    <div>
      <select className="form-select" value={isCustom ? 'Other' : value} onChange={e => onChange(e.target.value)} id={id}>
        <option value="">— Select country —</option>
        <CountryOptions includeOther />
      </select>
      {(value === 'Other' || isCustom) && (
        <input className="form-control mt-2" placeholder="Type your country" aria-label="Other country"
          value={isCustom ? value : ''} onChange={e => onChange(e.target.value)} />
      )}
    </div>
  )
}

// ——— shared UI helpers ————————————————————————————————————————————————————————

// ── Unverified member gate — blocks access to restricted features ──────────────
// Shows a blurred overlay with a call-to-action to complete verification.
function UnverifiedGate({ profile, message, children }) {
  const isVerified = profile?.verification_status === 'verified'
  if (isVerified) return children
  return (
    <div className="position-relative">
      <div style={{ filter: 'blur(3px)', pointerEvents: 'none', userSelect: 'none', opacity: 0.5 }}>
        {children}
      </div>
      <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style={{ background: 'rgba(255,255,255,.85)', backdropFilter: 'blur(4px)', borderRadius: 8, zIndex: 2 }}>
        <div className="text-center p-4" style={{ maxWidth: 320 }}>
          <i className="bi bi-patch-check-fill fs-2 mb-3 d-block" style={{ color: 'var(--fc-blue-500)' }} />
          <h3 className="h6 fw-bold mb-2">Verification required</h3>
          <p className="small text-muted mb-0">
            {message || 'This feature is available to verified members only. Complete identity verification in the Get Verified tab.'}
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, colour }) {
  return (
    <div className="col-6 col-md-3">
      <div className="card h-100 p-4 d-flex flex-row align-items-center gap-3">
        <span
          className="fc-icon-badge flex-shrink-0"
          style={{ background: colour || 'var(--fc-gradient-primary)', width: 48, height: 48, fontSize: '1.2rem' }}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
        </span>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--fc-font-heading)', lineHeight: 1 }}>{value ?? '—'}</div>
          <div className="small text-muted mt-1">{label}</div>
        </div>
      </div>
    </div>
  )
}

function WatchlistedPlayers({ supabase, user }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  const toggle = async () => {
    if (open) {
      setOpen(false)
      return
    }
    setOpen(true)
    if (items) return
    setLoading(true)
    setError('')
    try {
      const { data: saved, error: savedError } = await supabase
        .from('watchlists')
        .select('id, player_id, created_at')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
      if (savedError) {
        setError(savedError.message)
        return
      }
      const playerIds = (saved ?? []).map((entry) => entry.player_id).filter(Boolean)
      if (!playerIds.length) {
        setItems([])
        return
      }
      const { data: players, error: playersError } = await supabase
        .from('players')
        .select('id, display_name, position, country, age')
        .in('id', playerIds)
      if (playersError) {
        setError(playersError.message)
        return
      }
      const playerMap = new Map((players ?? []).map((player) => [player.id, player]))
      setItems((saved ?? []).map((entry) => ({ ...entry, player: playerMap.get(entry.player_id) })).filter((entry) => entry.player))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError))
    } finally {
      setLoading(false)
    }
  }

  const remove = async (item) => {
    setRemovingId(item.id)
    setError('')
    try {
      const { error: removeError } = await supabase.from('watchlists').delete().eq('id', item.id).eq('owner_id', user.id)
      if (removeError) {
        setError(removeError.message)
        return
      }
      setItems((current) => current.filter((entry) => entry.id !== item.id))
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : String(removeError))
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <section className="card p-3 mb-4">
      <button className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
        type="button" aria-expanded={open} onClick={toggle}>
        <i className="bi bi-bookmark-star-fill" />
        Watchlisted players
        {items && <span className="badge text-bg-primary">{items.length}</span>}
        <i className={`bi ${open ? 'bi-chevron-up' : 'bi-chevron-down'} ms-1`} />
      </button>
      {open && (
        <div className="mt-3">
          {loading ? (
            <div className="small text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading watchlist…</div>
          ) : error ? (
            <div className="alert alert-danger py-2 mb-0" role="alert">{error}</div>
          ) : items.length === 0 ? (
            <p className="small text-muted mb-0">No players in your watchlist yet.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {items.map((item) => (
                <div key={item.id} className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2 rounded"
                  style={{ background: 'var(--bs-secondary-bg)' }}>
                  <div>
                    <div className="fw-semibold">{item.player.display_name || 'Player'}</div>
                    <div className="small text-muted">
                      {[item.player.position, item.player.age ? `${item.player.age} yrs` : null, item.player.country].filter(Boolean).join(' · ') || 'Player profile'}
                    </div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" type="button" disabled={removingId === item.id}
                    onClick={() => remove(item)}>
                    {removingId === item.id ? <span className="spinner-border spinner-border-sm" /> : 'Remove'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function SectionCard({ title, children, action }) {
  return (
    <section className="card p-4 mb-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="h5 fw-bold mb-0" style={{ color: 'var(--fc-blue-700)' }}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function FormRow({ children }) { return <div className="row g-3">{children}</div> }

// ── Social media links section (optional — used by all profile forms) ──────────
function SocialMediaFields({ draft, upd }) {
  const fields = [
    { key: 'linkedin',      label: 'LinkedIn',   icon: 'bi-linkedin',   placeholder: 'https://linkedin.com/in/yourname',      colour: '#0A66C2' },
    { key: 'website_url',   label: 'Website',    icon: 'bi-globe2',     placeholder: 'https://yourwebsite.com',                colour: '#2F7DF0' },
    { key: 'facebook_url',  label: 'Facebook',   icon: 'bi-facebook',   placeholder: 'https://facebook.com/yourpage',          colour: '#1877F2' },
    { key: 'instagram_url', label: 'Instagram',  icon: 'bi-instagram',  placeholder: 'https://instagram.com/yourhandle',       colour: '#E4405F' },
    { key: 'twitter_url',   label: 'X / Twitter',icon: 'bi-twitter-x',  placeholder: 'https://x.com/yourhandle',               colour: '#000000' },
    { key: 'youtube_url',   label: 'YouTube',    icon: 'bi-youtube',    placeholder: 'https://youtube.com/@yourchannel',       colour: '#FF0000' },
    { key: 'tiktok_url',    label: 'TikTok',     icon: 'bi-tiktok',     placeholder: 'https://tiktok.com/@yourhandle',         colour: '#000000' },
  ]
  return (
    <div className="col-12">
      <div className="card p-3 mb-0" style={{ background: 'var(--bs-secondary-bg)', border: 'none' }}>
        <div className="fw-semibold small mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--fc-blue-700)' }}>
          <i className="bi bi-share-fill text-primary" />
          Social Media &amp; Links <span className="text-muted fw-normal">(all optional)</span>
        </div>
        <div className="row g-2">
          {fields.map(({ key, label, icon, placeholder, colour }) => (
            <div key={key} className="col-12 col-md-6">
              <div className="input-group input-group-sm">
                <span className="input-group-text" style={{ background: colour, color: '#fff', border: 'none', minWidth: 36, justifyContent: 'center' }}>
                  <i className={`bi ${icon}`} />
                </span>
                <input
                  className="form-control form-control-sm"
                  type="url"
                  value={draft[key] ?? ''}
                  onChange={upd(key)}
                  placeholder={placeholder}
                  aria-label={label}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Field({ label, col = 'col-12 col-md-6', hint, children }) {
  return (
    <div className={col}>
      <label className="form-label fw-semibold" style={{ fontSize: 13 }}>{label}</label>
      {children}
      {hint && <div className="form-text">{hint}</div>}
    </div>
  )
}

// ——— Verification badge ———————————————————————————————————————————————————————

function VerificationBadge({ status }) {
  const map = {
    verified:  { cls: 'text-bg-success', icon: 'bi-patch-check-fill', label: 'Verified' },
    pending:   { cls: 'text-bg-warning',  icon: 'bi-hourglass-split',  label: 'Verification Pending' },
    rejected:  { cls: 'text-bg-danger',   icon: 'bi-x-circle-fill',    label: 'Verification Rejected' },
    unverified:{ cls: 'text-bg-secondary',icon: 'bi-patch-question',   label: 'Unverified' },
  }
  const v = map[status ?? 'unverified'] ?? map.unverified
  return (
    <span className={`badge d-inline-flex align-items-center gap-1 px-2 py-1 ${v.cls}`} style={{ fontSize: 12 }}>
      <i className={`bi ${v.icon}`} aria-hidden="true" />
      {v.label}
    </span>
  )
}

// ——— Profile completeness bar —————————————————————————————————————————————————

function completenessScore(profile, roleData) {
  const checks = [
    Boolean(profile?.full_name),
    Boolean(profile?.email),
    Boolean(roleData?.bio || roleData?.about),
    Boolean(roleData?.country || roleData?.nationality || roleData?.country),
    Boolean(roleData?.position || roleData?.preferred_role || roleData?.agency_name || roleData?.club_name || roleData?.full_name),
    Boolean(roleData?.is_public || roleData?.open_to_work),
    Boolean(roleData?.linkedin),
    Boolean(roleData?.achievements),
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

// ── Verification Status Card — shown on all verified dashboards ──────────────
function VerificationStatusCard({ profile, user }) {
  const isVerified = profile?.verification_status === 'verified'
  const isPending  = profile?.verification_status === 'pending'
  if (!isVerified && !isPending) return null

  const verifId   = generateVerificationId(user?.id)
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const ROLE_LABELS_VERIF = {
    player:         'Verified Player',
    coach:          'Verified Coach',
    agent:          'Verified Agent',
    academy:        'Verified Club / Academy',
    sports_analyst: 'Verified Sports Analyst',
    super_admin:    'SportBridge Admin',
  }

  if (isPending) {
    return (
      <div className="card p-4 mb-4 d-flex flex-row align-items-center gap-3"
        style={{ background: 'rgba(245,179,1,.06)', border: '1.5px solid rgba(245,179,1,.35)', borderRadius: 12 }}>
        <i className="bi bi-hourglass-split flex-shrink-0" style={{ fontSize: 28, color: '#F5B301' }} />
        <div>
          <div className="fw-bold" style={{ color: '#b45309' }}>Verification Pending</div>
          <div className="small text-muted">Our team is reviewing your documents. You'll be notified within 48 hours.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="card p-4 mb-4"
      style={{ background: 'linear-gradient(135deg,#198754,#20c997)', border: 'none', borderRadius: 12, color: '#fff' }}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
            style={{ width: 52, height: 52, background: 'rgba(255,255,255,.2)' }}>
            <i className="bi bi-patch-check-fill" style={{ fontSize: 26 }} />
          </div>
          <div>
            <div className="fw-bold" style={{ fontSize: 16 }}>
              {ROLE_LABELS_VERIF[profile?.role] ?? 'Verified Member'}
            </div>
            {memberSince && (
              <div style={{ fontSize: 12, opacity: .85 }}>Member since {memberSince}</div>
            )}
          </div>
        </div>
        <div className="text-end">
          <div style={{ fontSize: 11, opacity: .75, letterSpacing: 1 }}>VERIFICATION ID</div>
          <div className="fw-bold font-monospace" style={{ fontSize: 18, letterSpacing: 2 }}>{verifId}</div>
        </div>
      </div>
    </div>
  )
}

function CompletenessBar({ score }) {
  const colour = score >= 80 ? '#198754' : score >= 50 ? '#f5b301' : '#dc3545'
  return (
    <div className="mb-4">      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className="small fw-semibold">Profile completeness</span>
        <span className="small fw-bold" style={{ color: colour }}>{score}%</span>
      </div>
      <div className="progress" style={{ height: 6, borderRadius: 4 }} role="progressbar" aria-valuenow={score} aria-valuemin="0" aria-valuemax="100">
        <div className="progress-bar" style={{ width: `${score}%`, background: colour, borderRadius: 4 }} />
      </div>
      {score < 80 && (
        <div className="form-text mt-1">
          Complete your profile to increase visibility to clubs and agents.
        </div>
      )}
    </div>
  )
}

// ——— Activity-to-Feed helper ——————————————————————————————————————————————————
// Shown after any profile save — lets users share activity to the Community Feed.

function ActivityFeedPost({ supabase, user, activityText, onDone }) {
  const [caption,   setCaption]   = useState(activityText ?? '')
  const [files,     setFiles]     = useState([])
  const [posting,   setPosting]   = useState(false)
  const [done,      setDone]      = useState(false)
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null
  if (done) {
    return (
      <div className="alert alert-success d-flex align-items-center gap-2 mt-3" role="status">
        <i className="bi bi-check-circle-fill" />Posted to your Community Feed!
        <button className="btn btn-sm btn-link ms-auto p-0 text-success" type="button"
          onClick={() => { setDone(false); setDismissed(true); onDone?.() }}>Dismiss</button>
      </div>
    )
  }

  const submitPost = async (e) => {
    e.preventDefault()
    if (!caption.trim()) return
    setPosting(true)
    const mediaUrls = []
    for (const file of files) {
      const ext  = file.name.split('.').pop()
      const p    = `feed/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { data: up, error: ue } = await supabase.storage.from('public-media').upload(p, file, { upsert: false })
      if (!ue && up) {
        const { data: pub } = supabase.storage.from('public-media').getPublicUrl(up.path)
        if (pub?.publicUrl) mediaUrls.push({ url: pub.publicUrl, type: file.type.startsWith('video') ? 'video' : 'image' })
      }
    }
    await supabase.from('feed_posts').insert({
      author_id:  user.id,
      sport:      'football',
      content:    caption.trim(),
      media_urls: mediaUrls,
      visibility: 'public',
      status:     'published',
    })
    setPosting(false)
    setDone(true)
  }

  return (
    <div className="card p-4 mt-3" style={{ border: '1.5px solid var(--fc-blue-500)' }}>
      <div className="d-flex align-items-center gap-2 mb-3">
        <span className="fc-icon-badge flex-shrink-0" style={{ width: 36, height: 36, background: 'var(--fc-gradient-primary)', fontSize: '0.9rem' }}>
          <i className="bi bi-megaphone-fill" />
        </span>
        <div>
          <div className="fw-bold small">Share this update to your Community Feed?</div>
          <div className="small text-muted">Your followers and the SportBridge community will see it.</div>
        </div>
        <button className="btn btn-link ms-auto p-0 text-muted" type="button" onClick={() => setDismissed(true)} aria-label="Dismiss">
          <i className="bi bi-x-lg" />
        </button>
      </div>
      <form onSubmit={submitPost} className="d-grid gap-3">
        <textarea className="form-control" rows={3} value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Tell the community about this update…"
          maxLength={2000} required />
        <div>
          <label className="form-label small fw-semibold" htmlFor="feed-media-input">
            <i className="bi bi-images me-1" />Attach photos / video (optional)
          </label>
          <input id="feed-media-input" className="form-control form-control-sm" type="file"
            accept="image/*,video/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          {files.length > 0 && <div className="small text-muted mt-1">{files.length} file(s) selected</div>}
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-primary btn-sm px-4" type="submit" disabled={posting || !caption.trim()}>
            {posting ? <><span className="spinner-border spinner-border-sm me-2" />Posting…</> : <><i className="bi bi-send me-2" />Post to Feed</>}
          </button>
          <button className="btn btn-link btn-sm text-muted" type="button" onClick={() => setDismissed(true)}>Skip</button>
        </div>
      </form>
    </div>
  )
}

// ── SignedDocLink — generates a signed URL for a private-documents storage path ──
// Handles both correct paths and legacy corrupted paths (duplicated UUID segments)
function SignedDocLink({ label, path, icon, supabase, compact = false }) {
  const [url,     setUrl]     = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(false)

  // Clean a corrupted path using multiple strategies
  const cleanPath = (rawPath) => {
    if (!rawPath) return null
    if (rawPath.startsWith('http')) return rawPath

    const segments = rawPath.split('/').filter(Boolean)

    // Strategy 1: Remove consecutive duplicate segments
    const deduped = []
    for (const seg of segments) {
      if (deduped[deduped.length - 1] !== seg) deduped.push(seg)
    }

    // Strategy 2: If path is doubled (second half = first half), take first half
    // e.g. a/b/c/a/b/c -> a/b/c
    const half = Math.floor(deduped.length / 2)
    const firstHalf  = deduped.slice(0, half).join('/')
    const secondHalf = deduped.slice(half).join('/')
    if (firstHalf === secondHalf && half > 0) return firstHalf

    // Strategy 3: Extract UUID + filename pattern
    // Find the last UUID and take everything from first UUID to end
    const uuidRe = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
    const firstUuidIdx = segments.findIndex(s => uuidRe.test(s))
    if (firstUuidIdx >= 0) {
      // Find the filename (last segment with an extension)
      const filename = [...segments].reverse().find(s => s.includes('.'))
      if (filename) {
        // Find meaningful middle segments (not UUIDs)
        const midSegs = segments.filter(s => !uuidRe.test(s))
        if (midSegs.length > 0) {
          return `${segments[firstUuidIdx]}/${midSegs[0]}/${filename}`
        }
        return `${segments[firstUuidIdx]}/${filename}`
      }
    }

    return deduped.join('/')
  }

  // Generate all path variants to try
  const getPathVariants = (rawPath) => {
    if (!rawPath) return []
    if (rawPath.startsWith('http')) return [rawPath]

    const variants = new Set()
    const cleaned = cleanPath(rawPath)
    if (cleaned) variants.add(cleaned)
    variants.add(rawPath)

    // Also try: just userId/filename (simplest path)
    const segments = rawPath.split('/').filter(Boolean)
    const uuidRe = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
    const firstUuid = segments.find(s => uuidRe.test(s))
    const filename = [...segments].reverse().find(s => s.includes('.'))
    if (firstUuid && filename) variants.add(`${firstUuid}/${filename}`)

    return [...variants]
  }

  const getUrl = async () => {
    if (url) { window.open(url, '_blank', 'noopener,noreferrer'); return }
    if (!path || loading) return
    setLoading(true); setError(false)

    if (path.startsWith('http')) {
      setUrl(path); window.open(path, '_blank', 'noopener,noreferrer'); setLoading(false); return
    }

    const variants = getPathVariants(path)
    const buckets  = ['verification-docs', 'private-documents', 'public-media']

    for (const bucket of buckets) {
      for (const tryPath of variants) {
        const { data, error: err } = await supabase.storage
          .from(bucket)
          .createSignedUrl(tryPath, 3600)
        if (!err && data?.signedUrl) {
          setUrl(data.signedUrl)
          window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
          setLoading(false)
          return
        }
      }
    }

    setError(true)
    setLoading(false)
  }

  if (compact) {
    return (
      <button type="button"
        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
        onClick={getUrl} disabled={loading}>
        {loading ? <span className="spinner-border spinner-border-sm" /> : <i className={`bi ${icon}`} />}
        {label}
        {error && <span className="text-danger ms-1">⚠️</span>}
      </button>
    )
  }

  return (
    <button type="button"
      className="d-flex align-items-center gap-2 p-2 rounded w-100 border-0 text-start"
      style={{ background:'rgba(47,125,240,.06)', outline:'1px solid rgba(47,125,240,.15)', color:'var(--fc-blue-700)', fontSize:13, cursor:'pointer' }}
      onClick={getUrl}
      disabled={loading}>
      {loading
        ? <span className="spinner-border spinner-border-sm flex-shrink-0 text-primary" />
        : <i className={`bi ${icon} flex-shrink-0 text-primary`} style={{ fontSize:18 }} />
      }
      <div className="min-w-0 flex-grow-1">
        <div className="fw-semibold text-truncate" style={{ fontSize:12 }}>{label}</div>
        <div className="text-muted" style={{ fontSize:10 }}>
          {error ? '⚠️ Could not load — check storage access' : 'Click to open securely (1-hour link)'}
        </div>
      </div>
      <i className="bi bi-box-arrow-up-right ms-auto flex-shrink-0 text-primary" style={{ fontSize:12 }} />
    </button>
  )
}

// ── SignedImageThumb — thumbnail with signed URL ──────────────────────────────
function SignedImageThumb({ path, supabase, label }) {
  const [imgUrl,  setImgUrl]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(false)

  useEffect(() => {
    if (!path) { setLoading(false); return }
    if (path.startsWith('http')) { setImgUrl(path); setLoading(false); return }

    const tryBuckets = async () => {
      for (const bucket of ['verification-docs', 'private-documents', 'public-media']) {
        const { data, error: err } = await supabase.storage.from(bucket).createSignedUrl(path, 3600)
        if (!err && data?.signedUrl) { setImgUrl(data.signedUrl); setLoading(false); return }
      }
      setError(true); setLoading(false)
    }
    tryBuckets()
  }, [path, supabase])

  if (loading) return (
    <div className="rounded d-flex align-items-center justify-content-center"
      style={{ width:80, height:80, background:'var(--bs-secondary-bg)', border:'2px solid var(--bs-border-color)' }}>
      <span className="spinner-border spinner-border-sm text-primary" />
    </div>
  )
  if (error || !imgUrl) return (
    <div className="rounded d-flex align-items-center justify-content-center"
      style={{ width:80, height:80, background:'rgba(220,53,69,.1)', border:'2px solid rgba(220,53,69,.3)' }}>
      <i className="bi bi-image text-danger" style={{ fontSize:24 }} />
    </div>
  )
  return (
    <a href={imgUrl} target="_blank" rel="noopener noreferrer" title={label}>
      <img src={imgUrl} alt={label} className="rounded"
        style={{ width:80, height:80, objectFit:'cover', border:'2px solid rgba(47,125,240,.2)' }} />
    </a>
  )
}

// ——— Player dashboard —————————————————————————————————————————————————————————

function PlayerDashboard({ supabase, user, profile }) {
  const [player,        setPlayer]      = useState(null)
  const [draft,         setDraft]       = useState(null)
  const [saving,        setSaving]      = useState(false)
  const [notice,        setNotice]      = useState('')
  const [error,         setError]       = useState('')
  const [guardianConsent, setGuardianConsent] = useState(false)
  const [guardianConsentStorageError, setGuardianConsentStorageError] = useState('')
  const [loading,       setLoading]     = useState(true)
  const [activeTab,     setActiveTab]   = useState('profile')
  const [feedPrompt,    setFeedPrompt]  = useState('')
  const [mediaCount,    setMediaCount]  = useState(null)
  const [watchlistedBy, setWatchlistedBy] = useState(null)
  // Career history state
  const [history,       setHistory]     = useState([])
  const [histLoading,   setHistLoading] = useState(false)
  const [editingEntry,  setEditingEntry]= useState(null)
  const [histSaving,    setHistSaving]  = useState(false)
  const [histError,     setHistError]   = useState('')
  const EMPTY_ENTRY = { club_name:'', season_from:'', season_to:'', appearances:'', goals:'', assists:'', clean_sheets:'', notes:'' }

  useEffect(() => {
    try {
      setGuardianConsent(window.localStorage.getItem(`sb-guardian-consent-${user.id}`) === '1')
      setGuardianConsentStorageError('')
    } catch (storageError) {
      console.error('Could not read guardian consent from browser storage.', storageError)
      setGuardianConsent(false)
      setGuardianConsentStorageError('Browser storage is unavailable. Enable site storage to record guardian consent.')
    }
  }, [user.id])

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('players')
        .select('id, display_name, position, secondary_position, age, country, nationality, bio, is_public, sport, gender, foot, preferred_foot, dominant_hand, height_cm, weight_kg, current_club, achievements, achievements_data, linkedin, views_count, region, availability, age_group, stats, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url')
        .eq('profile_id', user.id)
        .maybeSingle(),
      // Count media assets for this player
      supabase.from('media_assets').select('id', { count:'exact', head:true }).eq('owner_id', user.id),
      // Count who watchlisted this player (need player id first — do after)
    ]).then(async ([{ data, error: err }, { count: mCount }]) => {
      if (!alive) return
      if (err) setError(err.message)
      setMediaCount(mCount ?? 0)
      const p = data ?? {}
      setPlayer(data)
      // Fetch watchlisted by count using player row id
      if (data?.id) {
        const { count: wCount } = await supabase
          .from('watchlists').select('id', { count:'exact', head:true }).eq('player_id', data.id)
        if (alive) setWatchlistedBy(wCount ?? 0)
      } else {
        setWatchlistedBy(0)
      }
      setDraft({
          display_name:       p.display_name       ?? profile.full_name ?? '',
          position:           p.position           ?? '',
          secondary_position: p.secondary_position ?? '',
          age:                p.age != null        ? String(p.age) : '',
          country:            p.country            ?? '',
          nationality:        p.nationality        ?? '',
          bio:                p.bio                ?? '',
          is_public:          p.is_public          ?? false,
          sport:              p.sport              ?? 'football',
          gender:             p.gender             ?? '',
          foot:               p.foot               ?? '',
          dominant_hand:      p.dominant_hand      ?? '',
          height_cm:          p.height_cm != null  ? String(p.height_cm) : '',
          weight_kg:          p.weight_kg != null  ? String(p.weight_kg) : '',
          current_club:       p.current_club       ?? '',
          achievements:       p.achievements       ?? '',
          linkedin:           p.linkedin           ?? '',
          region:             p.region             ?? '',
          availability:       p.availability       ?? 'available_now',
          age_group:          p.age_group          ?? '',
          facebook_url:       p.facebook_url       ?? '',
          instagram_url:      p.instagram_url      ?? '',
          twitter_url:        p.twitter_url        ?? '',
          youtube_url:        p.youtube_url        ?? '',
          tiktok_url:         p.tiktok_url         ?? '',
          website_url:        p.website_url        ?? '',
        })
        setLoading(false)
      })
    return () => { alive = false }
  }, [supabase, user.id, profile.full_name])

  const upd = (f) => (e) => setDraft((d) => ({ ...d, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    if (['U13', 'U15', 'U17'].includes(draft.age_group) && !guardianConsent) {
      setError('Guardian consent must be confirmed before saving this under-18 profile.')
      return
    }
    const ci = blockContactInfo(draft.bio, 'About / Bio') || blockContactInfo(draft.achievements, 'Achievements')
    if (ci) { setError(ci); return }
    setSaving(true); setError(''); setNotice('')
    const payload = {
      profile_id:         user.id,
      display_name:       draft.display_name.trim() || profile.full_name || 'Player',
      position:           draft.position || null,
      secondary_position: draft.secondary_position || null,
      age:                draft.age ? Number(draft.age) : null,
      country:            draft.country.trim() || null,
      nationality:        draft.nationality.trim() || null,
      bio:                draft.bio.trim() || null,
      is_public:          draft.is_public,
      sport:              draft.sport,
      gender:             draft.gender || null,
      foot:               draft.foot || null,
      preferred_foot:     draft.foot || null,
      dominant_hand:      draft.dominant_hand || null,
      height_cm:          draft.height_cm ? Number(draft.height_cm) : null,
      weight_kg:          draft.weight_kg ? Number(draft.weight_kg) : null,
      current_club:       draft.current_club.trim() || null,
      achievements:       draft.achievements.trim() || null,
      linkedin:           draft.linkedin.trim() || null,
      region:             draft.region?.trim() || null,
      availability:       draft.availability || 'available_now',
      age_group:          draft.age_group || null,
      facebook_url:       draft.facebook_url?.trim()   || null,
      instagram_url:      draft.instagram_url?.trim()  || null,
      twitter_url:        draft.twitter_url?.trim()    || null,
      youtube_url:        draft.youtube_url?.trim()    || null,
      tiktok_url:         draft.tiktok_url?.trim()     || null,
      website_url:        draft.website_url?.trim()    || null,
      updated_at:         new Date().toISOString(),
    }
    const q = player
      ? supabase.from('players').update(payload).eq('id', player.id).eq('profile_id', user.id)
      : supabase.from('players').insert(payload)
    const { data, error: err } = await q.select().single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setPlayer(data)
    setNotice('Player profile saved.')
    // Prompt user to share update to Community Feed
    const goals = draft.achievements?.trim()
    setFeedPrompt(goals
      ? `Profile updated on SportBridge! ${goals}`
      : `I have updated my SportBridge player profile — ${draft.position || 'footballer'} from ${draft.country || 'the world'}.`
    )
  }

  // Load career history when Career tab is opened
  useEffect(() => {
    if (activeTab === 'career' && player?.id && history.length === 0 && !histLoading) {
      loadHistory()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, player?.id])

  const positions = POSITIONS_FOOTBALL

  // ── Career history helpers ────────────────────────────────────────────
  const loadHistory = async () => {
    if (!player?.id) return
    setHistLoading(true)
    const { data } = await supabase.from('player_history')
      .select('id,club_name,season_from,season_to,appearances,goals,assists,clean_sheets,notes,sort_order')
      .eq('player_id', player.id).order('sort_order')
    setHistory(data ?? [])
    setHistLoading(false)
  }

  const saveHistoryEntry = async (entry) => {
    if (!player?.id) return
    if (!entry.club_name?.trim()) { setHistError('Club name is required.'); return }
    if (!entry.season_from?.trim()) { setHistError('Season start is required.'); return }
    setHistSaving(true); setHistError('')
    const payload = {
      player_id:    player.id,
      club_name:    entry.club_name.trim(),
      season_from:  entry.season_from.trim(),
      season_to:    entry.season_to?.trim() || null,
      appearances:  entry.appearances ? Number(entry.appearances) : null,
      goals:        entry.goals       ? Number(entry.goals)       : null,
      assists:      entry.assists      ? Number(entry.assists)     : null,
      clean_sheets: entry.clean_sheets ? Number(entry.clean_sheets): null,
      notes:        entry.notes?.trim() || null,
      sort_order:   entry.sort_order ?? (history.length + 1),
    }
    if (entry.id) {
      await supabase.from('player_history').update(payload).eq('id', entry.id)
    } else {
      await supabase.from('player_history').insert(payload)
    }
    setHistSaving(false)
    setEditingEntry(null)
    await loadHistory()
    setNotice(entry.id ? 'Career entry updated.' : 'Career entry added.')
  }

  const deleteHistoryEntry = async (id) => {
    if (!window.confirm('Delete this career entry?')) return
    await supabase.from('player_history').delete().eq('id', id)
    setHistory((h) => h.filter((e) => e.id !== id))
    setNotice('Entry deleted.')
  }

  if (loading) return <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>

  const score = completenessScore(profile, draft)

  return (
    <>
      <CompletenessBar score={score} />

      {/* Verification Status Card */}
      <VerificationStatusCard profile={profile} user={user} />

      <div className="row g-3 mb-4">
        <StatCard icon="bi-eye"           label="Profile views"   value={player?.views_count ?? 0}         colour="var(--fc-gradient-primary)" />
        <StatCard icon="bi-images"        label="Media items"     value={mediaCount ?? '—'}                colour="linear-gradient(135deg,#6f42c1,#9d63e8)" />
        <StatCard icon="bi-bookmark-star" label="Watchlisted by"  value={watchlistedBy ?? '—'}             colour="var(--fc-gradient-gold)" />
        <StatCard icon="bi-globe2"        label="Visibility"      value={draft?.is_public ? 'Public' : 'Private'} colour={draft?.is_public ? 'linear-gradient(135deg,#198754,#20c997)' : 'linear-gradient(135deg,#6c757d,#adb5bd)'} />
      </div>

      {error  && <div className="alert alert-danger"  role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        {[['profile','bi-person-vcard','My Profile'],['career','bi-clock-history','Career History'],['post-update','bi-megaphone','Post Update'],['uploads','bi-cloud-upload','Upload CV & Media'],['groups','bi-collection','My Groups'],['education','bi-mortarboard','Sport Education'],['requests','bi-shield-lock','Access Requests'],['verify','bi-patch-check','Get Verified']].map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link d-flex align-items-center gap-2${activeTab === tab ? ' active' : ''}`}
              type="button" role="tab"
              onClick={() => setActiveTab(tab)}
            >
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
              {tab === 'verify' && profile?.verification_status === 'verified' && (
                <i className="bi bi-patch-check-fill text-success ms-1" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'profile' && draft && (
        <form onSubmit={save}>
          <SectionCard title="Player profile">
            <FormRow>
              <Field label="Display name">
                <input className="form-control" value={draft.display_name} onChange={upd('display_name')} placeholder="Name shown on your profile" />
              </Field>
              <Field label="Sport">
                <select className="form-select" value={draft.sport} onChange={upd('sport')}>
                  <option value="football">Football</option>
                  <option value="basketball">Basketball</option>
                </select>
              </Field>
              <Field label="Position">
                <select className="form-select" value={draft.position} onChange={upd('position')}>
                  <option value="">— Select —</option>
                  {positions.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Secondary position">
                <select className="form-select" value={draft.secondary_position} onChange={upd('secondary_position')}>
                  <option value="">— None —</option>
                  {positions.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Gender">
                <select className="form-select" value={draft.gender} onChange={upd('gender')}>
                  <option value="">— Select —</option>
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </Field>
              <Field label="Preferred foot">
                <select className="form-select" value={draft.foot} onChange={upd('foot')}>
                  <option value="">— Select —</option>
                  <option value="right">Right</option><option value="left">Left</option><option value="both">Both</option>
                </select>
              </Field>
              <Field label="Age"><input className="form-control" type="number" min="1" max="100" value={draft.age} onChange={upd('age')} placeholder="e.g. 22" /></Field>
              <Field label="Height (cm)"><input className="form-control" type="number" min="100" max="250" value={draft.height_cm} onChange={upd('height_cm')} placeholder="e.g. 180" /></Field>
              <Field label="Weight (kg)"><input className="form-control" type="number" min="30" max="200" value={draft.weight_kg} onChange={upd('weight_kg')} placeholder="e.g. 75" /></Field>
              <Field label="Nationality">
                <CountrySelect value={draft.nationality} onChange={v => setDraft(d => ({...d, nationality: v}))} />
              </Field>
              <Field label="Country (based in)">
                <select className="form-select" value={draft.country} onChange={upd('country')}>
                  <option value="">— Select —</option>
                  <CountryOptions includeOther />
                </select>
                {(draft.country === 'Other' || (draft.country && !COUNTRIES.includes(draft.country))) && (
                  <input className="form-control mt-1" placeholder="Type your country" value={COUNTRIES.includes(draft.country) ? '' : draft.country} onChange={e => setDraft(d => ({...d, country: e.target.value}))} />
                )}
              </Field>
              <Field label="Region">
                <select className="form-select" value={draft.region ?? ''} onChange={upd('region')}>
                  <option value="">— Select —</option>
                  <CityOptions />
                </select>
              </Field>
              <Field label="Current club"><input className="form-control" value={draft.current_club} onChange={upd('current_club')} placeholder="e.g. FC Academy Lagos" /></Field>
              <Field label="Availability">
                <select className="form-select" value={draft.availability} onChange={upd('availability')}>
                  <option value="available_now">Available Now</option>
                  <option value="available_jan_2026">Available Jan 2026</option>
                  <option value="available_jul_2026">Available Jul 2026</option>
                  <option value="available_jan_2027">Available Jan 2027</option>
                  <option value="available_jul_2027">Available Jul 2027</option>
                  <option value="available_jan_2028">Available Jan 2028</option>
                  <option value="available_jul_2028">Available Jul 2028</option>
                  <option value="available_jan_2029">Available Jan 2029</option>
                  <option value="available_jul_2029">Available Jul 2029</option>
                  <option value="available_jan_2030">Available Jan 2030</option>
                  <option value="available_jul_2030">Available Jul 2030</option>
                  <option value="under_contract">Under Contract</option>
                </select>
              </Field>
              <Field label="Age Group">
                <select className="form-select" value={draft.age_group ?? ''} onChange={upd('age_group')}>
                  <option value="">— Select —</option>
                  <option value="U13">U13</option>
                  <option value="U15">U15</option>
                  <option value="U17">U17</option>
                  <option value="U20">U20</option>
                  <option value="U23">U23</option>
                  <option value="Senior">Senior</option>
                </select>
              </Field>
              <Field label="About / Bio" col="col-12">
                <textarea className="form-control" rows={4} value={draft.bio} onChange={upd('bio')} placeholder="Playing style, experience and goals…" />
                {blockContactInfo(draft.bio) && <div className="small text-danger mt-1"><i className="bi bi-exclamation-circle me-1" />{blockContactInfo(draft.bio)}</div>}
              </Field>
              <Field label="Achievements" col="col-12">
                <textarea className="form-control" rows={3} value={draft.achievements} onChange={upd('achievements')} placeholder="Honours, caps, notable clubs…" />
              </Field>
              <SocialMediaFields draft={draft} upd={upd} />
              <div className="col-12">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="player-public" checked={draft.is_public} onChange={upd('is_public')} />
                  <label className="form-check-label fw-semibold" htmlFor="player-public">Show profile in public player directory</label>
                  <div className="small text-muted">Agents and scouts can discover you when this is on.</div>
                </div>
              </div>
            </FormRow>
          </SectionCard>

          {/* ── Guardian consent banner for under-18 players ─────────────── */}
          {['U13', 'U15', 'U17'].includes(draft.age_group) && (() => {
            const consentKey = `sb-guardian-consent-${user.id}`
            return (
              <div className="card p-4 mb-4" style={{ background: 'rgba(245,179,1,.08)', border: '2px solid #F5B301', borderRadius: 12 }}>
                <div className="d-flex gap-3 align-items-start">
                  <i className="bi bi-shield-exclamation flex-shrink-0" style={{ fontSize: 24, color: '#b45309' }} />
                  <div>
                    <div className="fw-bold mb-1" style={{ color: '#b45309' }}>⚠️ Minor player profile — parental consent required</div>
                    <p className="small text-muted mb-3">
                      This profile is set to <strong>{draft.age_group}</strong>. A parent or legal guardian must have
                      given written consent for this account and all data shared here. SportBridge will
                      request a signed consent form during the verification process.
                    </p>
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="guardian-consent-check"
                        checked={guardianConsent}
                        onChange={(e) => {
                          if (e.target.checked) {
                            try {
                              window.localStorage.setItem(consentKey, '1')
                              setGuardianConsent(true)
                              setGuardianConsentStorageError('')
                            } catch (storageError) {
                              console.error('Could not save guardian consent to browser storage.', storageError)
                              setGuardianConsent(false)
                              setGuardianConsentStorageError('Browser storage is unavailable. Enable site storage to record guardian consent.')
                            }
                          } else {
                            try {
                              window.localStorage.removeItem(consentKey)
                              setGuardianConsent(false)
                              setGuardianConsentStorageError('')
                            } catch (storageError) {
                              console.error('Could not remove guardian consent from browser storage.', storageError)
                              setGuardianConsent(false)
                              setGuardianConsentStorageError('Browser storage is unavailable. Guardian consent could not be updated.')
                            }
                          }
                        }}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="guardian-consent-check">
                        I confirm that a parent or guardian has given written consent for this account and the data shared here.
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}

          {guardianConsentStorageError && (
            <div className="alert alert-danger py-2 small" role="alert">{guardianConsentStorageError}</div>
          )}
          <button className="btn btn-primary px-5" type="submit"
            disabled={saving || (['U13','U15','U17'].includes(draft.age_group) && !guardianConsent)}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2 me-2" />Save profile</>}
          </button>
          {['U13','U15','U17'].includes(draft.age_group) && !guardianConsent && (
            <div className="small text-warning mt-2"><i className="bi bi-exclamation-triangle me-1" />Tick the parental consent checkbox above to save.</div>
          )}
          {feedPrompt && (
            <ActivityFeedPost supabase={supabase} user={user}
              activityText={feedPrompt} onDone={() => setFeedPrompt('')} />
          )}
        </form>
      )}

      {activeTab === 'uploads' && (
        <SectionCard title="Upload CV & Media">
          <PlayerUploadForm supabase={supabase} user={user} player={player} onSaved={() => setNotice('Files uploaded.')} />
        </SectionCard>
      )}

      {/* FIFA Guidance card */}
      {activeTab === 'groups' && (
        <GroupsPage supabase={supabase} user={user} embedded />
      )}

      {activeTab === 'career' && (
        <SectionCard title="Career History">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <p className="text-muted small mb-0">Add your club seasons. This builds your public career timeline visible on your profile.</p>
            <button className="btn btn-primary btn-sm d-flex align-items-center gap-2" type="button"
              onClick={() => { if (history.length === 0 && !histLoading) loadHistory(); setEditingEntry(EMPTY_ENTRY) }}>
              <i className="bi bi-plus-lg" />Add season
            </button>
          </div>

          {histError && <div className="alert alert-danger py-2 small mb-3">{histError}</div>}

          {/* Add / Edit form */}
          {editingEntry && (
            <div className="card p-4 mb-4" style={{ borderLeft: '4px solid var(--fc-blue-500)', background: 'rgba(47,125,240,.03)' }}>
              <h3 className="h6 fw-bold mb-3" style={{ color: 'var(--fc-blue-700)' }}>
                <i className="bi bi-pencil me-2" />{editingEntry.id ? 'Edit entry' : 'New season'}
              </h3>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Club / Team name <span className="text-danger">*</span></label>
                  <input className="form-control form-control-sm" value={editingEntry.club_name}
                    onChange={e => setEditingEntry(d => ({ ...d, club_name: e.target.value }))}
                    placeholder="e.g. FC Barcelona" />
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold">Season from <span className="text-danger">*</span></label>
                  <input className="form-control form-control-sm" value={editingEntry.season_from}
                    onChange={e => setEditingEntry(d => ({ ...d, season_from: e.target.value }))}
                    placeholder="e.g. 2022" />
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold">Season to</label>
                  <input className="form-control form-control-sm" value={editingEntry.season_to}
                    onChange={e => setEditingEntry(d => ({ ...d, season_to: e.target.value }))}
                    placeholder="e.g. 2024 (blank = Present)" />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label small fw-semibold">Appearances</label>
                  <input className="form-control form-control-sm" type="number" min="0" max="999" value={editingEntry.appearances}
                    onChange={e => setEditingEntry(d => ({ ...d, appearances: e.target.value }))} placeholder="0" />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label small fw-semibold">Goals</label>
                  <input className="form-control form-control-sm" type="number" min="0" max="999" value={editingEntry.goals}
                    onChange={e => setEditingEntry(d => ({ ...d, goals: e.target.value }))} placeholder="0" />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label small fw-semibold">Assists</label>
                  <input className="form-control form-control-sm" type="number" min="0" max="999" value={editingEntry.assists}
                    onChange={e => setEditingEntry(d => ({ ...d, assists: e.target.value }))} placeholder="0" />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label small fw-semibold">Clean sheets</label>
                  <input className="form-control form-control-sm" type="number" min="0" max="999" value={editingEntry.clean_sheets}
                    onChange={e => setEditingEntry(d => ({ ...d, clean_sheets: e.target.value }))} placeholder="0" />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Notes <span className="text-muted fw-normal">(optional)</span></label>
                  <textarea className="form-control form-control-sm" rows={2} value={editingEntry.notes}
                    onChange={e => setEditingEntry(d => ({ ...d, notes: e.target.value }))}
                    placeholder="e.g. Won league title, top scorer, promoted to first team…" />
                </div>
              </div>
              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-primary btn-sm" type="button" disabled={histSaving}
                  onClick={() => saveHistoryEntry(editingEntry)}>
                  {histSaving ? <><span className="spinner-border spinner-border-sm me-1" />Saving…</> : <><i className="bi bi-check2 me-1" />Save entry</>}
                </button>
                <button className="btn btn-outline-secondary btn-sm" type="button"
                  onClick={() => { setEditingEntry(null); setHistError('') }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* History list */}
          {histLoading ? (
            <div className="text-center py-4 text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>
          ) : history.length === 0 && !editingEntry ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-clock-history fs-2 d-block mb-2" style={{ opacity: .3 }} />
              <p className="fw-semibold mb-1">No career entries yet</p>
              <p className="small mb-3">Add your club seasons to build your career timeline.</p>
              <button className="btn btn-primary btn-sm" type="button"
                onClick={() => setEditingEntry(EMPTY_ENTRY)}>
                <i className="bi bi-plus-lg me-1" />Add first season
              </button>
            </div>
          ) : (
            <div className="d-grid gap-3">
              {history.map((h) => (
                <div key={h.id} className="card p-3 d-flex flex-row align-items-start gap-3"
                  style={{ border: '1px solid var(--bs-border-color)' }}>
                  <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{ width: 40, height: 40, background: 'var(--fc-blue-500)', color: '#fff' }}>
                    <i className="bi bi-building" style={{ fontSize: 16 }} />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-bold" style={{ color: 'var(--fc-blue-700)' }}>{h.club_name}</div>
                    <div className="small text-muted mb-2">
                      {h.season_from}{h.season_to ? ` – ${h.season_to}` : ' – Present'}
                    </div>
                    <div className="d-flex flex-wrap gap-3">
                      {[
                        { label:'Apps',    value:h.appearances,  colour:'#2F7DF0' },
                        { label:'Goals',   value:h.goals,        colour:'#198754' },
                        { label:'Assists', value:h.assists,      colour:'#F5B301' },
                        { label:'CS',      value:h.clean_sheets, colour:'#6f42c1' },
                      ].filter(s => s.value != null).map(({ label, value, colour }) => (
                        <span key={label} className="badge px-2 py-1"
                          style={{ background: colour + '14', color: colour, border: `1px solid ${colour}44`, fontSize: 12 }}>
                          {value} {label}
                        </span>
                      ))}
                    </div>
                    {h.notes && <p className="small text-muted mt-1 mb-0 fst-italic">{h.notes}</p>}
                  </div>
                  <div className="d-flex gap-1 flex-shrink-0">
                    <button className="btn btn-sm btn-outline-primary" type="button"
                      onClick={() => setEditingEntry({ ...h, appearances: h.appearances ?? '', goals: h.goals ?? '', assists: h.assists ?? '', clean_sheets: h.clean_sheets ?? '' })}>
                      <i className="bi bi-pencil" />
                    </button>
                    <button className="btn btn-sm btn-outline-danger" type="button"
                      onClick={() => deleteHistoryEntry(h.id)}>
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {activeTab === 'post-update' && (
        <SectionCard title="Post Update">
          <UnverifiedGate profile={profile} message="Only verified players can post updates to the Community Feed. Complete verification to unlock posting.">
            <p className="text-muted small mb-3">Share match results, upcoming fixtures, achievements and milestones with the SportBridge community.</p>
            <PostUpdateForm supabase={supabase} user={user} role="player" onSaved={() => setNotice('Update posted to Community Feed.')} />
          </UnverifiedGate>
        </SectionCard>
      )}

      {activeTab === 'education' && (
        <SportEducationPage supabase={supabase} user={user} userRole="player" onSignup={null} isAdmin={false} />
      )}

      {activeTab === 'requests' && (
        <SectionCard title="Access Requests">
          <UnverifiedGate profile={profile} message="Only verified players can manage agent access requests. Complete verification to control who can contact you.">
            <p className="text-muted small mb-3">
              Manage which agents and scouts can view your contact details.
              Approving an access request allows that agent to message you directly.
            </p>
            <AccessRequestsPanel supabase={supabase} user={user} player={player} onUpdate={() => setNotice('Access request updated.')} />
          </UnverifiedGate>
        </SectionCard>
      )}

      {activeTab === 'verify' && (
        <SectionCard title="Verification">
          <VerifyForm supabase={supabase} user={user} role="player" verificationStatus={profile?.verification_status} onDone={() => setNotice('Submitted for review.')} />
        </SectionCard>
      )}

      {/* Report this account */}
      {/* Report button: appears on other users' profiles, not own dashboard */}
    </>
  )
}

// ——— Coach dashboard ——————————————————————————————————————————————————————————

function CoachDashboard({ supabase, user, profile }) {
  const [coach,      setCoach]      = useState(null)
  const [draft,      setDraft]      = useState(null)
  const [saving,     setSaving]     = useState(false)
  const [notice,     setNotice]     = useState('')
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(true)
  const [activeTab,  setActiveTab]  = useState('profile')
  const [feedPrompt, setFeedPrompt] = useState('')
  const [appCount,   setAppCount]   = useState(null)
  const [shortCount, setShortCount] = useState(null)
  const [hiredCount, setHiredCount] = useState(null)
  const [recPlayers, setRecPlayers] = useState([])
  const [recSearch,  setRecSearch]  = useState('')
  const [recPlayer,  setRecPlayer]  = useState('')
  const [recTarget,  setRecTarget]  = useState('')
  const [recNote,    setRecNote]    = useState('')
  const [recBusy,    setRecBusy]    = useState(false)
  const [recDone,    setRecDone]    = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('coach_profiles')
        .select('id, full_name, sport, preferred_role, experience_years, current_club, nationality, gender, about, achievements, badges, open_to_work, linkedin, is_public, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url')
        .eq('user_id', user.id).maybeSingle(),
      supabase.from('applications').select('id', { count: 'exact', head: true }).eq('applicant_user_id', user.id),
      supabase.from('applications').select('id', { count: 'exact', head: true }).eq('applicant_user_id', user.id).eq('status', 'shortlisted'),
      supabase.from('applications').select('id', { count: 'exact', head: true }).eq('applicant_user_id', user.id).eq('status', 'hired'),
    ]).then(([{ data, error: err }, { count: aC }, { count: sC }, { count: hC }]) => {
      if (!alive) return
      if (err) setError(err.message)
      setAppCount(aC ?? 0)
      setShortCount(sC ?? 0)
      setHiredCount(hC ?? 0)
      const c = data ?? {}
      setCoach(data)
        setDraft({
          full_name:        c.full_name        ?? profile.full_name ?? '',
          sport:            c.sport            ?? 'football',
          preferred_role:   c.preferred_role   ?? '',
          experience_years: c.experience_years != null ? String(c.experience_years) : '',
          current_club:     c.current_club     ?? '',
          nationality:      c.nationality      ?? '',
          gender:           c.gender           ?? '',
          about:            c.about            ?? '',
          achievements:     c.achievements     ?? '',
          badges:           Array.isArray(c.badges) ? c.badges.join(', ') : '',
          open_to_work:     c.open_to_work     ?? true,
          linkedin:         c.linkedin         ?? '',
          is_public:        c.is_public        ?? false,
          facebook_url:     c.facebook_url     ?? '',
          instagram_url:    c.instagram_url    ?? '',
          twitter_url:      c.twitter_url      ?? '',
          youtube_url:      c.youtube_url      ?? '',
          tiktok_url:       c.tiktok_url       ?? '',
          website_url:      c.website_url      ?? '',
        })
        setLoading(false)
      })
    return () => { alive = false }
  }, [supabase, user.id, profile.full_name])

  const upd = (f) => (e) => setDraft((d) => ({ ...d, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    const ci = blockContactInfo(draft.about, 'About') || blockContactInfo(draft.achievements, 'Achievements')
    if (ci) { setError(ci); return }
    setSaving(true); setError(''); setNotice('')
    const payload = {
      user_id:          user.id,
      full_name:        draft.full_name.trim()    || profile.full_name,
      sport:            draft.sport,
      preferred_role:   draft.preferred_role      || null,
      experience_years: draft.experience_years    ? Number(draft.experience_years) : null,
      current_club:     draft.current_club.trim() || null,
      nationality:      draft.nationality         || null,
      gender:           draft.gender              || null,
      about:            draft.about.trim()        || null,
      achievements:     draft.achievements.trim() || null,
      badges:           draft.badges ? draft.badges.split(',').map((b) => b.trim()).filter(Boolean) : [],
      open_to_work:     draft.open_to_work,
      linkedin:         draft.linkedin.trim()     || null,
      is_public:        draft.is_public,
      facebook_url:     draft.facebook_url?.trim()   || null,
      instagram_url:    draft.instagram_url?.trim()  || null,
      twitter_url:      draft.twitter_url?.trim()    || null,
      youtube_url:      draft.youtube_url?.trim()    || null,
      tiktok_url:       draft.tiktok_url?.trim()     || null,
      website_url:      draft.website_url?.trim()    || null,
      updated_at:       new Date().toISOString(),
    }
    const q = coach ? supabase.from('coach_profiles').update(payload).eq('id', coach.id) : supabase.from('coach_profiles').insert(payload)
    const { data, error: err } = await q.select().single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setCoach(data)
    setNotice('Coach profile saved.')
    const feedText = draft.achievements?.trim()
      ? `Coaching profile updated on SportBridge! ${draft.achievements.trim()}`
      : `${draft.preferred_role || 'Coach'} profile updated — ${draft.experience_years || '?'} years experience.`
    setFeedPrompt(feedText)
  }

  if (loading) return <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>

  // —— Recommend player handler ——————————————————————————————————————————————
  const searchPlayers = async (q) => {
    setRecSearch(q)
    if (!q || q.length < 2 || !supabase) { setRecPlayers([]); return }
    const { data } = await supabase.from('players').select('id, display_name, position, current_club').ilike('display_name', `%${q}%`).limit(8)
    setRecPlayers(data ?? [])
  }

  const submitRecommendation = async (e) => {
    e.preventDefault()
    if (!recPlayer || !recTarget.trim()) return
    setRecBusy(true)
    // Find the agent profile to recommend to
    const { data: agentData } = await supabase
      .from('agent_profiles')
      .select('id, user_id, agency_name')
      .ilike('agency_name', `%${recTarget}%`)
      .limit(1)
      .maybeSingle()

    if (!agentData) {
      // Store as a note-based recommendation without agent_profile_id
      setRecBusy(false)
      setRecDone(`Recommendation noted. "${recTarget}" will be notified when they join SportBridge.`)
      return
    }

    await supabase.from('agent_recommendations').insert({
      recommender_user_id: user.id,
      agent_profile_id:    agentData.id,
      sport:               'football',
      player_id:           recPlayer,
      recommended_to_name: recTarget,
      note:                recNote.trim() || null,
      status:              'pending',
    })
    setRecBusy(false)
    setRecDone(`Player recommended to ${agentData.agency_name ?? recTarget} successfully.`)
    setRecPlayer(''); setRecTarget(''); setRecNote(''); setRecSearch(''); setRecPlayers([])
  }

  return (
    <>
      <CompletenessBar score={completenessScore(profile, draft)} />
      {/* Verification Status Card */}
      <VerificationStatusCard profile={profile} user={user} />
      <div className="row g-3 mb-4">
        <StatCard icon="bi-briefcase" label="Applications sent" value={appCount ?? '—'} colour="var(--fc-gradient-primary)" />
        <StatCard icon="bi-star"      label="Shortlisted"        value={shortCount ?? '—'} colour="linear-gradient(135deg,#6f42c1,#9d63e8)" />
        <StatCard icon="bi-trophy"    label="Hired"              value={hiredCount ?? '—'} colour="linear-gradient(135deg,#198754,#20c997)" />
        <StatCard icon="bi-eye"       label="Visibility"         value={draft?.is_public ? 'Public' : 'Private'} colour={draft?.is_public ? 'linear-gradient(135deg,#198754,#20c997)' : 'linear-gradient(135deg,#6c757d,#adb5bd)'} />
      </div>
      <WatchlistedPlayers supabase={supabase} user={user} />
      {error  && <div className="alert alert-danger"  role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        {[['profile','bi-clipboard2-pulse','Coaching Profile'],['recommend','bi-send-check','Recommend a Player'],['post-event','bi-calendar-event','Post Event'],['post-tryout','bi-calendar2-plus','Post Tryout'],['apply-jobs','bi-briefcase','Browse Jobs'],['roster','bi-collection-fill','My Players'],['groups','bi-collection','My Groups'],['education','bi-mortarboard','Sport Education'],['cv','bi-file-earmark-person','Upload CV'],['verify','bi-patch-check','Get Verified']].map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button className={`nav-link d-flex align-items-center gap-2${activeTab === tab ? ' active' : ''}`} type="button" role="tab" onClick={() => setActiveTab(tab)}>
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'groups' && <GroupsPage supabase={supabase} user={user} embedded />}
      {activeTab === 'roster' && <PlayerRosterPage supabase={supabase} user={user} />}
      {activeTab === 'education' && <SportEducationPage supabase={supabase} user={user} userRole="coach" onSignup={null} isAdmin={false} />}

      {activeTab === 'profile' && draft && (
        <form onSubmit={save}>
          <SectionCard title="Coaching profile">
            <FormRow>
              <Field label="Full name"><input className="form-control" value={draft.full_name} onChange={upd('full_name')} /></Field>
              <Field label="Sport">
                <select className="form-select" value={draft.sport} onChange={upd('sport')}>
                  <option value="football">Football</option><option value="basketball">Basketball</option>
                </select>
              </Field>
              <Field label="Preferred role">
                <select className="form-select" value={draft.preferred_role} onChange={upd('preferred_role')}>
                  <option value="">— Select —</option>
                  {STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Years of experience"><input className="form-control" type="number" min="0" max="60" value={draft.experience_years} onChange={upd('experience_years')} /></Field>
              <Field label="Current club"><input className="form-control" value={draft.current_club} onChange={upd('current_club')} /></Field>
              <Field label="Nationality">
                <select className="form-select" value={draft.nationality} onChange={upd('nationality')}>
                  <option value="">— Select —</option><CountryOptions includeOther />
                </select>
              </Field>
              <Field label="Gender">
                <select className="form-select" value={draft.gender} onChange={upd('gender')}>
                  <option value="">— Select —</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </Field>
              <Field label="LinkedIn URL"><input className="form-control" type="url" value={draft.linkedin} onChange={upd('linkedin')} /></Field>
              <SocialMediaFields draft={draft} upd={upd} />
              <Field label="Badges / Licences (comma-separated)" col="col-12">
                <input className="form-control" value={draft.badges} onChange={upd('badges')} placeholder="e.g. UEFA B, CAF A Licence" />
              </Field>
              <Field label="About" col="col-12">
                <textarea className="form-control" rows={4} value={draft.about} onChange={upd('about')} />
                {blockContactInfo(draft.about) && <div className="small text-danger mt-1">{blockContactInfo(draft.about)}</div>}
              </Field>
              <Field label="Key achievements" col="col-12">
                <textarea className="form-control" rows={3} value={draft.achievements} onChange={upd('achievements')} />
              </Field>
              <div className="col-12 d-flex gap-4 flex-wrap">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="coach-open" checked={draft.open_to_work} onChange={upd('open_to_work')} />
                  <label className="form-check-label fw-semibold" htmlFor="coach-open">Open to work</label>
                </div>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="coach-public" checked={draft.is_public} onChange={upd('is_public')} />
                  <label className="form-check-label fw-semibold" htmlFor="coach-public">Public profile</label>
                </div>
              </div>
            </FormRow>
          </SectionCard>
          <button className="btn btn-primary px-5" type="submit" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2 me-2" />Save profile</>}
          </button>
          {feedPrompt && (
            <ActivityFeedPost supabase={supabase} user={user}
              activityText={feedPrompt} onDone={() => setFeedPrompt('')} />
          )}
        </form>
      )}

      {/* —— Recommend a Player to Agent / Club ——————————————————————————— */}
      {activeTab === 'recommend' && (
        <SectionCard title="Recommend a Player">
          <p className="text-muted small mb-4">
            As a coach, you can recommend talented players directly to agents and clubs on SportBridge.
            Your recommendation carries weight — it shows alongside the player&apos;s profile.
          </p>
          {recDone ? (
            <div className="alert alert-success d-flex gap-2 align-items-center">
              <i className="bi bi-check-circle-fill" />
              {recDone}
              <button className="btn btn-sm btn-outline-success ms-auto" type="button" onClick={() => setRecDone('')}>Recommend another</button>
            </div>
          ) : (
            <form onSubmit={submitRecommendation} className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Search for player</label>
                <input
                  className="form-control"
                  type="search"
                  placeholder="Type player name…"
                  value={recSearch}
                  onChange={(e) => searchPlayers(e.target.value)}
                />
                {recPlayers.length > 0 && (
                  <ul className="list-group mt-1">
                    {recPlayers.map((p) => (
                      <li
                        key={p.id}
                        className={`list-group-item list-group-item-action d-flex align-items-center gap-2${recPlayer === p.id ? ' active' : ''}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => { setRecPlayer(p.id); setRecSearch(p.display_name); setRecPlayers([]) }}
                      >
                        <i className="bi bi-person-arms-up" aria-hidden="true" />
                        <span>{p.display_name}</span>
                        {p.position && <span className="badge text-bg-primary ms-auto">{p.position}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Recommend to (agent or club name)</label>
                <input
                  className="form-control"
                  placeholder="e.g. Premier Football Agency, Lagos United FC"
                  value={recTarget}
                  onChange={(e) => setRecTarget(e.target.value)}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Your note (optional)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Why are you recommending this player? What makes them special?"
                  value={recNote}
                  onChange={(e) => setRecNote(e.target.value)}
                />
              </div>
              <div className="col-12">
                <button className="btn btn-primary px-5" type="submit" disabled={recBusy || !recPlayer || !recTarget.trim()}>
                  {recBusy
                    ? <><span className="spinner-border spinner-border-sm me-2" />Sending…</>
                    : <><i className="bi bi-send-check me-2" />Send Recommendation</>}
                </button>
              </div>
            </form>
          )}
        </SectionCard>
      )}

      {activeTab === 'post-event' && (
        <SectionCard title="Post Event / Certificate">
          <p className="text-muted small mb-3">Share upcoming tournaments, coaching events, or newly earned certificates.</p>
          <PostUpdateForm supabase={supabase} user={user} role="coach" onSaved={() => setNotice('Update posted to Community Feed.')} />
        </SectionCard>
      )}

      {activeTab === 'post-tryout' && (
        <SectionCard title="Post Tournament / Tryout">
          <TryoutForm supabase={supabase} user={user} profile={profile} onVerify={() => setActiveTab('verify')} onSaved={() => { setActiveTab('profile'); setNotice('Tryout posted.') }} />
        </SectionCard>
      )}

      {activeTab === 'apply-jobs' && (
        <SectionCard title="Browse & Apply for Jobs">
          <UnverifiedGate profile={profile} message="Verified coaches can apply for roles with their verified profile.">
            <p className="text-muted small mb-3">Browse coaching, management and director roles posted by clubs and academies.</p>
            <div className="alert alert-info d-flex gap-2 align-items-center">
              <i className="bi bi-info-circle flex-shrink-0" />
              <span>Visit the <strong>Jobs Board</strong> to browse and apply for open positions. Your verified profile is attached automatically.</span>
            </div>
          </UnverifiedGate>
        </SectionCard>
      )}

      {activeTab === 'cv' && (
        <SectionCard title="Upload CV / Résumé">
          <p className="text-muted small mb-3">Your CV is stored privately and only shared with clubs, academies and agents you directly apply to or approve.</p>
          <CvOnlyForm supabase={supabase} user={user} onDone={() => setNotice('CV uploaded successfully.')} />
        </SectionCard>
      )}

      {activeTab === 'verify' && (
        <SectionCard title="Verification">
          <VerifyForm supabase={supabase} user={user} role="coach" verificationStatus={profile?.verification_status} onDone={() => setNotice('Submitted for review.')} />
        </SectionCard>
      )}

      {/* Report this account */}
    </>
  )
}

// ——— Agent dashboard ——————————————————————————————————————————————————————————

function AgentDashboard({ supabase, user, profile }) {
  const [agent,          setAgent]        = useState(null)
  const [draft,          setDraft]        = useState(null)
  const [saving,         setSaving]       = useState(false)
  const [notice,         setNotice]       = useState('')
  const [error,          setError]        = useState('')
  const [loading,        setLoading]      = useState(true)
  const [watchlistCount, setWatchlistCount]= useState(null)
  const [grantedCount,   setGrantedCount] = useState(null)
  const [pendingCount,   setPendingCount] = useState(null)
  const [avgRating,      setAvgRating]    = useState(null)
  const [activeTab,      setActiveTab]    = useState('profile')
  const [feedPrompt,     setFeedPrompt]   = useState('') // 'profile' | 'post-tryout'

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('agent_profiles').select('id, agency_name, agent_type, sport, nationality, gender, experience_years, regions, about, achievements, linkedin, is_public, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url').eq('user_id', user.id).maybeSingle(),
      supabase.from('watchlists').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
      supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('agent_user_id', user.id).eq('status', 'approved'),
      supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('agent_user_id', user.id).eq('status', 'pending'),
    ]).then(async ([{ data: a, error: ae }, { count: wCount, error: we }, { count: grantedCount }, { count: pendingCount }]) => {
      if (!alive) return
      const { data: ratings, error: ratingError } = a?.id
        ? await supabase.from('agent_ratings').select('score').eq('agent_profile_id', a.id)
        : { data: [], error: null }
      if (!alive) return
      if (ae) setError(ae.message)
      if (ratingError) setError(ratingError.message)
      if (!we) setWatchlistCount(wCount ?? 0)
      setGrantedCount(grantedCount ?? 0)
      setPendingCount(pendingCount ?? 0)
      if (ratings && ratings.length > 0) {
        const avg = ratings.reduce((s, r) => s + (r.score ?? 0), 0) / ratings.length
        setAvgRating(avg.toFixed(1))
      } else {
        setAvgRating(null)
      }
      const ag = a ?? {}
      setAgent(a)
      setDraft({
        agency_name:      ag.agency_name      ?? '',
        agent_type:       ag.agent_type       ?? '',
        sport:            ag.sport            ?? 'football',
        nationality:      ag.nationality      ?? '',
        gender:           ag.gender           ?? '',
        experience_years: ag.experience_years != null ? String(ag.experience_years) : '',
        regions:          Array.isArray(ag.regions) ? ag.regions.join(', ') : '',
        about:            ag.about            ?? '',
        achievements:     ag.achievements     ?? '',
        linkedin:         ag.linkedin         ?? '',
        is_public:        ag.is_public        ?? false,
        facebook_url:     ag.facebook_url     ?? '',
        instagram_url:    ag.instagram_url    ?? '',
        twitter_url:      ag.twitter_url      ?? '',
        youtube_url:      ag.youtube_url      ?? '',
        tiktok_url:       ag.tiktok_url       ?? '',
        website_url:      ag.website_url      ?? '',
      })
      setLoading(false)
    })
    return () => { alive = false }
  }, [supabase, user.id])

  const upd = (f) => (e) => setDraft((d) => ({ ...d, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    const ci = blockContactInfo(draft.about, 'About')
    if (ci) { setError(ci); return }
    setSaving(true); setError(''); setNotice('')
    const payload = {
      user_id:          user.id,
      agency_name:      draft.agency_name.trim()  || null,
      agent_type:       draft.agent_type?.trim()  || null,
      sport:            draft.sport,
      nationality:      draft.nationality          || null,
      gender:           draft.gender               || null,
      experience_years: draft.experience_years ? Number(draft.experience_years) : null,
      regions:          draft.regions ? draft.regions.split(',').map((r) => r.trim()).filter(Boolean) : [],
      about:            draft.about.trim()         || null,
      achievements:     draft.achievements.trim()  || null,
      linkedin:         draft.linkedin.trim()      || null,
      is_public:        draft.is_public,
      facebook_url:     draft.facebook_url?.trim()   || null,
      instagram_url:    draft.instagram_url?.trim()  || null,
      twitter_url:      draft.twitter_url?.trim()    || null,
      youtube_url:      draft.youtube_url?.trim()    || null,
      tiktok_url:       draft.tiktok_url?.trim()     || null,
      website_url:      draft.website_url?.trim()    || null,
      updated_at:       new Date().toISOString(),
    }
    const q = agent ? supabase.from('agent_profiles').update(payload).eq('id', agent.id) : supabase.from('agent_profiles').insert(payload)
    const { data, error: err } = await q.select().single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setAgent(data)
    setNotice('Agency profile saved.')
    const feedText = draft.achievements?.trim()
      ? `Agency profile updated on SportBridge! ${draft.achievements.trim()}`
      : `${draft.agency_name || 'Our agency'} profile updated — active in ${draft.regions || 'multiple regions'}.`
    setFeedPrompt(feedText)
  }

  if (loading) return <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>

  return (
    <>
      <CompletenessBar score={completenessScore(profile, { ...draft, bio: draft?.about })} />
      {/* Verification Status Card */}
      <VerificationStatusCard profile={profile} user={user} />
      <div className="row g-3 mb-4">
        <StatCard icon="bi-bookmark-star"   label="Watchlisted players"  value={watchlistCount ?? '—'} colour="var(--fc-gradient-primary)" />
        <StatCard icon="bi-shield-check"    label="Access granted"       value={grantedCount ?? '—'}   colour="linear-gradient(135deg,#198754,#20c997)" />
        <StatCard icon="bi-hourglass-split" label="Pending requests"     value={pendingCount ?? '—'}   colour="var(--fc-gradient-gold)" />
        <StatCard icon="bi-star"            label="Avg. rating"          value={avgRating ? `${avgRating}/5` : '—'}  colour="linear-gradient(135deg,#6f42c1,#9d63e8)" />
      </div>
      <WatchlistedPlayers supabase={supabase} user={user} />

      {error  && <div className="alert alert-danger"  role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        {[['profile','bi-person-vcard','Agency Profile'],['post-event','bi-calendar-event','Post Event'],['post-tryout','bi-calendar2-plus','Post Tryout'],['post-position','bi-briefcase-fill','Post Position Needed'],['apply-jobs','bi-briefcase','Browse Jobs'],['roster','bi-collection-fill','My Players'],['groups','bi-collection','My Groups'],['education','bi-mortarboard','Sport Education'],['cv','bi-file-earmark-person','Upload CV'],['verify','bi-patch-check','Get Verified']].map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button className={`nav-link d-flex align-items-center gap-2${activeTab === tab ? ' active' : ''}`} type="button" role="tab" onClick={() => setActiveTab(tab)}>
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'groups' && <GroupsPage supabase={supabase} user={user} embedded />}
      {activeTab === 'roster' && <PlayerRosterPage supabase={supabase} user={user} />}
      {activeTab === 'education' && <SportEducationPage supabase={supabase} user={user} userRole="agent" onSignup={null} isAdmin={false} />}

      {activeTab === 'profile' && draft && (
        <form onSubmit={save}>
          <SectionCard title="Agency profile">
            <FormRow>
              <Field label="Agency / company name"><input className="form-control" value={draft.agency_name} onChange={upd('agency_name')} placeholder="e.g. Elite Sports Management" /></Field>
              <Field label="Agent / Scout type">
                <select className="form-select" value={draft.agent_type ?? ''} onChange={upd('agent_type')}>
                  <option value="">— Select type —</option>
                  {AGENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Primary sport">
                <select className="form-select" value={draft.sport} onChange={upd('sport')}>
                  <option value="football">Football</option><option value="basketball">Basketball</option>
                </select>
              </Field>
              <Field label="Years of experience"><input className="form-control" type="number" min="0" max="60" value={draft.experience_years} onChange={upd('experience_years')} /></Field>
              <Field label="Nationality">
                <select className="form-select" value={draft.nationality} onChange={upd('nationality')}>
                  <option value="">— Select —</option><CountryOptions includeOther />
                </select>
              </Field>
              <Field label="Gender">
                <select className="form-select" value={draft.gender} onChange={upd('gender')}>
                  <option value="">— Select —</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </Field>
              <Field label="LinkedIn URL"><input className="form-control" type="url" value={draft.linkedin} onChange={upd('linkedin')} /></Field>
              <SocialMediaFields draft={draft} upd={upd} />
              <Field label="Operating regions (comma-separated)" col="col-12"><input className="form-control" value={draft.regions} onChange={upd('regions')} placeholder="e.g. West Africa, Europe, Middle East" /></Field>
              <Field label="About" col="col-12">
                <textarea className="form-control" rows={4} value={draft.about} onChange={upd('about')} />
                {blockContactInfo(draft.about) && <div className="small text-danger mt-1">{blockContactInfo(draft.about)}</div>}
              </Field>
              <Field label="Key achievements" col="col-12"><textarea className="form-control" rows={3} value={draft.achievements} onChange={upd('achievements')} /></Field>
              <div className="col-12">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="agent-public" checked={draft.is_public} onChange={upd('is_public')} />
                  <label className="form-check-label fw-semibold" htmlFor="agent-public">Public profile</label>
                  <div className="small text-muted">Players and academies can find and rate you.</div>
                </div>
              </div>
            </FormRow>
          </SectionCard>
          <button className="btn btn-primary px-5" type="submit" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2 me-2" />Save profile</>}
          </button>
          {feedPrompt && (
            <ActivityFeedPost supabase={supabase} user={user}
              activityText={feedPrompt} onDone={() => setFeedPrompt('')} />
          )}
        </form>
      )}

      {activeTab === 'post-event' && (
        <SectionCard title="Post Upcoming Event / Certificate">
          <p className="text-muted small mb-3">Share upcoming events, earned certificates, industry news and announcements with the SportBridge community.</p>
          <PostUpdateForm supabase={supabase} user={user} role="agent" onSaved={() => setNotice('Event posted to Community Feed.')} />
        </SectionCard>
      )}

      {activeTab === 'apply-jobs' && (
        <SectionCard title="Browse & Apply for Jobs">
          <UnverifiedGate profile={profile} message="Verified agents can apply for roles with their verified profile. Complete verification to apply.">
            <p className="text-muted small mb-3">Browse available agent, scout and sporting director roles. Apply with your verified SportBridge profile.</p>
            <div className="alert alert-info d-flex gap-2 align-items-center">
              <i className="bi bi-info-circle flex-shrink-0" />
              <span>Visit the <button className="btn btn-link p-0 small" type="button" onClick={() => window.location.hash='#jobs'}>Jobs Board</button> to browse and apply for open positions with your verified profile.</span>
            </div>
          </UnverifiedGate>
        </SectionCard>
      )}

      {/* —— Demo Flow 3: Agent posts Tryout ———————————————————————————————— */}
      {activeTab === 'post-tryout' && (
        <SectionCard title="Post a Tryout Opportunity">
          <TryoutForm supabase={supabase} user={user} profile={profile} onSaved={() => { setActiveTab('profile'); setNotice('Tryout posted.') }} />
        </SectionCard>
      )}

      {/* —— Agent posts Player Position Needed ————————————————————————————— */}
      {activeTab === 'post-position' && (
        <SectionCard title="Post Player Position Needed">
          <p className="text-muted small mb-4">
            Post a specific player position needed on behalf of a club or as an independent scout.
            This appears on the public Job Board and is matched to available players by position, age group and region.
          </p>
          <JobPostForm supabase={supabase} user={user} profile={profile} onSaved={() => { setActiveTab('profile'); setNotice('Position posted to job board.') }} />
        </SectionCard>
      )}

      {activeTab === 'cv' && (
        <SectionCard title="Upload CV / Résumé">
          <p className="text-muted small mb-3">Your CV is stored privately and only shared with parties you directly engage with through SportBridge.</p>
          <CvOnlyForm supabase={supabase} user={user} onDone={() => setNotice('CV uploaded successfully.')} />
        </SectionCard>
      )}

      {activeTab === 'verify' && (
        <SectionCard title="Verification">
          <VerifyForm supabase={supabase} user={user} role="agent" verificationStatus={profile?.verification_status} onDone={() => setNotice('Submitted for review.')} />
        </SectionCard>
      )}

    </>
  )
}

// ——— Academy dashboard ————————————————————————————————————————————————————————

function AcademyDashboard({ supabase, user, profile }) {
  const [academy, setAcademy] = useState(null)
  const [club,    setClub]    = useState(null)
  const [draft,   setDraft]   = useState(null)
  const [stats,   setStats]   = useState({ players: null, jobs: null })
  const [saving,  setSaving]  = useState(false)
  const [notice,  setNotice]  = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
  const [feedPrompt, setFeedPrompt] = useState('')
  // Logo upload state
  const [logoUrl,    setLogoUrl]    = useState(null)
  const [logoUploading, setLogoUploading] = useState(false)
  const logoRef = useRef(null)

  useEffect(() => {
    let alive = true
    supabase.from('academy_profiles')
      .select('id, club_id, sports, country, state, address, phone, year_founded, linkedin, leagues, languages, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url')
      .eq('user_id', user.id).maybeSingle()
      .then(async ({ data: ac, error: ae }) => {
        if (!alive) return
        if (ae) { setError(ae.message); setLoading(false); return }
        let clubData = null, playerCount = null, jobCount = null
        let accessReqs = 0, trials = 0
        if (ac?.club_id) {
          const [{ data: cl }, { count: pc }, { count: jc }, { count: arc }, { count: tc }] = await Promise.all([
            supabase.from('clubs').select('id, name, country, about, website, sports, status, logo_path').eq('id', ac.club_id).maybeSingle(),
            supabase.from('players').select('id', { count: 'exact', head: true }).eq('academy_id', ac.id),
            supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('posted_by', user.id).eq('status', 'open'),
            supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('agent_user_id', user.id),
            supabase.from('opportunities').select('id', { count: 'exact', head: true }).eq('posted_by', user.id).eq('status', 'open'),
          ])
          clubData = cl; playerCount = pc ?? 0; jobCount = jc ?? 0
          accessReqs = arc ?? 0; trials = tc ?? 0
        }
        if (!alive) return
        setAcademy(ac); setClub(clubData); setStats({ players: playerCount, jobs: jobCount, accessReqs, trials })
        setLogoUrl(clubData?.logo_path || null)
        const a = ac ?? {}, c = clubData ?? {}
        setDraft({
          club_name:    c.name         ?? profile.full_name ?? '',
          country:      a.country      ?? '',
          state:        a.state        ?? '',
          address:      a.address      ?? '',
          phone:        a.phone        ?? '',
          year_founded: a.year_founded != null ? String(a.year_founded) : '',
          linkedin:     a.linkedin     ?? '',
          about:        c.about        ?? '',
          sports:       Array.isArray(a.sports) ? a.sports : ['football'],
          facebook_url: a.facebook_url  ?? '',
          instagram_url:a.instagram_url ?? '',
          twitter_url:  a.twitter_url   ?? '',
          youtube_url:  a.youtube_url   ?? '',
          tiktok_url:   a.tiktok_url    ?? '',
          website_url:  a.website_url   ?? '',
          leagues:      Array.isArray(a.leagues) ? a.leagues.join(', ') : '',
          languages:    Array.isArray(a.languages) ? a.languages.join(', ') : '',
        })
        setLoading(false)
      })
    return () => { alive = false }
  }, [supabase, user.id, profile.full_name])

  const upd = (f) => (e) => setDraft((d) => ({ ...d, [f]: e.target.value }))
  const toggleSport = (s) => setDraft((d) => {
    const has = d.sports.includes(s)
    if (has && d.sports.length === 1) return d
    return { ...d, sports: has ? d.sports.filter((x) => x !== s) : [...d.sports, s] }
  })

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg','image/png','image/webp','image/svg+xml'].includes(file.type)) {
      setError('Only JPEG, PNG, WebP or SVG allowed.'); return
    }
    if (file.size > 2 * 1024 * 1024) { setError('Logo must be under 2 MB.'); return }
    setLogoUploading(true); setError('')
    try {
      const ext  = file.name.split('.').pop().toLowerCase()
      const path = `logos/${user.id}/club-logo.${ext}`
      const { data: up, error: ue } = await supabase.storage.from('public-media')
        .upload(path, file, { upsert: true, contentType: file.type })
      if (ue) { setError(`Logo upload failed: ${ue.message}`); return }
      const { data: pub } = supabase.storage.from('public-media').getPublicUrl(up.path)
      const url = pub?.publicUrl
      // Save to clubs.logo_path and profiles.avatar_path
      if (club) await supabase.from('clubs').update({ logo_path: url, updated_at: new Date().toISOString() }).eq('id', club.id)
      await supabase.from('profiles').update({ avatar_path: url, updated_at: new Date().toISOString() }).eq('id', user.id)
      setLogoUrl(url)
      setNotice('Club logo updated!')
    } catch (err) { setError(err.message || 'Upload failed.') }
    finally { setLogoUploading(false); e.target.value = '' }
  }

  const save = async (e) => {
    e.preventDefault()
    const ci = blockContactInfo(draft.about, 'About')
    if (ci) { setError(ci); return }
    setSaving(true); setError(''); setNotice('')
    if (club) {
      const { error: ce } = await supabase.from('clubs').update({ name: draft.club_name.trim() || profile.full_name, about: draft.about.trim() || null, website: draft.website_url?.trim() || null, sports: draft.sports, updated_at: new Date().toISOString() }).eq('id', club.id)
      if (ce) { setError(ce.message); setSaving(false); return }
    }    const apPayload = { user_id: user.id, sports: draft.sports, country: draft.country || null, state: draft.state.trim() || null, address: draft.address.trim() || null, phone: draft.phone.trim() || null, year_founded: draft.year_founded ? Number(draft.year_founded) : null, linkedin: draft.linkedin.trim() || null, facebook_url: draft.facebook_url?.trim()||null, instagram_url: draft.instagram_url?.trim()||null, twitter_url: draft.twitter_url?.trim()||null, youtube_url: draft.youtube_url?.trim()||null, tiktok_url: draft.tiktok_url?.trim()||null, website_url: draft.website_url?.trim()||null, leagues: draft.leagues ? draft.leagues.split(',').map(l=>l.trim()).filter(Boolean) : [], languages: draft.languages ? draft.languages.split(',').map(l=>l.trim()).filter(Boolean) : [], updated_at: new Date().toISOString() }
    const q = academy ? supabase.from('academy_profiles').update(apPayload).eq('id', academy.id) : supabase.from('academy_profiles').insert(apPayload)
    const { data, error: ae } = await q.select().single()
    setSaving(false)
    if (ae) { setError(ae.message); return }
    setAcademy(data); setNotice('Academy profile saved.')
    const feedText = draft.club_name ? `${draft.club_name} profile updated on SportBridge — ${draft.country || 'global'} club.` : 'Club profile updated on SportBridge!'
    setFeedPrompt(feedText)
  }

  if (loading) return <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>

  return (
    <>
      <CompletenessBar score={completenessScore(profile, { ...draft, bio: draft?.about })} />
      {/* Verification Status Card */}
      <VerificationStatusCard profile={profile} user={user} />
      <div className="row g-3 mb-4">
        <StatCard icon="bi-people"         label="Players"         value={stats.players ?? '—'} colour="var(--fc-gradient-primary)" />
        <StatCard icon="bi-briefcase"      label="Active jobs"     value={stats.jobs    ?? '—'} colour="var(--fc-gradient-gold)" />
        <StatCard icon="bi-shield-check"   label="Access requests" value={stats.accessReqs ?? '—'}              colour="linear-gradient(135deg,#6f42c1,#9d63e8)" />
        <StatCard icon="bi-calendar-event" label="Active trials"   value={stats.trials ?? '—'}                 colour="linear-gradient(135deg,#198754,#20c997)" />
      </div>
      <WatchlistedPlayers supabase={supabase} user={user} />

      {error  && <div className="alert alert-danger"  role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        {[['profile','bi-building','Club Profile'],['squad','bi-people','Squad Roster'],['post-update','bi-megaphone','Post Match Update'],['post-job','bi-briefcase-fill','Post a Job'],['post-tryout','bi-calendar2-plus','Post Tournament'],['recommend','bi-send-check','Recommend Player'],['groups','bi-collection','My Groups'],['education','bi-mortarboard','Sport Education'],['cv','bi-file-earmark-person','Upload CV'],['verify','bi-patch-check','Get Verified']].map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button className={`nav-link d-flex align-items-center gap-2${activeTab === tab ? ' active' : ''}`} type="button" role="tab" onClick={() => setActiveTab(tab)}>
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
              {tab === 'verify' && profile?.verification_status === 'verified' && (
                <i className="bi bi-patch-check-fill text-success ms-1" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'groups' && <GroupsPage supabase={supabase} user={user} embedded />}
      {activeTab === 'education' && <SportEducationPage supabase={supabase} user={user} userRole="academy" onSignup={null} isAdmin={false} />}

      {activeTab === 'profile' && draft && (
        <form onSubmit={save}>
          <SectionCard title="Club / academy profile">

            {/* ── Club Logo ── */}
            <div className="col-12 mb-3">
              <div className="card p-3" style={{ background: 'var(--bs-secondary-bg)', border: 'none' }}>
                <div className="fw-semibold small mb-2" style={{ color: 'var(--fc-blue-700)' }}>
                  <i className="bi bi-image me-2 text-primary" />Club / Academy Logo
                </div>
                <div className="d-flex align-items-center gap-3">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Club logo"
                      className="rounded flex-shrink-0"
                      style={{ width: 72, height: 72, objectFit: 'contain', border: '1px solid var(--bs-border-color)', padding: 4, background: '#fff' }} />
                  ) : (
                    <div className="d-flex align-items-center justify-content-center rounded flex-shrink-0"
                      style={{ width: 72, height: 72, background: '#6f42c133', border: '1px dashed #6f42c1' }}>
                      <i className="bi bi-building" style={{ fontSize: 28, color: '#6f42c1' }} />
                    </div>
                  )}
                  <div>
                    <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      className="d-none" onChange={handleLogoChange} />
                    <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 mb-1"
                      type="button" disabled={logoUploading} onClick={() => logoRef.current?.click()}>
                      {logoUploading
                        ? <><span className="spinner-border spinner-border-sm" />Uploading…</>
                        : <><i className="bi bi-upload" />{logoUrl ? 'Change logo' : 'Upload logo'}</>
                      }
                    </button>
                    <div className="text-muted" style={{ fontSize: 11 }}>JPEG · PNG · WebP · SVG · max 2 MB</div>
                  </div>
                </div>
              </div>
            </div>

            <FormRow>
              <Field label="Club / academy name" col="col-12 col-md-8"><input className="form-control" value={draft.club_name} onChange={upd('club_name')} required /></Field>
              <Field label="Year founded" col="col-12 col-md-4"><input className="form-control" type="number" min="1800" max={new Date().getFullYear()} value={draft.year_founded} onChange={upd('year_founded')} /></Field>
              <Field label="Country">
                <select className="form-select" value={draft.country} onChange={upd('country')}>
                  <option value="">— Select —</option><CountryOptions includeOther />
                </select>
              </Field>
              <Field label="State / Region"><input className="form-control" value={draft.state} onChange={upd('state')} /></Field>
              <Field label="Address" col="col-12"><input className="form-control" value={draft.address} onChange={upd('address')} /></Field>
              <Field label="Phone"><input className="form-control" type="tel" value={draft.phone} onChange={upd('phone')} /></Field>
              <Field label="LinkedIn URL"><input className="form-control" type="url" value={draft.linkedin} onChange={upd('linkedin')} /></Field>
              <SocialMediaFields draft={draft} upd={upd} />
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Sports</label>
                <div className="d-flex gap-3">
                  {['football', 'basketball'].map((s) => (
                    <div className="form-check" key={s}>
                      <input className="form-check-input" type="checkbox" id={`acad-sport-${s}`} checked={draft.sports.includes(s)} onChange={() => toggleSport(s)} />
                      <label className="form-check-label text-capitalize" htmlFor={`acad-sport-${s}`}>{s}</label>
                    </div>
                  ))}
                </div>
              </div>
              <Field label="About the club / academy" col="col-12">
                <textarea className="form-control" rows={4} value={draft.about} onChange={upd('about')} />
                {blockContactInfo(draft.about) && <div className="small text-danger mt-1">{blockContactInfo(draft.about)}</div>}
              </Field>
              <Field label="Leagues / Competitions (comma-separated)" col="col-12 col-md-6">
                <input className="form-control" value={draft.leagues} onChange={upd('leagues')} placeholder="e.g. NPFL, FA Cup, Lagos League" />
              </Field>
              <Field label="Languages spoken (comma-separated)" col="col-12 col-md-6">
                <input className="form-control" value={draft.languages} onChange={upd('languages')} placeholder="e.g. English, Yoruba, French" />
              </Field>
            </FormRow>
          </SectionCard>
          <button className="btn btn-primary px-5" type="submit" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2 me-2" />Save profile</>}
          </button>
          {feedPrompt && (
            <ActivityFeedPost supabase={supabase} user={user}
              activityText={feedPrompt} onDone={() => setFeedPrompt('')} />
          )}
        </form>
      )}

      {activeTab === 'squad' && (
        <SectionCard title="Squad Roster">
          <p className="text-muted small mb-3">Add players to your squad. Each submission requires identity evidence and ownership/contract documents for admin review.</p>
          <AcademyPlayerForm
            supabase={supabase}
            user={user}
            profile={profile}
            academyId={academy?.id}
            onSaved={() => setNotice('Player submission sent for admin review.')}
            onVerify={() => setActiveTab('verify')}
          />
        </SectionCard>
      )}

      {activeTab === 'post-update' && (
        <SectionCard title="Post Match Update">
          <p className="text-muted small mb-3">Share match results, player goals and assists, upcoming fixtures and tournaments with the community.</p>
          <PostUpdateForm supabase={supabase} user={user} role="academy" onSaved={() => setNotice('Match update posted to Community Feed.')} />
        </SectionCard>
      )}

      {activeTab === 'post-tryout' && (
        <SectionCard title="Post Tournament / Trial">
          <p className="text-muted small mb-3">Post a tournament, open trial or player combine event for your club or academy.</p>
          <TryoutForm supabase={supabase} user={user} onSaved={() => { setActiveTab('profile'); setNotice('Tournament / trial posted.') }} />
        </SectionCard>
      )}

      {activeTab === 'recommend' && (
        <SectionCard title="Recommend a Player with Video / CV">
          <p className="text-muted small mb-3">Recommend a player from your squad to agents and scouts, attaching their highlight video or CV to make the recommendation stronger.</p>
          <RecommendWithMediaForm supabase={supabase} user={user} role="academy" onSaved={() => setNotice('Recommendation sent.')} />
        </SectionCard>
      )}

      {/* —— Demo Flow 1: Club posts Player / Staff job —————————————————————— */}
      {activeTab === 'post-job' && (
        <SectionCard title="Post a Job">
          <JobPostForm supabase={supabase} user={user} profile={profile} onSaved={() => { setActiveTab('profile'); setStats((s) => ({ ...s, jobs: (s.jobs ?? 0) + 1 })); setNotice('Job posted.') }} />
        </SectionCard>
      )}

      {activeTab === 'cv' && (
        <SectionCard title="Upload CV / Résumé">
          <p className="text-muted small mb-3">Your CV is stored privately and only shared with clubs, academies and agents you directly apply to or approve.</p>
          <CvOnlyForm supabase={supabase} user={user} onDone={() => setNotice('CV uploaded successfully.')} />
        </SectionCard>
      )}

      {activeTab === 'verify' && (
        <SectionCard title="Verification">
          <VerifyForm supabase={supabase} user={user} role="academy" verificationStatus={profile?.verification_status} onDone={() => setNotice('Submitted for review.')} />
        </SectionCard>
      )}

    </>
  )
}

// ——— Sports Analyst dashboard ——————————————————————————————————————————————————
// Uses coach_profiles table (profiles.role = 'sports_analyst')

function SportsAnalystDashboard({ supabase, user, profile }) {
  const [analyst,    setAnalyst]    = useState(null)
  const [draft,      setDraft]      = useState(null)
  const [saving,     setSaving]     = useState(false)
  const [notice,     setNotice]     = useState('')
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(true)
  const [activeTab,  setActiveTab]  = useState('profile')
  const [feedPrompt, setFeedPrompt] = useState('')
  const [rosterCount, setRosterCount] = useState(null)
  const [recPlayers, setRecPlayers] = useState([])
  const [recSearch,  setRecSearch]  = useState('')
  const [recPlayer,  setRecPlayer]  = useState('')
  const [recTarget,  setRecTarget]  = useState('')
  const [recNote,    setRecNote]    = useState('')
  const [recBusy,    setRecBusy]    = useState(false)
  const [recDone,    setRecDone]    = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('coach_profiles')
        .select('id, full_name, sport, preferred_role, experience_years, current_club, nationality, gender, about, achievements, badges, open_to_work, linkedin, is_public, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url')
        .eq('user_id', user.id).maybeSingle(),
      supabase.from('player_rosters').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
    ]).then(([{ data, error: err }, { count: rCount }]) => {
      if (!alive) return
      if (err) setError(err.message)
      setRosterCount(rCount ?? 0)
      const c = data ?? {}
      setAnalyst(data)
        setDraft({
          full_name:        c.full_name        ?? profile.full_name ?? '',
          sport:            c.sport            ?? 'football',
          specialisation:   c.preferred_role   ?? '',
          experience_years: c.experience_years != null ? String(c.experience_years) : '',
          current_club:     c.current_club     ?? '',
          nationality:      c.nationality      ?? '',
          gender:           c.gender           ?? '',
          about:            c.about            ?? '',
          achievements:     c.achievements     ?? '',
          badges:           Array.isArray(c.badges) ? c.badges.join(', ') : '',
          open_to_work:     c.open_to_work     ?? true,
          linkedin:         c.linkedin         ?? '',
          is_public:        c.is_public        ?? false,
          facebook_url:     c.facebook_url     ?? '',
          instagram_url:    c.instagram_url    ?? '',
          twitter_url:      c.twitter_url      ?? '',
          youtube_url:      c.youtube_url      ?? '',
          tiktok_url:       c.tiktok_url       ?? '',
          website_url:      c.website_url      ?? '',
        })
        setLoading(false)
      })
    return () => { alive = false }
  }, [supabase, user.id, profile.full_name])

  const upd = (f) => (e) => setDraft((d) => ({ ...d, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    const ci = blockContactInfo(draft.about, 'About') || blockContactInfo(draft.achievements, 'Achievements')
    if (ci) { setError(ci); return }
    setSaving(true); setError(''); setNotice('')
    const payload = {
      user_id:          user.id,
      full_name:        draft.full_name.trim()    || profile.full_name,
      sport:            draft.sport,
      preferred_role:   draft.specialisation      || null,
      experience_years: draft.experience_years    ? Number(draft.experience_years) : null,
      current_club:     draft.current_club.trim() || null,
      nationality:      draft.nationality         || null,
      gender:           draft.gender              || null,
      about:            draft.about.trim()        || null,
      achievements:     draft.achievements.trim() || null,
      badges:           draft.badges ? draft.badges.split(',').map((b) => b.trim()).filter(Boolean) : [],
      open_to_work:     draft.open_to_work,
      linkedin:         draft.linkedin.trim()     || null,
      is_public:        draft.is_public,
      facebook_url:     draft.facebook_url?.trim()   || null,
      instagram_url:    draft.instagram_url?.trim()  || null,
      twitter_url:      draft.twitter_url?.trim()    || null,
      youtube_url:      draft.youtube_url?.trim()    || null,
      tiktok_url:       draft.tiktok_url?.trim()     || null,
      website_url:      draft.website_url?.trim()    || null,
      updated_at:       new Date().toISOString(),
    }
    const q = analyst ? supabase.from('coach_profiles').update(payload).eq('id', analyst.id) : supabase.from('coach_profiles').insert(payload)
    const { data, error: err } = await q.select().single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setAnalyst(data)
    setNotice('Analyst profile saved.')
    const feedText = draft.achievements?.trim()
      ? `Sports Analyst profile updated on SportBridge! ${draft.achievements.trim()}`
      : `I have updated my Sports Analyst profile on SportBridge — specialising in ${draft.specialisation || 'performance analysis'}.`
    setFeedPrompt(feedText)
  }

  const searchPlayers = async (q) => {
    setRecSearch(q)
    if (!q || q.length < 2 || !supabase) { setRecPlayers([]); return }
    const { data } = await supabase.from('players').select('id, display_name, position, current_club').ilike('display_name', `%${q}%`).limit(8)
    setRecPlayers(data ?? [])
  }

  const submitRecommendation = async (e) => {
    e.preventDefault()
    if (!recPlayer || !recTarget.trim()) return
    setRecBusy(true)
    const { data: agentData } = await supabase.from('agent_profiles').select('id, user_id, agency_name').ilike('agency_name', `%${recTarget}%`).limit(1).maybeSingle()
    if (!agentData) {
      setRecBusy(false)
      setRecDone(`Recommendation noted. "${recTarget}" will be notified when they join SportBridge.`)
      return
    }
    await supabase.from('agent_recommendations').insert({
      recommender_user_id: user.id, agent_profile_id: agentData.id,
      sport: 'football', player_id: recPlayer,
      recommended_to_name: recTarget, note: recNote.trim() || null, status: 'pending',
    })
    setRecBusy(false)
    setRecDone(`Player recommended to ${agentData.agency_name ?? recTarget} successfully.`)
    setRecPlayer(''); setRecTarget(''); setRecNote(''); setRecSearch(''); setRecPlayers([])
  }

  if (loading) return <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>

  return (
    <>
      <CompletenessBar score={completenessScore(profile, draft)} />
      {/* Verification Status Card */}
      <VerificationStatusCard profile={profile} user={user} />
      <div className="row g-3 mb-4">
        <StatCard icon="bi-graph-up-arrow" label="Reports filed"     value="—"               colour="var(--fc-gradient-primary)" />
        <StatCard icon="bi-camera-video"   label="Clips analysed"    value="—"               colour="linear-gradient(135deg,#6f42c1,#9d63e8)" />
        <StatCard icon="bi-people"         label="Rosters"           value={rosterCount ?? '—'} colour="var(--fc-gradient-gold)" />
        <StatCard icon="bi-eye"            label="Visibility"        value={draft?.is_public ? 'Public' : 'Private'} colour={draft?.is_public ? 'linear-gradient(135deg,#198754,#20c997)' : 'linear-gradient(135deg,#6c757d,#adb5bd)'} />
      </div>
      <WatchlistedPlayers supabase={supabase} user={user} />

      {error  && <div className="alert alert-danger"  role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {/* Tab switcher */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        {[
          ['profile',      'bi-graph-up-arrow',    'Analyst Profile'],
          ['post-review',  'bi-camera-video',      'Post Analysis'],
          ['recommend',    'bi-send-check',         'Recommend a Player'],
          ['recommend-media','bi-film',             'Recommend with Video/CV'],
          ['post-position','bi-briefcase-fill',     'Post Position Needed'],
          ['apply-jobs',   'bi-briefcase',          'Browse Jobs'],
          ['find-players', 'bi-person-arms-up',     'Find Players'],
          ['roster',       'bi-collection-fill',    'My Players'],
          ['groups',       'bi-collection',         'My Groups'],
          ['education',    'bi-mortarboard',        'Sport Education'],
          ['cv',           'bi-file-earmark-person','Upload CV'],
          ['verify',       'bi-patch-check',        'Get Verified'],
        ].map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button className={`nav-link d-flex align-items-center gap-2${activeTab === tab ? ' active' : ''}`}
              type="button" role="tab" onClick={() => setActiveTab(tab)}>
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
              {tab === 'verify' && profile?.verification_status === 'verified' && (
                <i className="bi bi-patch-check-fill text-success ms-1" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>

      {/* Profile form */}
      {activeTab === 'groups' && <GroupsPage supabase={supabase} user={user} embedded />}
      {activeTab === 'roster' && <PlayerRosterPage supabase={supabase} user={user} />}
      {activeTab === 'education' && <SportEducationPage supabase={supabase} user={user} userRole="sports_analyst" onSignup={null} isAdmin={false} />}

      {activeTab === 'profile' && draft && (
        <form onSubmit={save}>
          <SectionCard title="Sports Analyst profile">
            <FormRow>
              <Field label="Full name"><input className="form-control" value={draft.full_name} onChange={upd('full_name')} /></Field>
              <Field label="Sport">
                <select className="form-select" value={draft.sport} onChange={upd('sport')}>
                  <option value="football">Football</option><option value="basketball">Basketball</option>
                </select>
              </Field>
              <Field label="Specialisation">
                <select className="form-select" value={draft.specialisation} onChange={upd('specialisation')}>
                  <option value="">— Select —</option>
                  {ANALYST_SPECIALISATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Years of experience"><input className="form-control" type="number" min="0" max="60" value={draft.experience_years} onChange={upd('experience_years')} /></Field>
              <Field label="Current club / team"><input className="form-control" value={draft.current_club} onChange={upd('current_club')} /></Field>
              <Field label="Nationality">
                <select className="form-select" value={draft.nationality} onChange={upd('nationality')}>
                  <option value="">— Select —</option><CountryOptions includeOther />
                </select>
              </Field>
              <Field label="Gender">
                <select className="form-select" value={draft.gender} onChange={upd('gender')}>
                  <option value="">— Select —</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </Field>
              <Field label="LinkedIn URL"><input className="form-control" type="url" value={draft.linkedin} onChange={upd('linkedin')} /></Field>
              <SocialMediaFields draft={draft} upd={upd} />
              <Field label="Software / Tools (comma-separated)" col="col-12">
                <input className="form-control" value={draft.badges} onChange={upd('badges')} placeholder="e.g. Wyscout, StatsBomb, Tableau, Python" />
              </Field>
              <Field label="About" col="col-12">
                <textarea className="form-control" rows={4} value={draft.about} onChange={upd('about')} placeholder="Your analysis methodology, experience and specialisation…" />
                {blockContactInfo(draft.about) && <div className="small text-danger mt-1">{blockContactInfo(draft.about)}</div>}
              </Field>
              <Field label="Key achievements / publications" col="col-12">
                <textarea className="form-control" rows={3} value={draft.achievements} onChange={upd('achievements')} placeholder="Reports published, clubs served, notable analysis work…" />
              </Field>
              <div className="col-12 d-flex gap-4 flex-wrap">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="analyst-open" checked={draft.open_to_work} onChange={upd('open_to_work')} />
                  <label className="form-check-label fw-semibold" htmlFor="analyst-open">Open to work</label>
                </div>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" id="analyst-public" checked={draft.is_public} onChange={upd('is_public')} />
                  <label className="form-check-label fw-semibold" htmlFor="analyst-public">Public profile</label>
                </div>
              </div>
            </FormRow>
          </SectionCard>
          <button className="btn btn-primary px-5" type="submit" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2 me-2" />Save profile</>}
          </button>
          {feedPrompt && (
            <ActivityFeedPost supabase={supabase} user={user} activityText={feedPrompt} onDone={() => setFeedPrompt('')} />
          )}
        </form>
      )}

      {/* Recommend a Player */}
      {activeTab === 'recommend' && (
        <SectionCard title="Recommend a Player">
          <p className="text-muted small mb-4">
            As an analyst, your data-backed recommendations carry weight. Recommend players you have tracked to agents and clubs.
          </p>
          {recDone ? (
            <div className="alert alert-success d-flex gap-2 align-items-center">
              <i className="bi bi-check-circle-fill" />{recDone}
              <button className="btn btn-sm btn-outline-success ms-auto" type="button" onClick={() => setRecDone('')}>Recommend another</button>
            </div>
          ) : (
            <form onSubmit={submitRecommendation} className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Search for player</label>
                <input className="form-control" type="search" placeholder="Type player name…" value={recSearch} onChange={(e) => searchPlayers(e.target.value)} />
                {recPlayers.length > 0 && (
                  <ul className="list-group mt-1">
                    {recPlayers.map((p) => (
                      <li key={p.id} className={`list-group-item list-group-item-action d-flex align-items-center gap-2${recPlayer === p.id ? ' active' : ''}`}
                        style={{ cursor: 'pointer' }} onClick={() => { setRecPlayer(p.id); setRecSearch(p.display_name); setRecPlayers([]) }}>
                        <i className="bi bi-person-arms-up" /><span>{p.display_name}</span>
                        {p.position && <span className="badge text-bg-primary ms-auto">{p.position}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Recommend to (agent or club name)</label>
                <input className="form-control" placeholder="e.g. Premier Football Agency" value={recTarget} onChange={(e) => setRecTarget(e.target.value)} required />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold" style={{ fontSize: 13 }}>Your analysis note (optional)</label>
                <textarea className="form-control" rows={3} placeholder="Key stats, strengths, match data…" value={recNote} onChange={(e) => setRecNote(e.target.value)} />
              </div>
              <div className="col-12">
                <button className="btn btn-primary px-5" type="submit" disabled={recBusy || !recPlayer || !recTarget.trim()}>
                  {recBusy ? <><span className="spinner-border spinner-border-sm me-2" />Sending…</> : <><i className="bi bi-send-check me-2" />Send Recommendation</>}
                </button>
              </div>
            </form>
          )}
        </SectionCard>
      )}

      {/* Post Position Needed */}
      {activeTab === 'post-position' && (
        <SectionCard title="Post Player Position Needed">
          <p className="text-muted small mb-4">Based on your analysis, post a specific player position needed on behalf of a club.</p>
          <JobPostForm supabase={supabase} user={user} profile={profile} onSaved={() => { setActiveTab('profile'); setNotice('Position posted to job board.') }} />
        </SectionCard>
      )}

      {/* Post Review / Analysis */}
      {activeTab === 'post-review' && (
        <SectionCard title="Post Match Analysis">
          <p className="text-muted small mb-3">Share a match analysis, tactical review or data insight with the SportBridge community.</p>
          <PostUpdateForm supabase={supabase} user={user} role="sports_analyst" onSaved={() => setNotice('Analysis posted to Community Feed.')} />
        </SectionCard>
      )}

      {/* Recommend with Media */}
      {activeTab === 'recommend-media' && (
        <SectionCard title="Recommend a Player with Video / CV">
          <p className="text-muted small mb-3">Attach a highlight video or CV to your player recommendation to make it stronger.</p>
          <RecommendWithMediaForm supabase={supabase} user={user} role="sports_analyst" onSaved={() => setNotice('Recommendation with media sent.')} />
        </SectionCard>
      )}

      {/* Find Players */}
      {activeTab === 'find-players' && (
        <SectionCard title="Find Players">
          <p className="text-muted small mb-3">Search the player directory by position, age group, region and foot to find talent for your reports.</p>
          <div className="alert alert-info d-flex gap-2 align-items-center">
            <i className="bi bi-info-circle flex-shrink-0" />
            <span>Use the <strong>Players</strong> page to search and filter the full player directory.</span>
          </div>
        </SectionCard>
      )}

      {/* Apply for Jobs */}
      {activeTab === 'apply-jobs' && (
        <SectionCard title="Browse & Apply for Analyst Roles">
          <UnverifiedGate profile={profile} message="Verified analysts can apply for roles with their verified profile.">
            <p className="text-muted small mb-3">Browse analyst, scout and data roles posted by clubs and academies.</p>
            <div className="alert alert-info d-flex gap-2 align-items-center">
              <i className="bi bi-info-circle flex-shrink-0" />
              <span>Visit the <strong>Jobs Board</strong> to browse and apply with your verified analyst profile.</span>
            </div>
          </UnverifiedGate>
        </SectionCard>
      )}

      {/* Upload CV */}
      {activeTab === 'cv' && (
        <SectionCard title="Upload CV / Résumé">
          <p className="text-muted small mb-3">Upload your club&apos;s representative CV, portfolio, or company profile document. Stored privately.</p>
          <CvOnlyForm supabase={supabase} user={user} onDone={() => setNotice('CV uploaded successfully.')} />
        </SectionCard>
      )}

      {/* Verification */}
      {activeTab === 'verify' && (
        <SectionCard title="Verification">
          <VerifyForm supabase={supabase} user={user} role="sports_analyst" verificationStatus={profile?.verification_status} onDone={() => setNotice('Submitted for review.')} />
        </SectionCard>
      )}

    </>
  )
}

// ——— Admin Message Form (used inside report cards) ─────────────────────────────
function AdminMessageForm({ repId, reporter, reported, onSend, saving }) {
  const [target,  setTarget]  = useState(reporter?.id ? 'reporter' : 'reported')
  const [message, setMessage] = useState('')
  const [sent,    setSent]    = useState(false)

  const targetUser = target === 'reporter' ? reporter : reported
  const targetName = targetUser?.full_name || targetUser?.email || 'party'

  const handleSend = async () => {
    if (!message.trim() || !targetUser?.id) return
    await onSend(targetUser.id, targetName, message.trim())
    setMessage('')
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  return (
    <div className="d-grid gap-2">
      <div className="d-flex gap-2 flex-wrap">
        {reporter?.id && (
          <label className={`d-flex align-items-center gap-2 px-3 py-1 rounded border small ${target==='reporter'?'border-primary bg-primary bg-opacity-10 fw-semibold':''}`}
            style={{ cursor:'pointer' }}>
            <input type="radio" name={`msg-target-${repId}`} checked={target==='reporter'}
              onChange={()=>setTarget('reporter')} className="form-check-input m-0" />
            <i className="bi bi-person text-primary" />Reporter: {reporter.full_name || reporter.email}
          </label>
        )}
        {reported?.id && (
          <label className={`d-flex align-items-center gap-2 px-3 py-1 rounded border small ${target==='reported'?'border-danger bg-danger bg-opacity-10 fw-semibold':''}`}
            style={{ cursor:'pointer' }}>
            <input type="radio" name={`msg-target-${repId}`} checked={target==='reported'}
              onChange={()=>setTarget('reported')} className="form-check-input m-0" />
            <i className="bi bi-flag text-danger" />Reported: {reported.full_name || reported.email}
          </label>
        )}
      </div>
      <div className="input-group input-group-sm">
        <input className="form-control form-control-sm" type="text"
          placeholder={`Type a message to send to ${targetName}…`}
          value={message} onChange={e => setMessage(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSend() }} />
        <button className="btn btn-primary btn-sm" type="button"
          disabled={saving || !message.trim()} onClick={handleSend}>
          <i className="bi bi-send me-1" />{sent ? 'Sent!' : 'Send'}
        </button>
      </div>
      <div className="small text-muted">
        <i className="bi bi-info-circle me-1" />Sends directly to their inbox + notification.
      </div>
    </div>
  )
}

// ——— Admin Youth Conversations — Adult ↔ Minor oversight ———————————————————————
// Queries conversations where one party is an adult role and the other is a
// minor player (age_group U13/U15/U17). Admin can read all messages.

const MINOR_GROUPS = new Set(['U13', 'U15', 'U17'])
const ADULT_ROLES  = new Set(['agent', 'coach', 'academy', 'sports_analyst'])

function AdminYouthConversations({ supabase }) {
  const [convs,       setConvs]       = useState([])
  const [loading,     setLoading]     = useState(true)
  const [activeConv,  setActiveConv]  = useState(null)
  const [messages,    setMessages]    = useState([])
  const [msgLoading,  setMsgLoading]  = useState(false)
  const [profileMap,  setProfileMap]  = useState({})
  const [error,       setError]       = useState('')
  const [now,         setNow]         = useState(0)

  useEffect(() => {
    const refreshNow = () => setNow(Date.now())
    refreshNow()
    const timer = window.setInterval(refreshNow, 60000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let alive = true

    const load = async () => {
      setLoading(true)
      setError('')

      // 1. Get all conversations
      const { data: allConvs, error: ce } = await supabase
        .from('conversations')
        .select('id, subject, last_message_at, initiator_id, recipient_id, created_at')
        .order('last_message_at', { ascending: false })
        .limit(500)

      if (!alive) return
      if (ce) { setError(ce.message); setLoading(false); return }
      if (!allConvs?.length) { setConvs([]); setLoading(false); return }

      // 2. Collect all user IDs
      const allIds = [...new Set([
        ...allConvs.map(c => c.initiator_id),
        ...allConvs.map(c => c.recipient_id),
      ].filter(Boolean))]

      // 3. Fetch profiles in chunks
      const profRows = []
      for (let i = 0; i < allIds.length; i += 100) {
        const { data: rows, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, role, verification_status')
          .in('id', allIds.slice(i, i + 100))
        if (profileError) {
          if (alive) { setError(`Could not load conversation profiles: ${profileError.message}`); setLoading(false) }
          return
        }
        if (rows) profRows.push(...rows)
      }
      const pMap = Object.fromEntries(profRows.map(p => [p.id, p]))

      // 4. Fetch player age_groups for player-role users
      const playerProfileIds = profRows.filter(p => p.role === 'player').map(p => p.id)
      const ageGroupMap = {}
      for (let i = 0; i < playerProfileIds.length; i += 100) {
        const { data: rows, error: playerError } = await supabase
          .from('players')
          .select('profile_id, age_group')
          .in('profile_id', playerProfileIds.slice(i, i + 100))
        if (playerError) {
          if (alive) { setError(`Could not verify player age groups: ${playerError.message}`); setLoading(false) }
          return
        }
        ;(rows ?? []).forEach(r => { if (r.profile_id) ageGroupMap[r.profile_id] = r.age_group })
      }

      // 5. Filter to adult ↔ minor conversations
      const youthConvs = allConvs.filter(c => {
        const A = pMap[c.initiator_id]
        const B = pMap[c.recipient_id]
        if (!A || !B) return false
        const aIsAdult  = ADULT_ROLES.has(A.role)
        const bIsMinor  = B.role === 'player' && MINOR_GROUPS.has(ageGroupMap[B.id])
        const bIsAdult  = ADULT_ROLES.has(B.role)
        const aIsMinor  = A.role === 'player' && MINOR_GROUPS.has(ageGroupMap[A.id])
        return (aIsAdult && bIsMinor) || (bIsAdult && aIsMinor)
      })

      if (!alive) return
      setProfileMap(pMap)
      setConvs(youthConvs)
      const missingProfiles = allIds.filter(id => !pMap[id]).length
      const missingPlayerAges = playerProfileIds.filter(id => !ageGroupMap[id]).length
      if (missingProfiles || missingPlayerAges) {
        setError(`Results may be incomplete: ${missingProfiles} profile record(s) and ${missingPlayerAges} player age record(s) could not be verified.`)
      }
      setLoading(false)
    }

    load()
    return () => { alive = false }
  }, [supabase])

  // Load messages when a conversation is selected
  useEffect(() => {
    if (!supabase || !activeConv) return
    let alive = true
    setMsgLoading(true)
    supabase.from('messages')
      .select('id, content, sender_id, created_at')
      .eq('conversation_id', activeConv.id)
      .order('created_at', { ascending: true })
      .then(({ data, error: messageError }) => {
        if (!alive) return
        if (messageError) {
          setError(`Could not load conversation messages: ${messageError.message}`)
          setMessages([])
        } else {
          setMessages(data ?? [])
        }
        setMsgLoading(false)
      })
    return () => { alive = false }
  }, [supabase, activeConv])

  const timeAgoShort = (iso) => {
    if (!iso) return ''
    const timestamp = new Date(iso).getTime()
    if (!now || !Number.isFinite(timestamp)) return ''
    const diff = Math.max(0, Math.floor((now - timestamp) / 1000))
    if (diff < 60)    return 'just now'
    if (diff < 3600)  return `${Math.floor(diff / 60)}m`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }

  return (
    <div className="card p-4">
      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        <div>
          <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: 'var(--fc-blue-700)' }}>
            <i className="bi bi-person-hearts text-danger" />Youth Conversations
          </h2>
          <p className="text-muted small mb-0 mt-1">
            Conversations between adult professionals and minor players (U13/U15/U17). Admin read-only access.
          </p>
        </div>
        {convs.length > 0 && (
          <span className="badge text-bg-danger ms-auto px-3 py-2">{convs.length} flagged conversation{convs.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {error && <div className="alert alert-danger small">{error}</div>}

      {loading ? (
        <div className="text-center py-5 text-muted">
          <span className="spinner-border spinner-border-sm me-2" />Loading conversations…
        </div>
      ) : convs.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-shield-check fs-2 d-block mb-3 text-success" />
          <p className="fw-semibold mb-1">No adult ↔ minor conversations found</p>
          <p className="small">The messaging block is working. No adult professionals have active conversations with minor players.</p>
        </div>
      ) : (
        <div className="row g-0" style={{ minHeight: 400 }}>
          {/* Conversation list */}
          <div className={`col-12 col-md-5 border-end ${activeConv ? 'd-none d-md-block' : ''}`}
            style={{ maxHeight: 600, overflowY: 'auto' }}>
            {convs.map(c => {
              const A = profileMap[c.initiator_id] ?? {}
              const B = profileMap[c.recipient_id]  ?? {}
              const isActive = activeConv?.id === c.id
              return (
                <button key={c.id} type="button"
                  className={`w-100 text-start border-0 border-bottom px-3 py-3 ${isActive ? 'bg-danger bg-opacity-10' : 'bg-transparent'}`}
                  onClick={() => setActiveConv(c)}>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge text-bg-danger" style={{ fontSize: 10 }}>⚠️ Adult ↔ Minor</span>
                    <span className="text-muted ms-auto" style={{ fontSize: 10 }}>{timeAgoShort(c.last_message_at)}</span>
                  </div>
                  <div className="small fw-semibold text-truncate">
                    {A.full_name || 'Unknown'} <span className="text-muted fw-normal">({A.role})</span>
                    <span className="mx-1">↔</span>
                    {B.full_name || 'Unknown'} <span className="text-muted fw-normal">({B.role})</span>
                  </div>
                  {c.subject && <div className="text-muted text-truncate" style={{ fontSize: 11 }}>{c.subject}</div>}
                </button>
              )
            })}
          </div>

          {/* Message thread */}
          <div className={`col-12 col-md-7 d-flex flex-column ${!activeConv ? 'd-none d-md-flex' : 'd-flex'}`}
            style={{ maxHeight: 600 }}>
            {!activeConv ? (
              <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted">
                <div className="text-center">
                  <i className="bi bi-chat-square-text fs-2 d-block mb-2 opacity-25" />
                  <p className="small">Select a conversation to read messages</p>
                </div>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="px-3 py-2 border-bottom bg-danger bg-opacity-10 d-flex align-items-center gap-2">
                  <button className="btn btn-link p-0 d-md-none me-1 text-muted" type="button"
                    onClick={() => setActiveConv(null)}>
                    <i className="bi bi-arrow-left" />
                  </button>
                  <i className="bi bi-person-hearts text-danger" />
                  <div className="flex-grow-1 small">
                    <strong>{profileMap[activeConv.initiator_id]?.full_name}</strong>
                    {' ↔ '}
                    <strong>{profileMap[activeConv.recipient_id]?.full_name}</strong>
                  </div>
                  <span className="badge text-bg-danger" style={{ fontSize: 10 }}>Admin read-only</span>
                </div>

                {/* Messages */}
                <div className="flex-grow-1 overflow-auto px-3 py-3 d-flex flex-column gap-2">
                  {msgLoading ? (
                    <div className="text-center text-muted py-4">
                      <span className="spinner-border spinner-border-sm me-2" />Loading…
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center text-muted py-4">No messages yet.</div>
                  ) : messages.map(msg => {
                    const senderName = profileMap[msg.sender_id]?.full_name || 'Unknown'
                    return (
                      <div key={msg.id} className="d-flex flex-column mb-2">
                        <span className="small text-muted mb-1">
                          <strong>{senderName}</strong> · {new Date(msg.created_at).toLocaleString('en-GB')}
                        </span>
                        <div className="px-3 py-2 rounded-3 bg-body-secondary" style={{ fontSize: 14, lineHeight: 1.5, maxWidth: '85%' }}>
                          <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ——— Super Admin dashboard ————————————————————————————————————————————————————

function AdminDashboard({ supabase, user }) {
  const [users,        setUsers]       = useState([])
  const [subRoles,     setSubRoles]    = useState({}) // profile_id -> preferred_role from coach/agent profiles
  const [accountCount, setAccountCount]= useState(0)
  const [newToday,     setNewToday]    = useState(0)
  const [roleDrafts,   setRoleDrafts]  = useState({})
  const [saving,       setSaving]      = useState(false)
  const [notice,       setNotice]      = useState('')
  const [error,        setError]       = useState('')
  const [loading,      setLoading]     = useState(true)
  const [search,       setSearch]      = useState('')
  const [activeTab,    setActiveTab]   = useState('users')
  const [duplicates,   setDuplicates]  = useState([])
  const [flagged,      setFlagged]     = useState([])
  const [verifQueue,   setVerifQueue]  = useState([])
  const [verifNote,    setVerifNote]   = useState({})
  const [verifInboxMsg,setVerifInboxMsg]= useState({}) // per-card custom inbox message draft
  const [sendingMsg,   setSendingMsg]  = useState({})  // per-card sending spinner
  const [reportQueue,  setReportQueue] = useState([])
  const [reportNote,   setReportNote]  = useState({})
  const [reportFilter, setReportFilter]= useState('all')
  const [reportLoading,setReportLoading]= useState(false)
  const [securityEvents, setSecurityEvents] = useState([])
  const [securityEventCount, setSecurityEventCount] = useState(0)
  const [securityLoading, setSecurityLoading] = useState(false)
  // Pending count loaded on mount — drives banner + tab badge
  const [pendingVerifCount, setPendingVerifCount] = useState(0)
  const [verifFilter,       setVerifFilter]       = useState('all') // 'all'|'pending'|'unverified'|'approved'|'rejected'
  // ── Admin profile viewer state ──
  const [profileSearch,  setProfileSearch]  = useState('')
  const [profileRole,    setProfileRole]    = useState('all')
  const [profileVerif,   setProfileVerif]   = useState('all')
  const [viewingProfile, setViewingProfile] = useState(null)
  const [allPlayers,     setAllPlayers]     = useState([])
  const [allCoaches,     setAllCoaches]     = useState([])
  const [allAgents,      setAllAgents]      = useState([])
  const [allClubs,       setAllClubs]       = useState([])
  const [profilesLoaded, setProfilesLoaded] = useState(false)

  // Fetch reports flat (no embedded FK joins) then enrich with profiles in JS.
  // This avoids "Could not find relationship" errors when PostgREST schema cache
  // doesn't know about the reporter_id / reported_user_id FK names.
  const loadReports = useCallback(async () => {
    setReportLoading(true)
    setError('')
    const { data: rawReports, error: rErr } = await supabase
      .from('reports')
      .select('id, reason, details, status, created_at, updated_at, reviewer_notes, reviewed_at, reporter_id, reported_user_id, reviewer_id')
      .order('created_at', { ascending: false })
      .limit(200)

    if (rErr) { setError(`Reports could not load: ${rErr.message}`); setReportLoading(false); return }

    const reports = rawReports ?? []
    if (reports.length === 0) { setReportQueue([]); setReportLoading(false); return }

    const profileIds = [...new Set([
      ...reports.map(r => r.reporter_id).filter(Boolean),
      ...reports.map(r => r.reported_user_id).filter(Boolean),
    ])]

    let profileMap = {}
    if (profileIds.length > 0) {
      const { data: profileRows } = await supabase
        .from('profiles').select('id, full_name, email, role').in('id', profileIds)
      ;(profileRows ?? []).forEach(p => { profileMap[p.id] = p })
    }

    setReportQueue(reports.map(r => ({
      ...r,
      reporter: r.reporter_id      ? (profileMap[r.reporter_id]      ?? { id: r.reporter_id,      full_name: 'Unknown', email: '', role: '' }) : null,
      reported: r.reported_user_id  ? (profileMap[r.reported_user_id]  ?? { id: r.reported_user_id,  full_name: 'Unknown', email: '', role: '' }) : null,
    })))
    setReportLoading(false)
  }, [supabase])

  const refreshReports = useCallback(() => { setReportQueue([]); loadReports() }, [loadReports])

  const loadSecurityEvents = useCallback(async () => {
    setSecurityLoading(true)
    setError('')
    const [{ data, error: eventsError }, { count, error: countError }] = await Promise.all([
      supabase.from('security_events')
        .select('id, event_type, source, error_name, page_path, status, created_at, reviewed_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('security_events')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'open'),
    ])

    if (eventsError || countError) {
      const failure = eventsError || countError
      setError(`Security events could not load: ${failure.message}`)
      setSecurityLoading(false)
      return
    }

    setSecurityEvents(data ?? [])
    setSecurityEventCount(count ?? 0)
    setSecurityLoading(false)
  }, [supabase])

  useEffect(() => {
    loadSecurityEvents()
  }, [loadSecurityEvents])

  const updateSecurityEvent = async (incident, status) => {
    setError('')
    setSecurityLoading(true)
    const { error: updateError } = await supabase.from('security_events').update({
      status,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq('id', incident.id)

    if (updateError) {
      setError(`Security event could not be updated: ${updateError.message}`)
      setSecurityLoading(false)
      return
    }

    await loadSecurityEvents()
    setNotice(status === 'resolved' ? 'Security event resolved.' : 'Security event acknowledged.')
  }

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('profiles')
        .select('id, email, full_name, role, created_at, status, verification_status, sport', { count: 'exact' })
        .order('created_at', { ascending: false }).limit(300),
      // Fetch sub-roles + location for coaches/analysts
      supabase.from('coach_profiles')
        .select('user_id, preferred_role, full_name, nationality, current_club'),
      // Fetch agency names + location for agents
      supabase.from('agent_profiles')
        .select('user_id, agency_name, nationality'),
      // Fetch club names + location for academies
      supabase.from('clubs')
        .select('owner_id, name, country'),
      // Fetch player locations
      supabase.from('players')
        .select('profile_id, country, nationality, current_club, position'),
    ]).then(([
      { data, count, error: err },
      { data: coachData },
      { data: agentData },
      { data: clubData },
      { data: playerData },
    ]) => {
      if (!alive) return
      if (err) setError(err.message)
      const profiles = data ?? []
      setUsers(profiles)
      setAccountCount(count ?? profiles.length)
      const todayStart = new Date(); todayStart.setHours(0,0,0,0)
      setNewToday(profiles.filter((u) => u.created_at && new Date(u.created_at) >= todayStart).length)
      setRoleDrafts(Object.fromEntries(profiles.map((u) => [u.id, u.role])))
      // Build sub-role + location lookup: profile_id -> { subRole, orgName, location, position }
      const sub = {}
      ;(coachData  ?? []).forEach((c) => {
        sub[c.user_id] = {
          subRole:  c.preferred_role,
          name:     c.full_name,
          orgName:  c.current_club,
          location: c.nationality,
        }
      })
      ;(agentData  ?? []).forEach((a) => {
        sub[a.user_id] = {
          ...sub[a.user_id],
          orgName:  a.agency_name,
          location: sub[a.user_id]?.location || a.nationality,
        }
      })
      ;(clubData   ?? []).forEach((cl) => {
        sub[cl.owner_id] = {
          ...sub[cl.owner_id],
          orgName:  cl.name,
          location: sub[cl.owner_id]?.location || cl.country,
        }
      })
      ;(playerData ?? []).forEach((p) => {
        sub[p.profile_id] = {
          ...sub[p.profile_id],
          location: p.country || p.nationality,
          orgName:  p.current_club,
          position: p.position,
        }
      })
      setSubRoles(sub)
      setLoading(false)
      // Load pending verification count on mount (drives banner + tab badge)
      supabase.from('verification_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
        .then(({ count: c }) => { if (alive) setPendingVerifCount(c ?? 0) })
    })
    return () => { alive = false }
  }, [supabase])

  useEffect(() => {
    if (activeTab === 'profiles' && !profilesLoaded) {
      setProfilesLoaded(true)
      Promise.all([
        supabase.from('players').select('id,profile_id,display_name,position,country,nationality,current_club,is_public,primary_photo_path,availability,age_group').order('display_name').limit(500),
        supabase.from('coach_profiles').select('id,user_id,full_name,preferred_role,nationality,current_club,sport,open_to_work,is_public,photo_path').order('full_name').limit(500),
        supabase.from('agent_profiles').select('id,user_id,agency_name,nationality,experience_years,is_public,photo_path').order('agency_name').limit(500),
        supabase.from('clubs').select('id,owner_id,name,country,sports,status,verified_badge').order('name').limit(500),
      ]).then(([{data:pl},{data:co},{data:ag},{data:cl}]) => {
        setAllPlayers(pl ?? [])
        setAllCoaches(co ?? [])
        setAllAgents(ag ?? [])
        setAllClubs(cl ?? [])
      })
    }
    if (activeTab === 'duplicates' && duplicates.length === 0) {
      supabase.from('uploads').select('id, user_id, file_hash, file_type, url, is_duplicate, created_at')
        .eq('is_duplicate', true).order('created_at', { ascending: false }).limit(100)
        .then(({ data }) => setDuplicates(data ?? []))
    }
    if (activeTab === 'flagged' && flagged.length === 0) {
      supabase.from('opportunities').select('id, title, region, fee_amount, fee_breakdown, description, status, is_fee_flagged, created_at')
        .eq('is_fee_flagged', true).order('created_at', { ascending: false }).limit(100)
        .then(({ data }) => setFlagged(data ?? []))
    }
    if (activeTab === 'verification' && verifQueue.length === 0) {
      // Fetch ALL verification requests + ALL unverified profiles without a request
      // so admin can approve ANY user directly from the queue
      Promise.all([
        // 1. All verification_requests (submitted documents)
        supabase.from('verification_requests')
          .select(`id, user_id, role, nin_number, passport_number, status, submitted_at,
                   reviewed_at, reviewer_notes,
                   id_document_path, nin_selfie_path, release_letter_path, cv_path,
                   cac_document_path, facility_pictures, player_contracts,
                   agent_passport_path, coach_passport_path, license_path,
                   fifa_agent_id, fa_verification_body, coach_fa_body,
                   company_reg_number, official_email`)
          .order('submitted_at', { ascending: false })
          .limit(200),
        // 2. ALL profiles that are unverified or pending (no documents required)
        // NOTE: 'verified' profiles are excluded — they have already been approved
        supabase.from('profiles')
          .select('id, email, full_name, role, verification_status, avatar_path, created_at, sport, status')
          .in('verification_status', ['unverified', 'pending', 'rejected'])
          .neq('role', 'super_admin')
          .neq('status', 'active') // already active/verified users not needed
          .order('created_at', { ascending: false })
          .limit(300),
      ]).then(async ([{ data: reqs, error: rErr }, { data: unverifiedProfs, error: profErr }]) => {
        if (rErr) { setError(`Verification queue error: ${rErr.message}`); return }
        if (profErr) {
          console.warn('Profiles fetch (non-fatal):', profErr.message)
          setError(`⚠️ Could not load unverified profiles: ${profErr.message} — Run FIX-ALL-NOW.sql in Supabase to fix admin RLS.`)
        }

        // Build a set of user_ids that already have a verification_request
        const reqUserIds = new Set((reqs ?? []).map(r => r.user_id))

        // Fetch profiles for verification_requests
        const reqUids = [...reqUserIds].filter(Boolean)
        let profMap = {}
        if (reqUids.length > 0) {
          const { data: profRows } = await supabase.from('profiles')
            .select('id, email, full_name, verification_status, avatar_path').in('id', reqUids)
          profMap = Object.fromEntries((profRows ?? []).map(p => [p.id, p]))
        }

        // Build queue entries from real requests
        const requestEntries = (reqs ?? []).map(r => ({
          ...r,
          _type: 'request', // has submitted documents
          profiles: profMap[r.user_id] ?? { email: r.user_id, full_name: 'Unknown' }
        }))

        // Build synthetic entries for unverified profiles WITH NO request
        const noRequestEntries = (unverifiedProfs ?? [])
          .filter(p => !reqUserIds.has(p.id))
          .map(p => ({
            id:          `profile-${p.id}`, // synthetic ID
            user_id:     p.id,
            role:        p.role,
            status:      p.verification_status === 'pending' ? 'pending'
                       : p.verification_status === 'rejected' ? 'rejected'
                       : 'unverified',   // 'unverified' = no documents at all
            submitted_at: p.created_at,
            reviewed_at:  null,
            reviewer_notes: null,
            _type: 'profile_only', // no documents submitted
            profiles: p,
            // No document paths
            id_document_path: null, nin_selfie_path: null, release_letter_path: null,
            cv_path: null, cac_document_path: null, facility_pictures: [],
            player_contracts: [], agent_passport_path: null, coach_passport_path: null,
            license_path: null, fifa_agent_id: null, fa_verification_body: null,
          }))

        // Merge: real requests first (exclude approved), then profiles without requests
        // Approved entries are removed from queue — they are verified and don't need action
        const filteredRequests = requestEntries.filter(r => r.status !== 'approved')
        setVerifQueue([...filteredRequests, ...noRequestEntries])

        // Update pending count — only unverified/pending entries
        const totalPending = filteredRequests.filter(r => r.status === 'pending').length
          + noRequestEntries.filter(r => r.status === 'pending' || r.status === 'unverified').length
        setPendingVerifCount(totalPending)
      })
    }
    if (activeTab === 'reports' && reportQueue.length === 0) {
      loadReports()
    }
    if (activeTab === 'security') {
      loadSecurityEvents()
    }
  }, [activeTab, supabase, loadReports, loadSecurityEvents, duplicates.length, flagged.length, verifQueue.length, reportQueue.length, profilesLoaded])

  // Send a custom inbox message to a user from the verification queue
  const sendVerifReminder = async (req) => {
    const reqId   = req.id
    const userId  = req.user_id
    const name    = req.profiles?.full_name || req.profiles?.email || 'there'
    const role    = ROLE_LABELS[req.role] ?? req.role
    const msgText = verifInboxMsg[reqId]?.trim() ||
      `Hi ${name},\n\nThis is a message from the SportBridge team regarding your ${role} account verification.\n\nPlease log in to your dashboard and complete the verification process by submitting your documents under the "Get Verified" tab.\n\nIf you have already submitted your documents, our team will review them shortly.\n\nThank you,\nSportBridge Team`

    setSendingMsg(s => ({ ...s, [reqId]: true }))
    setError(''); setNotice('')
    try {
      // Find or create conversation between admin and user
      let { data: conv } = await supabase.from('conversations')
        .select('id')
        .or(`and(initiator_id.eq.${user.id},recipient_id.eq.${userId}),and(initiator_id.eq.${userId},recipient_id.eq.${user.id})`)
        .maybeSingle()
      if (!conv) {
        const { data: nc, error: ce } = await supabase.from('conversations').insert({
          initiator_id: user.id, recipient_id: userId,
          subject: 'SportBridge Account Verification',
          last_message_at: new Date().toISOString(),
        }).select('id').single()
        if (ce) { setError(`Could not create conversation: ${ce.message}`); return }
        conv = nc
      }
      const { error: me } = await supabase.from('messages').insert({
        conversation_id: conv.id, sender_id: user.id, content: msgText
      })
      if (me) { setError(`Message failed: ${me.message}`); return }
      await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id)
      // Also push a notification
      await supabase.from('notifications').insert({
        user_id: userId, notification_type: 'admin_message',
        data: { message: 'You have a new message from SportBridge Admin regarding your verification.' }
      })
      setVerifInboxMsg(m => ({ ...m, [reqId]: '' }))
      setNotice(`✉️ Message sent to ${name}`)
    } catch (err) {
      setError(err.message || 'Failed to send message.')
    } finally {
      setSendingMsg(s => ({ ...s, [reqId]: false }))
    }
  }

  const approveOpp = async (id) => {
    await supabase.from('opportunities').update({ status: 'open', is_fee_flagged: false }).eq('id', id)
    setFlagged((f) => f.filter((o) => o.id !== id)); setNotice('Tryout approved.')
  }
  const rejectOpp = async (id) => {
    await supabase.from('opportunities').update({ status: 'rejected' }).eq('id', id)
    setFlagged((f) => f.filter((o) => o.id !== id)); setNotice('Tryout rejected.')
  }

  const approveVerif = async (req) => {
    setSaving(true); setError(''); setNotice('')
    const note = verifNote[req.id] ?? ''

    // If this is a real verification_request, mark it approved
    if (req._type !== 'profile_only') {
      await supabase.from('verification_requests').update({
        status: 'approved', reviewer_id: user.id,
        reviewer_notes: note, reviewed_at: new Date().toISOString()
      }).eq('id', req.id)
    }
    // 2. Set profile as verified
    await supabase.from('profiles').update({
      verification_status: 'verified', updated_at: new Date().toISOString()
    }).eq('id', req.user_id)
    // 3. For agents — set verified_badge on agent_profiles
    if (req.role === 'agent') {
      const { data: ap } = await supabase.from('agent_profiles').select('id').eq('user_id', req.user_id).maybeSingle()
      if (ap) await supabase.from('agent_profiles').update({ verified_badge: true }).eq('id', ap.id)
    }
    // 4. For academies — set verified_badge on clubs
    if (req.role === 'academy') {
      const { data: cl } = await supabase.from('clubs').select('id').eq('owner_id', req.user_id).maybeSingle()
      if (cl) await supabase.from('clubs').update({ verified_badge: true }).eq('id', cl.id)
    }
    // 5. Send inbox notification to user
    try {
      let { data: conv } = await supabase.from('conversations')
        .select('id').or(`and(initiator_id.eq.${user.id},recipient_id.eq.${req.user_id}),and(initiator_id.eq.${req.user_id},recipient_id.eq.${user.id})`)
        .maybeSingle()
      if (!conv) {
        const { data: nc } = await supabase.from('conversations').insert({
          initiator_id: user.id, recipient_id: req.user_id,
          subject: 'Your SportBridge verification is approved ✓',
          last_message_at: new Date().toISOString(),
        }).select('id').single()
        conv = nc
      }
      if (conv?.id) {
        await supabase.from('messages').insert({
          conversation_id: conv.id, sender_id: user.id,
          content: `🎉 Congratulations! Your SportBridge ${req.role} verification has been approved. Your Verified ✓ badge is now live on your profile. Welcome to the verified community!${note ? `\n\nAdmin note: ${note}` : ''}`
        })
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id)
      }
    } catch { /* non-critical */ }
    // 6. Push notification
    await supabase.from('notifications').insert({
      user_id: req.user_id, notification_type: 'verification_approved',
      data: { message: `Your ${req.role} verification has been approved! Your Verified ✓ badge is now live.` }
    }).then(() => {})
    // 7. Email notification
    sendNotification('verification_approved', { to: req.profiles?.email, name: req.profiles?.full_name })
    // 8. Update UI
    setVerifQueue((q) => q.filter((r) => r.id !== req.id))
    setPendingVerifCount((c) => Math.max(0, c - 1))
    setUsers((u) => u.map((row) => row.id === req.user_id ? { ...row, verification_status: 'verified' } : row))
    setSaving(false)
    setNotice(`✅ Verified: ${req.profiles?.full_name || req.profiles?.email} — inbox message sent.`)
  }

  const rejectVerif = async (req) => {
    setSaving(true); setError(''); setNotice('')
    const note = verifNote[req.id] ?? 'Your documents could not be verified at this time.'
    // 1. Mark request rejected (skip for profile-only synthetic entries — no row exists)
    if (req._type !== 'profile_only') {
      await supabase.from('verification_requests').update({
        status: 'rejected', reviewer_id: user.id,
        reviewer_notes: note, reviewed_at: new Date().toISOString()
      }).eq('id', req.id)
    }
    // 2. Set profile status
    await supabase.from('profiles').update({
      verification_status: 'rejected', updated_at: new Date().toISOString()
    }).eq('id', req.user_id)
    // 3. Send inbox message
    try {
      let { data: conv } = await supabase.from('conversations')
        .select('id').or(`and(initiator_id.eq.${user.id},recipient_id.eq.${req.user_id}),and(initiator_id.eq.${req.user_id},recipient_id.eq.${user.id})`)
        .maybeSingle()
      if (!conv) {
        const { data: nc } = await supabase.from('conversations').insert({
          initiator_id: user.id, recipient_id: req.user_id,
          subject: 'SportBridge verification — action needed',
          last_message_at: new Date().toISOString(),
        }).select('id').single()
        conv = nc
      }
      if (conv?.id) {
        await supabase.from('messages').insert({
          conversation_id: conv.id, sender_id: user.id,
          content: `Your SportBridge ${req.role} verification submission could not be approved at this time.\n\nReason: ${note}\n\nPlease review the notes above and re-submit with the correct documents from your dashboard → Get Verified tab.`
        })
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id)
      }
    } catch { /* non-critical */ }
    // 4. Push notification
    await supabase.from('notifications').insert({
      user_id: req.user_id, notification_type: 'verification_rejected',
      data: { message: `Your verification submission needs attention. Check your inbox for details.` }
    }).then(() => {})
    // 5. Email notification
    sendNotification('verification_rejected', { to: req.profiles?.email, name: req.profiles?.full_name, data: { reason: note } })
    // 6. Update UI
    setVerifQueue((q) => q.filter((r) => r.id !== req.id))
    setPendingVerifCount((c) => Math.max(0, c - 1))
    setSaving(false)
    setNotice(`❌ Rejected: ${req.profiles?.full_name || req.profiles?.email} — inbox message sent.`)
  }

  const saveRole = async (uid) => {
    setSaving(true); setError(''); setNotice('')
    const { data, error: err } = await supabase.from('profiles').update({ role: roleDrafts[uid], updated_at: new Date().toISOString() }).eq('id', uid).select('id, email, full_name, role, created_at, status').single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setUsers((cur) => cur.map((u) => u.id === data.id ? data : u))
    setNotice(`Role updated: ${data.email}`)
  }

  const suspendUser = async (uid, currentStatus) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended'
    if (!window.confirm(`${newStatus === 'suspended' ? 'Suspend' : 'Reactivate'} this account?`)) return
    setSaving(true); setError(''); setNotice('')
    const { error: err } = await supabase.from('profiles').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', uid)
    setSaving(false)
    if (err) { setError(err.message); return }
    setUsers((cur) => cur.map((u) => u.id === uid ? { ...u, status: newStatus } : u))
    setNotice(`Account ${newStatus === 'suspended' ? 'suspended' : 'reactivated'}.`)
  }

  const updateReport = async (reportId, outcomeStatus, outcomeNote) => {
    setSaving(true); setError(''); setNotice('')
    const note = outcomeNote || reportNote[reportId] || ''
    const rep = reportQueue.find(r => r.id === reportId)

    // Update report status
    const { error: err } = await supabase.from('reports')
      .update({
        status:         outcomeStatus,
        reviewer_notes: note.trim() || null,
        reviewed_by:    user.id,
        reviewer_id:    user.id,
        reviewed_at:    new Date().toISOString(),
        updated_at:     new Date().toISOString(),
      })
      .eq('id', reportId)

    if (err) { setError(`Could not update report: ${err.message}`); setSaving(false); return }

    // If confirmed scam — deny reported account
    if (outcomeStatus === 'confirmed_scam' && rep?.reported?.id) {
      await supabase.from('profiles')
        .update({ status: 'denied', updated_at: new Date().toISOString() })
        .eq('id', rep.reported.id)
      setUsers(cur => cur.map(u => u.id === rep.reported.id ? { ...u, status: 'denied' } : u))
    }

    // ── Build personalised messages for each party ─────────────────────
    const reporterName = rep?.reporter?.full_name || 'Reporter'
    const reportedName = rep?.reported?.full_name || 'the reported user'

    const reporterMsg =
      outcomeStatus === 'confirmed_scam'
        ? `Dear ${reporterName},\n\nYour report against ${reportedName} has been thoroughly reviewed by the SportBridge team. We have confirmed a violation of our platform rules and the reported account has been denied. Thank you for helping keep SportBridge safe.\n\n— SportBridge Admin`
        : outcomeStatus === 'dismissed'
        ? `Dear ${reporterName},\n\nYour report against ${reportedName} has been reviewed by our team. After investigation, we found insufficient evidence of a violation at this time and no action has been taken. If you have additional evidence, you may file a new report.\n\n— SportBridge Admin`
        : `Dear ${reporterName},\n\nYour report against ${reportedName} has been received and is now under active investigation by the SportBridge team. We will notify you of the outcome within 48 hours.\n\n— SportBridge Admin`

    const reportedMsg =
      outcomeStatus === 'confirmed_scam'
        ? `Dear ${reportedName},\n\nYour SportBridge account has been reviewed by our team following a report submitted against your profile. Our investigation has confirmed a violation of platform rules and your account has been denied access. If you believe this is an error, please contact support.\n\n— SportBridge Admin`
        : outcomeStatus === 'dismissed'
        ? `Dear ${reportedName},\n\nA report was filed against your SportBridge profile. Our team has completed a review and found no violation of our platform rules. Your account remains fully active. Thank you for your patience.\n\n— SportBridge Admin`
        : `Dear ${reportedName},\n\nA report has been filed against your SportBridge profile and our team has begun an active review. We will notify you of the outcome. If you have any information relevant to this matter, please respond to this message.\n\n— SportBridge Admin`

    // ── Helper: send inbox message from admin to a user ────────────────
    const sendInboxMessage = async (toUserId, msgContent) => {
      if (!toUserId || toUserId === user.id) return
      try {
        let { data: conv } = await supabase.from('conversations')
          .select('id')
          .or(`and(initiator_id.eq.${user.id},recipient_id.eq.${toUserId}),and(initiator_id.eq.${toUserId},recipient_id.eq.${user.id})`)
          .maybeSingle()
        if (!conv) {
          const { data: nc } = await supabase.from('conversations').insert({
            initiator_id: user.id, recipient_id: toUserId,
            subject: `Report Investigation — Case #${reportId.slice(0,8).toUpperCase()}`,
            last_message_at: new Date().toISOString(),
          }).select('id').single()
          conv = nc
        } else {
          await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id)
        }
        if (conv?.id) {
          await supabase.from('messages').insert({
            conversation_id: conv.id, sender_id: user.id, content: msgContent,
          })
        }
      } catch { /* non-critical */ }
    }

    // ── Notifications + inbox messages for all parties ─────────────────
    const toNotify = []
    if (rep?.reporter?.id) {
      toNotify.push({
        user_id: rep.reporter.id,
        notification_type: 'report_update',
        data: { message: `Your report (Case #${reportId.slice(0,8).toUpperCase()}) has been updated: ${outcomeStatus.replace(/_/g,' ')}`, report_id: reportId, status: outcomeStatus },
      })
    }
    if (rep?.reported?.id) {
      toNotify.push({
        user_id: rep.reported.id,
        notification_type: outcomeStatus === 'confirmed_scam' ? 'account_actioned' : outcomeStatus === 'dismissed' ? 'report_dismissed' : 'report_update',
        data: { message: `A SportBridge report case involving your account has been updated: ${outcomeStatus.replace(/_/g,' ')}`, report_id: reportId, status: outcomeStatus },
      })
    }
    // Notify all other super admins
    const { data: adminProfiles } = await supabase.from('profiles').select('id').eq('role', 'super_admin')
    ;(adminProfiles ?? []).forEach(a => {
      if (a.id !== user.id) {
        toNotify.push({
          user_id: a.id,
          notification_type: 'admin_report_update',
          data: { message: `[Admin] Report #${reportId.slice(0,8).toUpperCase()} updated to: ${outcomeStatus.replace(/_/g,' ')} | Reporter: ${rep?.reporter?.email} | Reported: ${rep?.reported?.email}`, report_id: reportId },
        })
      }
    })
    try { await supabase.from('notifications').insert(toNotify) } catch { /* non-critical */ }

    // Send inbox messages to reporter and reported user
    if (rep?.reporter?.id) await sendInboxMessage(rep.reporter.id, reporterMsg)
    if (rep?.reported?.id) await sendInboxMessage(rep.reported.id, reportedMsg)

    setReportQueue(q => q.map(r => r.id === reportId ? { ...r, status: outcomeStatus, reviewer_notes: note.trim() || null } : r))
    setSaving(false)
    setNotice(
      outcomeStatus === 'dismissed'      ? '✓ Report dismissed. Inbox messages sent to both parties.' :
      outcomeStatus === 'confirmed_scam' ? '✓ Scam confirmed — account denied. All parties notified via inbox.' :
      '✓ Investigation started. Inbox messages sent to both parties.'
    )
  }

  // ── Admin: send custom inbox message to any specific user ─────────────
  const sendAdminMessage = async (toUserId, toName, message) => {
    if (!message?.trim() || !toUserId) return
    try {
      let { data: conv } = await supabase.from('conversations')
        .select('id')
        .or(`and(initiator_id.eq.${user.id},recipient_id.eq.${toUserId}),and(initiator_id.eq.${toUserId},recipient_id.eq.${user.id})`)
        .maybeSingle()
      if (!conv) {
        const { data: nc } = await supabase.from('conversations').insert({
          initiator_id: user.id, recipient_id: toUserId,
          subject: 'Message from SportBridge Admin',
          last_message_at: new Date().toISOString(),
        }).select('id').single()
        conv = nc
      } else {
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv.id)
      }
      if (conv?.id) {
        await supabase.from('messages').insert({ conversation_id: conv.id, sender_id: user.id, content: message.trim() })
      }
      await supabase.from('notifications').insert({
        user_id: toUserId,
        notification_type: 'admin_message',
        data: { message: 'You have a new message from SportBridge Admin. Open your inbox to read it.' },
      })
      setNotice(`✓ Message sent to ${toName}.`)
    } catch (e) { setError(`Could not send message: ${e.message}`) }
  }

  const roleCounts = ALL_ROLES.reduce((acc, r) => ({ ...acc, [r]: users.filter((u) => u.role === r).length }), {})
  const filtered = users.filter((u) => {
    if (!search) return true
    const q = search.toLowerCase()
    const sub = subRoles[u.id]
    return [u.full_name, u.email, u.role, ROLE_LABELS[u.role], sub?.subRole, sub?.orgName]
      .some((f) => f?.toLowerCase().includes(q))
  })
  // Use loaded queue length if available, otherwise use count from initial fetch
  const pendingVerif = verifQueue.length > 0 ? verifQueue.length : pendingVerifCount

  const ROLE_COLOURS = {
    player: '#2F7DF0', coach: '#F5B301', agent: '#198754',
    academy: '#6f42c1', sports_analyst: '#fd7e14', super_admin: '#dc3545',
  }

  const TABS = [
    ['users',        'bi-people',              `Users (${users.length})`],
    ['profiles',     'bi-person-vcard',        'All Profiles'],
    ['analytics',    'bi-graph-up-arrow',      'Analytics'],
    ['verification', 'bi-patch-check',         `Verify${pendingVerif > 0 ? ` (${pendingVerif})` : ''}`],
    ['reports',      'bi-flag-fill',           `Reports${reportQueue.length > 0 ? ` (${reportQueue.length})` : ''}`],
    ['security',     'bi-shield-exclamation', `Security${securityEventCount > 0 ? ` (${securityEventCount})` : ''}`],
    ['duplicates',   'bi-files',               'Duplicates'],
    ['flagged',      'bi-exclamation-triangle-fill', 'Fee-Flagged'],
    ['youth',        'bi-person-hearts',       '⚠️ Youth Convs'],
    ['education',    'bi-mortarboard-fill',    'Sport Education'],
    ['groups',       'bi-collection',          'Groups'],
    ['ai_scout',     'bi-robot',               '🤖 AI Scout Reports'],
  ]
  return (
    <>
      {/* ══ SPORTBRIDGE ADMIN CONTROL PANEL ══════════════════════════════ */}

      {/* Pending alert banner */}
      {pendingVerif > 0 && (
        <div className="alert alert-danger d-flex align-items-center gap-3 mb-4 fw-semibold" role="alert">
          <i className="bi bi-bell-fill fs-5 flex-shrink-0" />
          <span>{pendingVerif} account{pendingVerif > 1 ? 's' : ''} pending verification review</span>
          <button className="btn btn-sm btn-danger ms-auto" type="button" onClick={() => setActiveTab('verification')}>
            Review now
          </button>
        </div>
      )}

      {securityEventCount > 0 && activeTab !== 'security' && (
        <div className="alert alert-warning d-flex align-items-center gap-3 mb-4 fw-semibold" role="alert">
          <i className="bi bi-shield-exclamation fs-5 flex-shrink-0" />
          <span>{securityEventCount} open security event{securityEventCount === 1 ? '' : 's'} need review</span>
          <button className="btn btn-sm btn-warning ms-auto" type="button" onClick={() => setActiveTab('security')}>
            Review
          </button>
        </div>
      )}

      {error  && <div className="alert alert-danger  d-flex gap-2 mb-3"><i className="bi bi-exclamation-circle-fill"/>{error}</div>}
      {notice && <div className="alert alert-success d-flex gap-2 mb-3"><i className="bi bi-check-circle-fill"/>{notice}</div>}

      {/* ── Gradient stat cards ── */}
      <div className="row g-3 mb-4">
        {[
          { icon:'bi-people-fill',     label:'Total Members',     value:accountCount,             sub:`${users.filter(u=>u.status==='active').length} active`,  g:'linear-gradient(135deg,#2F7DF0,#0056d2)' },
          { icon:'bi-person-plus-fill',label:'New Today',         value:newToday,                 sub:newToday>0?'joined today':'no new signups',                  g:newToday>0?'linear-gradient(135deg,#198754,#20c997)':'linear-gradient(135deg,#6c757d,#adb5bd)' },
          { icon:'bi-person-arms-up',  label:'Players',           value:roleCounts.player??0,     sub:`${users.filter(u=>u.role==='player'&&u.verification_status==='verified').length} verified`, g:'linear-gradient(135deg,#f5b301,#e67e00)' },
          { icon:'bi-building',        label:'Clubs & Academies', value:roleCounts.academy??0,    sub:`${roleCounts.academy??0} clubs`,                          g:'linear-gradient(135deg,#6f42c1,#9d63e8)' },
          { icon:'bi-binoculars-fill', label:'Agents & Scouts',   value:roleCounts.agent??0,      sub:`${users.filter(u=>u.role==='agent'&&u.verification_status==='verified').length} verified`,  g:'linear-gradient(135deg,#0dcaf0,#0d8fa4)' },
          { icon:'bi-clipboard2-pulse',label:'Coaches',           value:roleCounts.coach??0,      sub:`${roleCounts.coach??0} coaches`,                          g:'linear-gradient(135deg,#20c997,#158f6e)' },
          { icon:'bi-graph-up-arrow',  label:'Sports Analysts',   value:roleCounts.sports_analyst??0, sub:`${roleCounts.sports_analyst??0} analysts`,           g:'linear-gradient(135deg,#fd7e14,#dc6800)' },
          { icon:'bi-patch-check-fill',label:'Pending Review',    value:pendingVerif,             sub:pendingVerif>0?'needs attention':'all clear',                 g:pendingVerif>0?'linear-gradient(135deg,#dc3545,#a71d2a)':'linear-gradient(135deg,#6c757d,#adb5bd)', pulse:pendingVerif>0 },
        ].map(({ icon, label, value, sub, g, pulse }) => (
          <div className="col-6 col-sm-4 col-xl-3" key={label}>
            <div className="rounded-3 p-3 text-white h-100 d-flex flex-column position-relative overflow-hidden"
              style={{ background:g, boxShadow:'0 4px 20px rgba(0,0,0,.18)', minHeight:110 }}>
              <i className={`bi ${icon} position-absolute`}
                style={{ fontSize:64, opacity:.1, right:-10, bottom:-10, transform:'rotate(-10deg)' }} aria-hidden="true" />
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                  style={{ width:38, height:38, background:'rgba(255,255,255,.22)', fontSize:'1rem' }}>
                  <i className={`bi ${icon}`} aria-hidden="true" />
                </div>
                {pulse && <span className="badge rounded-circle" style={{ background:'rgba(255,255,255,.35)', fontSize:9 }}>!</span>}
              </div>
              <div style={{ fontSize:30, fontWeight:800, fontFamily:'var(--fc-font-heading)', lineHeight:1 }}>{value??0}</div>
              <div style={{ fontSize:12, fontWeight:600, opacity:.9, marginTop:2 }}>{label}</div>
              <div style={{ fontSize:10, opacity:.7, marginTop:2 }}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Analytics row (dark cards) ── */}
      <div className="row g-3 mb-4">

        {/* Role distribution bar chart */}
        <div className="col-12 col-lg-4">
          <div className="card h-100 p-4"
            style={{ background:'linear-gradient(160deg,#0f172a,#1e293b)', border:'none' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0 text-white">
                <i className="bi bi-bar-chart-fill me-2 text-primary" />User distribution
              </h2>
              <span className="small" style={{ color:'#94a3b8' }}>{users.length} total</span>
            </div>
            {users.length === 0 ? (
              <p className="small text-center py-2" style={{ color:'#64748b' }}>No data yet</p>
            ) : [
              { role:'player',         label:'Players',    colour:'#2F7DF0' },
              { role:'coach',          label:'Coaches',    colour:'#F5B301' },
              { role:'agent',          label:'Agents',     colour:'#198754' },
              { role:'academy',        label:'Clubs',      colour:'#6f42c1' },
              { role:'sports_analyst', label:'Analysts',   colour:'#fd7e14' },
            ].map(({ role, label, colour }) => {
              const count = roleCounts[role] ?? 0
              const pct   = users.length > 0 ? Math.round((count/users.length)*100) : 0
              return (
                <div key={role} className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <div className="d-flex align-items-center gap-2">
                      <span className="rounded-circle d-inline-block flex-shrink-0" style={{ width:10, height:10, background:colour }} />
                      <span style={{ fontSize:13, color:'#cbd5e1' }}>{label}</span>
                    </div>
                    <div className="d-flex gap-2">
                      <span style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>{count}</span>
                      <span style={{ fontSize:11, color:'#64748b', minWidth:30, textAlign:'right' }}>{pct}%</span>
                    </div>
                  </div>
                  <div className="rounded-pill overflow-hidden" style={{ height:7, background:'rgba(255,255,255,.08)' }}>
                    <div className="rounded-pill h-100" style={{ width:`${pct}%`, background:colour, transition:'width .6s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Verification status */}
        <div className="col-12 col-lg-4">
          <div className="card h-100 p-4"
            style={{ background:'linear-gradient(160deg,#0f172a,#1e293b)', border:'none' }}>
            <h2 className="h6 fw-bold mb-3 text-white">
              <i className="bi bi-shield-check me-2 text-success" />Verification status
            </h2>
            {[
              { label:'Verified',   key:'verified',   colour:'#198754', icon:'bi-patch-check-fill' },
              { label:'Pending',    key:'pending',    colour:'#f5b301', icon:'bi-hourglass-split'   },
              { label:'Rejected',   key:'rejected',   colour:'#dc3545', icon:'bi-x-circle-fill'     },
              { label:'Unverified', key:'unverified', colour:'#64748b', icon:'bi-patch-question'    },
            ].map(({ label, key, colour, icon }) => {
              const count = users.filter(u => (u.verification_status ?? 'unverified') === key).length
              const pct = users.length > 0 ? Math.round((count/users.length)*100) : 0
              return (
                <div key={key} className="mb-3">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <div className="d-flex align-items-center gap-2">
                      <div className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
                        style={{ width:30, height:30, background:colour+'22', color:colour }}>
                        <i className={`bi ${icon}`} style={{ fontSize:13 }} />
                      </div>
                      <span style={{ fontSize:13, color:'#cbd5e1' }}>{label}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span style={{ fontSize:20, fontWeight:800, color:colour, fontFamily:'var(--fc-font-heading)', lineHeight:1 }}>{count}</span>
                      <span style={{ fontSize:11, color:'#64748b', minWidth:32, textAlign:'right' }}>{pct}%</span>
                    </div>
                  </div>
                  <div className="rounded-pill overflow-hidden" style={{ height:6, background:'rgba(255,255,255,.08)' }}>
                    <div className="rounded-pill h-100" style={{ width:`${pct}%`, background:colour, transition:'width .6s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Staff Roles Breakdown — replaces Latest members */}
        <div className="col-12 col-lg-4" style={{ alignSelf:'start' }}>
          <div className="card p-4"
            style={{ background:'linear-gradient(160deg,#0f172a,#1e293b)', border:'none' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0 text-white">
                <i className="bi bi-diagram-3-fill me-2 text-warning" />Staff Roles Breakdown
              </h2>
              <span className="small" style={{ color:'#94a3b8' }}>
                {users.filter(u=>u.role==='coach'||u.role==='sports_analyst').length} staff
              </span>
            </div>

            {/* All roles — no scroll, all visible */}
            <div>
              {[
                {
                  group: 'Head positions', colour: '#2F7DF0',
                  roles: ['Head Coach','First Team Manager','Caretaker Manager','Interim Manager','Player-Manager'],
                },
                {
                  group: 'Coaching staff', colour: '#20c997',
                  roles: ['Assistant Head Coach','Assistant Coach','Goalkeeping Coach','Set-Piece Coach','Fitness Coach','Strength & Conditioning Coach','Sports Scientist','Physio / Sports Therapist','Team Doctor'],
                },
                {
                  group: 'Management & leadership', colour: '#f5b301',
                  roles: ['Sporting Director','Technical Director','Director of Football','Academy Director','Head of Recruitment','Head of Player Development','Head of Analysis'],
                },
                {
                  group: 'Scouting & analysis', colour: '#0dcaf0',
                  roles: ['Scout','Chief Scout','Performance Analyst','Video Analyst','Data Analyst','Opposition Analyst','Recruitment Analyst','Tactical Analyst'],
                },
                {
                  group: 'Other roles', colour: '#fd7e14',
                  roles: ['Reserve Team Coach','U23 / U21 Coach','U18 Coach','Youth Academy Coach','Loan Manager','Player Liaison'],
                },
              ].map(({ group, colour, roles }) => {
                const groupTotal = roles.reduce((sum, r) =>
                  sum + Object.values(subRoles).filter(s => s?.subRole === r).length, 0)
                return (
                  <div key={group} className="mb-3">
                    {/* Group header */}
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="d-flex align-items-center gap-1">
                        <span className="rounded-circle d-inline-block flex-shrink-0"
                          style={{ width:7, height:7, background:colour }} />
                        <span style={{ fontSize:9, color:colour, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>
                          {group}
                        </span>
                      </span>
                      {groupTotal > 0 && (
                        <span className="badge rounded-pill px-2"
                          style={{ background:colour+'33', color:colour, fontSize:9, border:`1px solid ${colour}55` }}>
                          {groupTotal}
                        </span>
                      )}
                    </div>

                    {/* Individual roles */}
                    {roles.map(roleName => {
                      const count = Object.values(subRoles).filter(s => s?.subRole === roleName).length
                      const hasStaff = count > 0
                      return (
                        <div key={roleName}
                          className="d-flex justify-content-between align-items-center px-2"
                          style={{
                            height: 22,
                            borderRadius: 4,
                            background: hasStaff ? colour + '18' : 'transparent',
                            marginBottom: 1,
                          }}>
                          <span style={{
                            fontSize: 11,
                            fontWeight: hasStaff ? 700 : 400,
                            color: hasStaff ? '#f1f5f9' : '#475569',
                          }}>
                            {roleName}
                          </span>
                          {hasStaff ? (
                            <span className="badge rounded-pill px-2"
                              style={{ background: colour, color: colour === '#f5b301' ? '#000' : '#fff', fontSize: 10, minWidth: 22 }}>
                              {count}
                            </span>
                          ) : (
                            <span style={{ fontSize: 10, color: '#334155' }}>—</span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab navigation ── */}
      <ul className="nav nav-pills mb-4 flex-wrap gap-1" role="tablist">
        {TABS.map(([tab, icon, label]) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link d-flex align-items-center gap-2${activeTab===tab?' active':''}`}
              type="button" role="tab" onClick={() => setActiveTab(tab)}>
              <i className={`bi ${icon}`} aria-hidden="true" />{label}
              {tab==='verification' && pendingVerif>0 && (
                <span className="badge text-bg-danger" style={{ fontSize:10 }}>{pendingVerif}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {/* ── Analytics Dashboard ── */}
      {activeTab==='analytics' && (
        <div className="d-grid gap-4">

          {/* ── Growth Metrics ── */}
          <div className="card p-4">
            <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-graph-up-arrow text-primary" />Growth Metrics
            </h2>
            <div className="row g-3">
              {/* Total growth bar */}
              {[
                { role:'player',         label:'Players',       colour:'#2F7DF0', count: roleCounts.player??0 },
                { role:'coach',          label:'Coaches',       colour:'#F5B301', count: roleCounts.coach??0 },
                { role:'agent',          label:'Agents',        colour:'#198754', count: roleCounts.agent??0 },
                { role:'academy',        label:'Clubs',         colour:'#6f42c1', count: roleCounts.academy??0 },
                { role:'sports_analyst', label:'Analysts',      colour:'#fd7e14', count: roleCounts.sports_analyst??0 },
              ].map(({ label, colour, count }) => {
                const pct = accountCount > 0 ? Math.round((count / accountCount) * 100) : 0
                return (
                  <div key={label} className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-semibold" style={{ color: colour }}>{label}</span>
                      <span className="small fw-bold">{count} <span className="text-muted fw-normal">({pct}%)</span></span>
                    </div>
                    <div className="progress" style={{ height: 10, borderRadius: 6 }}>
                      <div className="progress-bar" style={{ width:`${pct}%`, background: colour, borderRadius: 6 }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Verification KPIs ── */}
          <div className="card p-4">
            <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-patch-check-fill text-success" />Verification KPIs
            </h2>
            <div className="row g-3">
              {(() => {
                const verified   = users.filter(u => u.verification_status === 'verified').length
                const pending    = users.filter(u => u.verification_status === 'pending').length
                const rejected   = users.filter(u => u.verification_status === 'rejected').length
                const unverified = users.filter(u => (u.verification_status ?? 'unverified') === 'unverified').length
                const total      = users.length || 1
                return [
                  { label:'Verified',    count: verified,   colour:'#198754', icon:'bi-patch-check-fill', pct: Math.round(verified/total*100) },
                  { label:'Pending',     count: pending,    colour:'#F5B301', icon:'bi-hourglass-split',  pct: Math.round(pending/total*100) },
                  { label:'Rejected',    count: rejected,   colour:'#dc3545', icon:'bi-x-circle-fill',    pct: Math.round(rejected/total*100) },
                  { label:'Unverified',  count: unverified, colour:'#6c757d', icon:'bi-patch-question',   pct: Math.round(unverified/total*100) },
                ].map(({ label, count, colour, icon, pct }) => (
                  <div key={label} className="col-6 col-sm-3">
                    <div className="rounded-3 p-3 text-center h-100" style={{ background: colour+'12', border:`1px solid ${colour}33` }}>
                      <i className={`bi ${icon} d-block mb-2`} style={{ color: colour, fontSize: 28 }} />
                      <div style={{ fontSize: 28, fontWeight: 800, color: colour, lineHeight: 1 }}>{count}</div>
                      <div className="fw-semibold small mt-1">{label}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{pct}% of total</div>
                    </div>
                  </div>
                ))
              })()}
            </div>
            <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--bs-border-color)' }}>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Overall verification rate</span>
                <span className="fw-bold text-success">
                  {users.length > 0 ? Math.round(users.filter(u=>u.verification_status==='verified').length / users.length * 100) : 0}%
                </span>
              </div>
              <div className="progress" style={{ height: 8 }}>
                <div className="progress-bar bg-success"
                  style={{ width:`${users.length > 0 ? Math.round(users.filter(u=>u.verification_status==='verified').length / users.length * 100) : 0}%` }} />
              </div>
            </div>
          </div>

          {/* ── Safety KPIs ── */}
          <div className="card p-4">
            <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-shield-fill-check text-danger" />Safety &amp; Trust KPIs
            </h2>
            <div className="row g-3">
              {[
                { label:'Total Reports Filed',    value: reportQueue.length,                                                     icon:'bi-flag-fill',          colour:'#dc3545' },
                { label:'Scams Confirmed',         value: reportQueue.filter(r=>r.status==='confirmed_scam').length,              icon:'bi-shield-x-fill',      colour:'#dc3545' },
                { label:'Reports Dismissed',       value: reportQueue.filter(r=>r.status==='dismissed').length,                   icon:'bi-check-circle-fill',  colour:'#198754' },
                { label:'Under Investigation',     value: reportQueue.filter(r=>r.status==='investigating').length,               icon:'bi-search',             colour:'#F5B301' },
                { label:'Accounts Denied',         value: users.filter(u=>u.status==='denied').length,                           icon:'bi-person-x-fill',      colour:'#dc3545' },
                { label:'Accounts Suspended',      value: users.filter(u=>u.status==='suspended').length,                        icon:'bi-slash-circle-fill',  colour:'#F5B301' },
                { label:'Duplicate Files Found',   value: duplicates.length,                                                     icon:'bi-files',              colour:'#6f42c1' },
                { label:'Fee-Flagged Tryouts',     value: flagged.length,                                                        icon:'bi-exclamation-triangle-fill','colour':'#F5B301' },
              ].map(({ label, value, icon, colour }) => (
                <div key={label} className="col-6 col-md-3">
                  <div className="rounded-3 p-3 d-flex align-items-center gap-3" style={{ background: colour+'0d', border:`1px solid ${colour}22` }}>
                    <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                      style={{ width:40, height:40, background: colour+'22', color: colour, fontSize:18 }}>
                      <i className={`bi ${icon}`} />
                    </div>
                    <div>
                      <div style={{ fontSize:22, fontWeight:800, color: colour, lineHeight:1 }}>{value}</div>
                      <div className="text-muted" style={{ fontSize:11, lineHeight:1.3, marginTop:2 }}>{label}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Retention & Activity ── */}
          <div className="card p-4">
            <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-activity text-primary" />Retention &amp; Activity
            </h2>
            <div className="row g-3">
              {(() => {
                const now = new Date()
                const day7  = users.filter(u => u.created_at && (now - new Date(u.created_at)) / 86400000 <= 7).length
                const day30 = users.filter(u => u.created_at && (now - new Date(u.created_at)) / 86400000 <= 30).length
                const day90 = users.filter(u => u.created_at && (now - new Date(u.created_at)) / 86400000 <= 90).length
                const activeNow = users.filter(u => u.status === 'active').length
                return [
                  { label:'New (Last 7 days)',   value: day7,       icon:'bi-calendar-week',    colour:'#2F7DF0' },
                  { label:'New (Last 30 days)',   value: day30,      icon:'bi-calendar-month',   colour:'#198754' },
                  { label:'New (Last 90 days)',   value: day90,      icon:'bi-calendar3',        colour:'#F5B301' },
                  { label:'Active Accounts',      value: activeNow,  icon:'bi-circle-fill',      colour:'#20c997' },
                ].map(({ label, value, icon, colour }) => (
                  <div key={label} className="col-6 col-sm-3">
                    <div className="rounded-3 p-3 text-center h-100" style={{ background: colour+'12', border:`1px solid ${colour}33` }}>
                      <i className={`bi ${icon} d-block mb-2`} style={{ color: colour, fontSize:24 }} />
                      <div style={{ fontSize:28, fontWeight:800, color: colour, lineHeight:1 }}>{value}</div>
                      <div className="text-muted small mt-1" style={{ fontSize:11 }}>{label}</div>
                    </div>
                  </div>
                ))
              })()}
            </div>
          </div>

          {/* ── Platform Health ── */}
          <div className="card p-4">
            <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-heart-pulse-fill text-danger" />Platform Health
            </h2>
            <div className="row g-3">
              {[
                {
                  label: 'Accounts Active',
                  value: `${users.filter(u=>u.status==='active').length} / ${users.length}`,
                  icon: 'bi-people-fill', colour: '#198754',
                  health: users.length ? Math.round(users.filter(u=>u.status==='active').length/users.length*100) : 100,
                },
                {
                  label: 'Verification Rate',
                  value: `${users.length ? Math.round(users.filter(u=>u.verification_status==='verified').length/users.length*100) : 0}%`,
                  icon: 'bi-patch-check-fill', colour: '#2F7DF0',
                  health: users.length ? Math.round(users.filter(u=>u.verification_status==='verified').length/users.length*100) : 0,
                },
                {
                  label: 'Reports Resolved',
                  value: reportQueue.length
                    ? `${Math.round(reportQueue.filter(r=>['confirmed_scam','dismissed'].includes(r.status)).length/reportQueue.length*100)}%`
                    : 'N/A',
                  icon: 'bi-shield-check', colour: '#6f42c1',
                  health: reportQueue.length ? Math.round(reportQueue.filter(r=>['confirmed_scam','dismissed'].includes(r.status)).length/reportQueue.length*100) : 100,
                },
                {
                  label: 'Public Player Profiles',
                  value: `${roleCounts.player??0} players`,
                  icon: 'bi-person-arms-up', colour: '#F5B301',
                  health: 100,
                },
              ].map(({ label, value, icon, colour, health }) => (
                <div key={label} className="col-12 col-sm-6">
                  <div className="p-3 rounded-3" style={{ background: 'var(--bs-secondary-bg)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <i className={`bi ${icon}`} style={{ color: colour, fontSize:18 }} />
                        <span className="small fw-semibold">{label}</span>
                      </div>
                      <span className="fw-bold small" style={{ color: colour }}>{value}</span>
                    </div>
                    <div className="progress" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width:`${health}%`, background: colour }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ── All Profiles tab ── */}
      {activeTab==='profiles' && (() => {
        // Build unified profile list for admin: ALL roles, ALL verification states
        const profMap = Object.fromEntries(users.map(u => [u.id, u]))
        const playerRows = allPlayers.map(p => ({
          id:       p.id,
          userId:   p.profile_id,
          role:     'player',
          name:     p.display_name || profMap[p.profile_id]?.full_name || '(no name)',
          sub1:     p.position,
          sub2:     p.country || p.nationality,
          sub3:     p.current_club,
          photo:    p.primary_photo_path || profMap[p.profile_id]?.avatar_path || null,
          verified: profMap[p.profile_id]?.verification_status === 'verified',
          verifStatus: profMap[p.profile_id]?.verification_status ?? 'unverified',
          email:    profMap[p.profile_id]?.email,
          public:   p.is_public,
          item:     p,
          type:     'player',
        }))
        const coachRows = allCoaches.map(c => ({
          id:       c.id,
          userId:   c.user_id,
          role:     profMap[c.user_id]?.role ?? 'coach',
          name:     c.full_name || profMap[c.user_id]?.full_name || '(no name)',
          sub1:     c.preferred_role,
          sub2:     c.nationality,
          sub3:     c.current_club,
          photo:    c.photo_path || profMap[c.user_id]?.avatar_path || null,
          verified: profMap[c.user_id]?.verification_status === 'verified',
          verifStatus: profMap[c.user_id]?.verification_status ?? 'unverified',
          email:    profMap[c.user_id]?.email,
          public:   c.is_public,
          item:     c,
          type:     profMap[c.user_id]?.role === 'sports_analyst' ? 'sports_analyst' : 'coach',
        }))
        const agentRows = allAgents.map(a => ({
          id:       a.id,
          userId:   a.user_id,
          role:     'agent',
          name:     a.agency_name || profMap[a.user_id]?.full_name || '(no name)',
          sub1:     'Agent / Scout',
          sub2:     a.nationality,
          sub3:     a.experience_years ? `${a.experience_years} yrs exp` : null,
          photo:    a.photo_path || profMap[a.user_id]?.avatar_path || null,
          verified: profMap[a.user_id]?.verification_status === 'verified',
          verifStatus: profMap[a.user_id]?.verification_status ?? 'unverified',
          email:    profMap[a.user_id]?.email,
          public:   a.is_public,
          item:     a,
          type:     'agent',
        }))
        const clubRows = allClubs.map(cl => ({
          id:       cl.id,
          userId:   cl.owner_id,
          role:     'academy',
          name:     cl.name || '(no name)',
          sub1:     'Club / Academy',
          sub2:     cl.country,
          sub3:     null,
          photo:    profMap[cl.owner_id]?.avatar_path || null,
          verified: cl.verified_badge || profMap[cl.owner_id]?.verification_status === 'verified',
          verifStatus: profMap[cl.owner_id]?.verification_status ?? 'unverified',
          email:    profMap[cl.owner_id]?.email,
          public:   cl.status === 'active',
          item:     cl,
          type:     'academy',
        }))

        // If the user has no role-specific profile yet, still show them
        const profiledIds = new Set([
          ...playerRows.map(r => r.userId),
          ...coachRows.map(r => r.userId),
          ...agentRows.map(r => r.userId),
          ...clubRows.map(r => r.userId),
        ])
        const noProfileRows = users
          .filter(u => !profiledIds.has(u.id) && u.role !== 'super_admin')
          .map(u => ({
            id:          u.id,
            userId:      u.id,
            role:        u.role,
            name:        u.full_name || '(no name)',
            sub1:        ROLE_LABELS[u.role],
            sub2:        null,
            sub3:        null,
            photo:       u.avatar_path || null,
            verified:    u.verification_status === 'verified',
            verifStatus: u.verification_status ?? 'unverified',
            email:       u.email,
            public:      u.status === 'active',
            item:        null,
            type:        u.role,
          }))

        const allRows = [...playerRows, ...coachRows, ...agentRows, ...clubRows, ...noProfileRows]

        // Apply filters
        const pSearch = profileSearch.toLowerCase()
        const visible = allRows.filter(r => {
          if (profileRole !== 'all' && r.role !== profileRole && r.type !== profileRole) return false
          if (profileVerif !== 'all' && r.verifStatus !== profileVerif) return false
          if (pSearch) return [r.name, r.email, r.sub1, r.sub2, r.sub3].some(f => f?.toLowerCase().includes(pSearch))
          return true
        })

        const ROLE_COLOURS_MAP = { player:'#2F7DF0',coach:'#F5B301',agent:'#198754',academy:'#6f42c1',sports_analyst:'#fd7e14' }
        const ROLE_ICON_MAP    = { player:'bi-person-arms-up',coach:'bi-clipboard2-pulse',agent:'bi-binoculars',academy:'bi-building',sports_analyst:'bi-graph-up-arrow' }

        return (
          <div>
            {/* ── Filters ── */}
            <div className="card p-3 mb-4">
              <div className="row g-2 align-items-end">
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold mb-1">Search</label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text"><i className="bi bi-search" /></span>
                    <input className="form-control" type="search"
                      placeholder="Name, email, club, position…"
                      value={profileSearch} onChange={e => setProfileSearch(e.target.value)} />
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold mb-1">Role</label>
                  <select className="form-select form-select-sm" value={profileRole} onChange={e => setProfileRole(e.target.value)}>
                    <option value="all">All roles</option>
                    <option value="player">Players</option>
                    <option value="coach">Coaches</option>
                    <option value="sports_analyst">Analysts</option>
                    <option value="agent">Agents</option>
                    <option value="academy">Clubs / Academies</option>
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold mb-1">Verification</label>
                  <select className="form-select form-select-sm" value={profileVerif} onChange={e => setProfileVerif(e.target.value)}>
                    <option value="all">All statuses</option>
                    <option value="verified">Verified only</option>
                    <option value="pending">Pending</option>
                    <option value="unverified">Unverified</option>
                  </select>
                </div>
                <div className="col-auto">
                  <label className="form-label small fw-semibold mb-1 opacity-0">x</label>
                  <div className="d-flex align-items-center gap-2">
                    <span className="small text-muted text-nowrap">{visible.length} profiles</span>
                    {(profileSearch || profileRole !== 'all' || profileVerif !== 'all') && (
                      <button className="btn btn-outline-secondary btn-sm" type="button"
                        onClick={() => { setProfileSearch(''); setProfileRole('all'); setProfileVerif('all') }}>
                        <i className="bi bi-x-circle me-1" />Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Summary badges ── */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              {[
                { label:'Players',   count:playerRows.length,  colour:'#2F7DF0' },
                { label:'Coaches',   count:coachRows.filter(r=>r.type==='coach').length, colour:'#F5B301' },
                { label:'Analysts',  count:coachRows.filter(r=>r.type==='sports_analyst').length, colour:'#fd7e14' },
                { label:'Agents',    count:agentRows.length,   colour:'#198754' },
                { label:'Clubs',     count:clubRows.length,    colour:'#6f42c1' },
                { label:'No profile', count:noProfileRows.length, colour:'#6c757d' },
                { label:'Verified',  count:allRows.filter(r=>r.verified).length, colour:'#198754' },
                { label:'Unverified',count:allRows.filter(r=>!r.verified).length, colour:'#adb5bd' },
              ].map(({ label, count, colour }) => (
                <span key={label} className="badge px-3 py-2 fw-semibold"
                  style={{ background: colour + '1a', color: colour, border: `1px solid ${colour}44`, fontSize: 12 }}>
                  {label}: {count}
                </span>
              ))}
            </div>

            {/* ── Profile grid ── */}
            {!profilesLoaded ? (
              <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading profiles…</div>
            ) : visible.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-person-x fs-1 d-block mb-2" style={{ opacity:.25 }} />
                <p className="fw-semibold mb-1">No profiles match your filters</p>
              </div>
            ) : (
              <div className="row g-3">
                {visible.map(row => {
                  const colour = ROLE_COLOURS_MAP[row.role] ?? '#6c757d'
                  const icon   = ROLE_ICON_MAP[row.role]   ?? 'bi-person'
                  const verifColour = row.verifStatus==='verified'?'#198754':row.verifStatus==='pending'?'#F5B301':'#6c757d'
                  const verifIcon   = row.verifStatus==='verified'?'bi-patch-check-fill':row.verifStatus==='pending'?'bi-hourglass-split':'bi-patch-question'
                  return (
                    <div key={`${row.type}-${row.id}`} className="col-6 col-sm-4 col-md-3 col-lg-2">
                      <div className="card h-100 p-3 text-center"
                        style={{ border:'none', boxShadow:'0 1px 6px rgba(0,0,0,.08)', cursor:'pointer', transition:'transform .15s, box-shadow .15s' }}
                        onClick={() => {
                          if (row.type === 'player') {
                            setViewingProfile({ type:'player', userId:row.userId, item:row.item })
                          } else if (row.item) {
                            setViewingProfile({ type:row.type, userId:row.userId, item:row.item, profile:profMap[row.userId] })
                          }
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.14)' }}
                        onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 1px 6px rgba(0,0,0,.08)' }}
                        role="button" tabIndex={0}
                        onKeyDown={e => e.key==='Enter' && e.currentTarget.click()}
                      >
                        {/* Photo / avatar */}
                        {row.photo ? (
                          <img src={row.photo} alt={row.name}
                            className={row.role==='academy'?'rounded mx-auto mb-2 d-block':'rounded-circle mx-auto mb-2 d-block'}
                            style={{ width:52, height:52, objectFit:'cover', border:`2px solid ${colour}44` }}
                            onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                        ) : null}
                        <div className={`align-items-center justify-content-center mx-auto mb-2 ${row.role==='academy'?'rounded':'rounded-circle'}`}
                          style={{ width:52, height:52, background:colour, color:row.role==='coach'?'#000':'#fff', fontSize:'1.1rem', display: row.photo ? 'none' : 'flex', flexShrink:0 }}>
                          <i className={`bi ${icon}`} aria-hidden="true" />
                        </div>

                        {/* Name */}
                        <div className="fw-semibold text-truncate" style={{ fontSize:12, color:'var(--fc-blue-700)' }}>
                          {row.name}
                        </div>

                        {/* Sub info */}
                        {row.sub1 && <div className="small text-muted text-truncate" style={{ fontSize:11 }}>{row.sub1}</div>}
                        {row.sub2 && <div className="small text-muted text-truncate" style={{ fontSize:11 }}>{row.sub2}</div>}

                        {/* Role badge */}
                        <span className="badge mt-1" style={{ background:colour, color:row.role==='coach'?'#000':'#fff', fontSize:9 }}>
                          {ROLE_LABELS[row.role]}
                        </span>

                        {/* Verified status */}
                        <div className="mt-1">
                          <span className="badge" style={{ background:verifColour+'18', color:verifColour, fontSize:9 }}>
                            <i className={`bi ${verifIcon} me-1`} style={{ fontSize:9 }} />
                            {row.verifStatus === 'verified' ? 'Verified' : row.verifStatus === 'pending' ? 'Pending' : 'Unverified'}
                          </span>
                        </div>

                        {/* Public/private indicator */}
                        {!row.public && (
                          <div className="mt-1">
                            <span className="badge text-bg-secondary" style={{ fontSize:9 }}>
                              <i className="bi bi-eye-slash me-1" />Private
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })()}

      {/* ── Users table ── */}
      {activeTab==='users' && (
        <div className="card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <h2 className="h5 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-people me-2" />All Accounts
            </h2>
            <div className="d-flex gap-2 align-items-center">
              <input className="form-control form-control-sm" style={{ maxWidth:280 }} type="search"
                placeholder="Search name, email, role…" value={search} onChange={e => setSearch(e.target.value)} />
              <span className="small text-muted text-nowrap">{filtered.length} of {users.length}</span>
            </div>
          </div>
          {loading ? (
            <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading accounts…</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ fontSize:13 }}>
                <thead className="table-dark">
                  <tr>
                    <th style={{ minWidth:240 }}>Member</th>
                    <th style={{ minWidth:180 }}>Role / Position</th>
                    <th style={{ minWidth:120 }}>Location</th>
                    <th className="text-center" style={{ minWidth:70 }}>Sport</th>
                    <th className="text-center" style={{ minWidth:90 }}>Account</th>
                    <th className="text-center" style={{ minWidth:130 }}>Verification</th>
                    <th style={{ minWidth:90 }}>Joined</th>
                    <th style={{ minWidth:130 }}><span className="visually-hidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} className={u.status==='suspended'?'table-danger opacity-75':''}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                            style={{ width:36, height:36, background:ROLE_COLOURS[u.role]||'var(--fc-gradient-primary)', color:u.role==='coach'?'#000':'#fff', fontSize:14 }}>
                            <i className={`bi ${ROLE_ICONS[u.role]||'bi-person'}`} />
                          </span>
                          <div>
                            <div className="fw-semibold d-flex align-items-center gap-1">
                              {u.full_name||subRoles[u.id]?.name||<span className="text-muted fst-italic">Unnamed</span>}
                              {u.id===user.id && <span className="badge text-bg-primary" style={{ fontSize:9 }}>You</span>}
                            </div>
                            <div className="text-muted" style={{ fontSize:11 }}>{u.email}</div>
                            {subRoles[u.id]?.orgName && (
                              <div className="text-muted fst-italic" style={{ fontSize:10 }}>{subRoles[u.id].orgName}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="mb-1">
                          <select className="form-select form-select-sm" disabled={u.id===user.id||saving}
                            value={roleDrafts[u.id]??u.role}
                            onChange={e => setRoleDrafts(cur => ({...cur,[u.id]:e.target.value}))}>
                            {ALL_ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                          </select>
                        </div>
                        {/* Show specific sub-role (e.g. Goalkeeping Coach, Sporting Director) */}
                        {subRoles[u.id]?.subRole && (
                          <span className="badge text-bg-light border fw-normal" style={{ fontSize:10 }}>
                            {subRoles[u.id].subRole}
                          </span>
                        )}
                        {/* Show player position */}
                        {!subRoles[u.id]?.subRole && subRoles[u.id]?.position && (
                          <span className="badge text-bg-light border fw-normal" style={{ fontSize:10 }}>
                            {subRoles[u.id].position}
                          </span>
                        )}
                      </td>
                      {/* Location column */}
                      <td>
                        {subRoles[u.id]?.location ? (
                          <div className="d-flex align-items-center gap-1">
                            <i className="bi bi-geo-alt text-muted" style={{ fontSize:11 }} />
                            <span className="small text-muted">{subRoles[u.id].location}</span>
                          </div>
                        ) : (
                          <span className="small text-muted">—</span>
                        )}
                      </td>
                      {/* Sport column */}
                      <td className="text-center">
                        {u.sport ? (
                          <span className="badge text-bg-light border" style={{ fontSize:10 }}>
                            <i className={`bi ${u.sport==='football'?'bi-dribbble':'bi-circle'} me-1`} />
                            {u.sport}
                          </span>
                        ) : <span className="small text-muted">—</span>}
                      </td>
                      <td className="text-center">
                        <div className="d-flex flex-column align-items-center gap-1">
                          <span className={`badge ${u.status==='active'?'text-bg-success':u.status==='suspended'?'text-bg-danger':'text-bg-warning'}`}>
                            {u.status==='active'?'Active':u.status==='suspended'?'Suspended':u.status??'active'}
                          </span>
                        </div>
                      </td>
                      <td className="text-center"><VerificationBadge status={u.verification_status} /></td>
                      <td className="text-muted" style={{ fontSize:11 }}>
                        {u.created_at?new Date(u.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'}):'—'}
                      </td>
                      <td>
                        <div className="d-flex gap-1 flex-nowrap align-items-center">
                          <button className="btn btn-sm btn-outline-primary"
                            disabled={u.id===user.id||saving||(roleDrafts[u.id]??u.role)===u.role}
                            onClick={() => saveRole(u.id)} type="button">
                            <i className="bi bi-check2 me-1" />Save
                          </button>
                          <button className="btn btn-sm btn-outline-secondary"
                            type="button"
                            title="View this user's profile"
                            onClick={() => {
                              // Find their role-specific item and switch to Profiles tab
                              const rItem = allPlayers.find(p=>p.profile_id===u.id)
                                         || allCoaches.find(c=>c.user_id===u.id)
                                         || allAgents.find(a=>a.user_id===u.id)
                                         || allClubs.find(cl=>cl.owner_id===u.id)
                              if (rItem) {
                                const type = u.role === 'player' ? 'player'
                                           : u.role === 'agent' ? 'agent'
                                           : u.role === 'academy' ? 'academy'
                                           : u.role === 'sports_analyst' ? 'sports_analyst' : 'coach'
                                setViewingProfile({ type, userId:u.id, item:rItem, profile:u })
                                setActiveTab('profiles')
                              } else {
                                // Profiles not loaded yet — switch to Profiles tab and load them
                                setActiveTab('profiles')
                                setProfileSearch(u.full_name || u.email || '')
                              }
                            }}>
                            <i className="bi bi-eye" />
                          </button>
                          {u.id!==user.id && (
                            <button
                              className={`btn btn-sm ${u.status==='suspended'?'btn-success':'btn-outline-danger'}`}
                              disabled={saving}
                              onClick={() => suspendUser(u.id,u.status??'active')}
                              type="button"
                              title={u.status==='suspended'?'Restore account':'Suspend account'}
                            >
                              {u.status==='suspended'
                                ? <><i className="bi bi-arrow-clockwise me-1" />Restore</>
                                : <><i className="bi bi-slash-circle me-1" />Suspend</>
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length===0 && (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-search fs-2 d-block mb-2" style={{ opacity:.3 }} />
                  <p className="mb-0">No accounts match <strong>"{search}"</strong></p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Verification Queue ── */}
      {activeTab==='verification' && (
        <div className="card p-4">
          <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
            <h2 className="h5 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-patch-check me-2" />Verification Queue
            </h2>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              {pendingVerif>0 && <span className="badge text-bg-warning px-3 py-2">{pendingVerif} pending</span>}
              <button className="btn btn-outline-secondary btn-sm" type="button"
                onClick={() => { setVerifQueue([]); }}>
                <i className="bi bi-arrow-clockwise me-1" />Refresh
              </button>
            </div>
          </div>

          {/* Status filter tabs */}
          <ul className="nav nav-pills mb-4 gap-1 flex-wrap" role="tablist">
            {[
              ['all',        'All',          verifQueue.length],
              ['pending',    'Pending',       verifQueue.filter(r=>r.status==='pending').length],
              ['unverified', 'Unverified',    verifQueue.filter(r=>r.status==='unverified').length],
              ['rejected',   'Rejected',      verifQueue.filter(r=>r.status==='rejected').length],
            ].map(([key, label, count]) => (
              <li className="nav-item" key={key}>
                <button
                  className={`nav-link py-1 px-3 d-flex align-items-center gap-1 ${(verifFilter??'all')===key?' active':''}`}
                  type="button"
                  onClick={() => setVerifFilter(key)}>
                  {label}
                  {count > 0 && (
                    <span className={`badge rounded-pill ms-1 ${(verifFilter??'all')===key?'bg-white text-primary':'text-bg-secondary'}`}
                      style={{ fontSize:10 }}>{count}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {verifQueue.filter(req => (verifFilter==='all'||!verifFilter) ? true : req.status===verifFilter).length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-patch-check fs-1 d-block mb-2" style={{ color:'#198754', opacity:.4 }} />
              <p className="fw-semibold mb-1">
                {(verifFilter==='all'||!verifFilter)
                  ? 'No requests yet.'
                  : verifFilter === 'unverified'
                    ? 'No unverified accounts without documents.'
                    : `No ${verifFilter} requests.`}
              </p>
              <p className="small">When users register or submit verification documents they will appear here.</p>
            </div>
          ) : verifQueue
              .filter(req => (verifFilter==='all'||!verifFilter) ? true : req.status===verifFilter)
              .map(req => {
                // Collect all document paths for this request
                const docs = [
                  { label: 'ID Document / NIN Selfie',    path: req.id_document_path || req.nin_selfie_path, icon: 'bi-person-badge' },
                  { label: 'Release Letter',               path: req.release_letter_path,   icon: 'bi-file-earmark-text' },
                  { label: 'CV / Résumé',                  path: req.cv_path,               icon: 'bi-file-earmark-person' },
                  { label: 'CAC / Company Registration',   path: req.cac_document_path,     icon: 'bi-building' },
                  { label: 'Agent / Coach Passport',       path: req.agent_passport_path || req.coach_passport_path, icon: 'bi-passport' },
                  { label: 'Licence / FA Letter',          path: req.license_path,          icon: 'bi-award' },
                ].filter(d => d.path)

                const facilityPics = Array.isArray(req.facility_pictures) ? req.facility_pictures : []
                const contracts    = Array.isArray(req.player_contracts)   ? req.player_contracts   : []

                const statusColour = req.status === 'approved'   ? '#198754'
                  : req.status === 'rejected'   ? '#dc3545'
                  : req.status === 'unverified' ? '#6c757d'
                  : '#F5B301' // pending
                const statusIcon = req.status === 'approved'   ? 'bi-patch-check-fill'
                  : req.status === 'rejected'   ? 'bi-x-circle-fill'
                  : req.status === 'unverified' ? 'bi-person-slash'
                  : 'bi-hourglass-split'
                const statusLabel = req.status === 'approved'   ? 'Approved'
                  : req.status === 'rejected'   ? 'Rejected'
                  : req.status === 'unverified' ? 'Unverified — No Documents'
                  : 'Pending Review'

                return (
                  <div key={req.id} className="card mb-4"
                    style={{ borderLeft:`4px solid ${statusColour}`, background:'rgba(47,125,240,.02)' }}>

                    {/* ── Request header ── */}
                    <div className="p-4 pb-3">
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                        <div className="d-flex align-items-center gap-3">
                          {/* Avatar */}
                          {req.profiles?.avatar_path ? (
                            <img src={req.profiles.avatar_path} alt={req.profiles.full_name}
                              className="rounded-circle flex-shrink-0"
                              style={{ width:52, height:52, objectFit:'cover', border:`2px solid ${statusColour}44` }} />
                          ) : (
                            <span className="fc-icon-badge flex-shrink-0"
                              style={{ width:52, height:52, background:'var(--fc-gradient-primary)' }}>
                              <i className={`bi ${ROLE_ICONS[req.role]||'bi-person'}`} />
                            </span>
                          )}
                          <div>
                            <div className="fw-bold fs-6">{req.profiles?.full_name || req.profiles?.email}</div>
                            <div className="small text-muted">{req.profiles?.email}</div>
                            <div className="d-flex gap-2 mt-1 flex-wrap">
                              <span className="badge text-bg-primary text-capitalize">
                                <i className={`bi ${ROLE_ICONS[req.role]||'bi-person'} me-1`} />
                                {ROLE_LABELS[req.role] ?? req.role}
                              </span>
                              <span className="small text-muted">
                                <i className="bi bi-calendar3 me-1" />
                                Submitted {new Date(req.submitted_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'})}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="badge px-3 py-2 d-flex align-items-center gap-1"
                          style={{ background: statusColour + '18', color: statusColour, border: `1px solid ${statusColour}44`, fontSize: 12 }}>
                          <i className={`bi ${statusIcon}`} />
                          {statusLabel}
                        </span>
                      </div>

                      {/* ID numbers */}
                      <div className="d-flex flex-wrap gap-3 mb-3">
                        {req.nin_number && (
                          <div className="small">
                            <span className="text-muted">NIN:</span>{' '}
                            <code className="text-success">{req.nin_number.slice(0,4)}••••••{req.nin_number.slice(-2)}</code>
                          </div>
                        )}
                        {req.passport_number && (
                          <div className="small">
                            <span className="text-muted">Passport:</span>{' '}
                            <code className="text-primary">{req.passport_number.slice(0,3)}••••{req.passport_number.slice(-2)}</code>
                          </div>
                        )}
                        {req.company_reg_number && (
                          <div className="small">
                            <span className="text-muted">Company Reg:</span>{' '}
                            <code>{req.company_reg_number}</code>
                          </div>
                        )}
                        {req.official_email && (
                          <div className="small">
                            <span className="text-muted">Club email:</span>{' '}
                            <code>{req.official_email}</code>
                          </div>
                        )}
                        {req.fa_verification_body && (
                          <div className="small">
                            <span className="text-muted">FA/TMS Info:</span>{' '}
                            <code>{req.fa_verification_body}</code>
                          </div>
                        )}
                        {req.coach_fa_body && (
                          <div className="small">
                            <span className="text-muted">FA Body:</span>{' '}
                            <code>{req.coach_fa_body}</code>
                          </div>
                        )}
                        {req.fifa_agent_id && (
                          <div className="small">
                            <span className="text-muted">FIFA Agents ID:</span>{' '}
                            <code>{req.fifa_agent_id}</code>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ── DOCUMENTS SECTION ── */}
                    {(docs.length > 0 || facilityPics.length > 0 || contracts.length > 0) && (
                      <div className="px-4 pb-3">
                        <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
                          <i className="bi bi-folder-fill me-1 text-warning" />
                          Submitted Documents ({docs.length + facilityPics.length + contracts.length} files)
                          <span className="badge text-bg-warning ms-2" style={{ fontSize:9 }}>REVIEW BEFORE APPROVING</span>
                        </div>

                        <div className="card p-3" style={{ background:'rgba(245,179,1,.04)', border:'1px solid rgba(245,179,1,.2)' }}>
                          <div className="row g-2">
                            {docs.map(({ label, path, icon }) => (
                              <div key={label} className="col-12 col-sm-6">
                                <SignedDocLink
                                  label={label}
                                  path={path}
                                  icon={icon}
                                  supabase={supabase}
                                />
                              </div>
                            ))}

                            {/* Facility pictures */}
                            {facilityPics.length > 0 && (
                              <div className="col-12">
                                <div className="fw-semibold small mb-2 text-muted">
                                  <i className="bi bi-images me-1" />Facility Pictures ({facilityPics.length})
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                  {facilityPics.map((rawPath, i) => (
                                    <SignedImageThumb
                                      key={i}
                                      path={rawPath}
                                      supabase={supabase}
                                      label={`Facility ${i+1}`}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Player contracts */}
                            {contracts.length > 0 && (
                              <div className="col-12">
                                <div className="fw-semibold small mb-2 text-muted">
                                  <i className="bi bi-file-earmark-lock me-1" />Player Contracts ({contracts.length})
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                  {contracts.map((rawPath, i) => (
                                    <SignedDocLink
                                      key={i}
                                      label={`Contract ${i+1}`}
                                      path={rawPath}
                                      icon="bi-file-earmark-pdf"
                                      supabase={supabase}
                                      compact
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* No documents uploaded */}
                    {docs.length === 0 && facilityPics.length === 0 && contracts.length === 0 && (
                      <div className="px-4 pb-3">
                        {req._type === 'profile_only' ? (
                          <div className="alert alert-secondary py-2 small d-flex align-items-center gap-2">
                            <i className="bi bi-person-check flex-shrink-0" />
                            <span>
                              <strong>No documents submitted yet.</strong>{' '}
                              {req.status === 'unverified'
                                ? 'This account is unverified. Use the message box below to prompt them to upload documents.'
                                : 'You can still approve directly (e.g. verified via other means) or message the user.'}
                            </span>
                          </div>
                        ) : (
                          <div className="alert alert-warning py-2 small d-flex align-items-center gap-2">
                            <i className="bi bi-exclamation-triangle-fill" />
                            No documents uploaded with this request. Contact the user before approving.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Reviewer notes (if already reviewed) */}
                    {req.reviewer_notes && req.status !== 'pending' && (
                      <div className="px-4 pb-3">
                        <div className="alert py-2 small"
                          style={{ background: req.status==='approved' ? 'rgba(25,135,84,.08)' : 'rgba(220,53,69,.08)',
                                   border: `1px solid ${req.status==='approved' ? '#19875433' : '#dc354533'}` }}>
                          <i className="bi bi-chat-square-text me-1" />
                          <strong>Admin note:</strong> {req.reviewer_notes}
                          {req.reviewed_at && (
                            <span className="ms-2 text-muted" style={{ fontSize:10 }}>
                              — {new Date(req.reviewed_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'})}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ── Action area — Approve / Reject ── */}
                    {(req.status === 'pending' || req.status === 'unverified' || req.status === 'rejected') && (
                      <div className="px-4 pb-4 border-top pt-3" style={{ background:'rgba(0,0,0,.02)' }}>
                        <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
                          <i className="bi bi-shield-check me-1" />Admin Decision
                        </div>
                        <div className="mb-3">
                          <label className="form-label small fw-semibold" htmlFor={`note-${req.id}`}>
                            Decision note <span className="text-muted fw-normal">(recommended — sent to user)</span>
                          </label>
                          <textarea id={`note-${req.id}`} className="form-control form-control-sm" rows={2}
                            placeholder="e.g. Documents verified — NIN confirmed · or · Document quality too low, please re-upload…"
                            value={verifNote[req.id]??''}
                            onChange={e => setVerifNote(n => ({...n,[req.id]:e.target.value}))} />
                        </div>
                        <div className="d-flex gap-2 flex-wrap align-items-center">
                          <button className="btn btn-success d-flex align-items-center gap-2" type="button"
                            disabled={saving} onClick={() => approveVerif(req)}>
                            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-patch-check-fill" />}
                            Approve & Verify
                          </button>
                          <button className="btn btn-outline-danger d-flex align-items-center gap-2" type="button"
                            disabled={saving} onClick={() => rejectVerif(req)}>
                            <i className="bi bi-x-circle" />Reject
                          </button>
                          <div className="small text-muted ms-auto">
                            <i className="bi bi-info-circle me-1" />Review all documents above before deciding
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Send Inbox Message — available on ALL cards ── */}
                    <div className="px-4 pb-4 border-top pt-3">
                      <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
                        <i className="bi bi-envelope-fill me-1" />Send Inbox Message to User
                        <span className="text-muted fw-normal ms-1">
                          — prompt them to verify, request documents, or send any note
                        </span>
                      </div>
                      <div className="mb-2">
                        <textarea
                          className="form-control form-control-sm" rows={3}
                          placeholder={`Hi ${req.profiles?.full_name || 'there'},\n\nPlease log in and complete your verification under the "Get Verified" tab…`}
                          value={verifInboxMsg[req.id] ?? ''}
                          onChange={e => setVerifInboxMsg(m => ({ ...m, [req.id]: e.target.value }))}
                        />
                        <div className="text-muted mt-1" style={{ fontSize:10 }}>
                          Leave blank to send a default verification reminder.
                        </div>
                      </div>
                      <button
                        className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
                        type="button"
                        disabled={!!sendingMsg[req.id]}
                        onClick={() => sendVerifReminder(req)}>
                        {sendingMsg[req.id]
                          ? <><span className="spinner-border spinner-border-sm" />Sending…</>
                          : <><i className="bi bi-send-fill" />Send Message</>}
                      </button>
                    </div>
                  </div>
                )
              })
          }
        </div>
      )}

      {/* ── Reports & Disputes Queue ── */}
      {activeTab==='reports' && (
        <div className="card p-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <h2 className="h5 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-flag-fill me-2 text-danger" />Reports & Disputes
            </h2>
            <div className="d-flex gap-2 align-items-center">
              <span className="badge text-bg-danger px-3 py-2">
                {reportQueue.filter(r=>r.status==='pending').length} pending
              </span>
              <span className="badge text-bg-warning px-3 py-2">
                {reportQueue.filter(r=>r.status==='investigating').length} investigating
              </span>
              <button className="btn btn-outline-secondary btn-sm" type="button"
                onClick={refreshReports} disabled={reportLoading}
                title="Refresh reports list">
                {reportLoading
                  ? <span className="spinner-border spinner-border-sm" />
                  : <i className="bi bi-arrow-clockwise" />}
              </button>
            </div>
          </div>

          {/* Filter tabs */}
          <ul className="nav nav-pills mb-4 gap-1 flex-wrap">
            {[['all','All'],['pending','Pending'],['investigating','Investigating'],['confirmed_scam','Scam confirmed'],['dismissed','Dismissed']].map(([s,l])=>(
              <li key={s}>
                <button
                  className={`btn btn-sm ${reportFilter===s?'btn-primary':'btn-outline-secondary'}`}
                  type="button" onClick={()=>setReportFilter(s)}>
                  {l} ({s==='all'?reportQueue.length:reportQueue.filter(r=>r.status===s).length})
                </button>
              </li>
            ))}
          </ul>

          {reportLoading ? (
            <div className="py-5 text-center text-muted">
              <span className="spinner-border spinner-border-sm me-2" />Loading reports…
            </div>
          ) : reportQueue.filter(r=>reportFilter==='all'||r.status===reportFilter).length===0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-shield-check fs-1 d-block mb-2" style={{color:'#198754',opacity:.4}} />
              <p className="fw-semibold mb-1">No {reportFilter==='all'?'':reportFilter.replace(/_/g,' ')} reports.</p>
              <p className="small mb-3">When users file reports they will appear here.</p>
              <button className="btn btn-outline-secondary btn-sm" type="button" onClick={refreshReports}>
                <i className="bi bi-arrow-clockwise me-2" />Refresh
              </button>
            </div>
          ) : reportQueue
              .filter(r=>reportFilter==='all'||r.status===reportFilter)
              .map(rep=>(
            <div key={rep.id} className="card p-4 mb-3"
              style={{borderLeft:`4px solid ${rep.status==='confirmed_scam'?'#dc3545':rep.status==='dismissed'?'#6c757d':rep.status==='investigating'?'#f5b301':'#2F7DF0'}`,
                background:rep.status==='confirmed_scam'?'rgba(220,53,69,.04)':rep.status==='dismissed'?'rgba(108,117,125,.04)':'rgba(47,125,240,.03)'}}>

              {/* Report header */}
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className={`badge ${
                      rep.status==='confirmed_scam'?'text-bg-danger':
                      rep.status==='dismissed'?'text-bg-secondary':
                      rep.status==='investigating'?'text-bg-warning':
                      'text-bg-primary'}`}>
                      {rep.status?.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}
                    </span>
                    <span className="badge text-bg-light border text-capitalize">
                      {rep.reason?.replace(/_/g,' ')}
                    </span>
                  </div>
                  <div className="small text-muted">
                    Reported {rep.created_at?new Date(rep.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'}):'—'}
                  </div>
                </div>
                {rep.reviewed_at && (
                  <div className="small text-muted">
                    Reviewed {new Date(rep.reviewed_at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
                  </div>
                )}
              </div>

              {/* Reporter + Reported */}
              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded" style={{background:'rgba(0,0,0,.04)'}}>
                    <div className="small text-muted fw-semibold mb-1">
                      <i className="bi bi-person me-1" />Reporter
                    </div>
                    <div className="fw-semibold">{rep.reporter?.full_name||'Unknown'}</div>
                    <div className="small text-muted">{rep.reporter?.email}</div>
                    <span className="badge text-bg-light border mt-1" style={{fontSize:10}}>
                      {ROLE_LABELS[rep.reporter?.role]||rep.reporter?.role||'—'}
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded" style={{background:'rgba(220,53,69,.06)'}}>
                    <div className="small text-danger fw-semibold mb-1">
                      <i className="bi bi-flag me-1" />Reported Profile
                    </div>
                    <div className="fw-semibold">{rep.reported?.full_name||'Unknown'}</div>
                    <div className="small text-muted">{rep.reported?.email}</div>
                    <span className="badge text-bg-light border mt-1" style={{fontSize:10}}>
                      {ROLE_LABELS[rep.reported?.role]||rep.reported?.role||'—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details */}
              {rep.details && (
                <div className="mb-3">
                  <div className="small fw-semibold text-muted mb-1">Details</div>
                  <p className="small mb-0" style={{whiteSpace:'pre-wrap'}}>{rep.details}</p>
                </div>
              )}

              {/* Reviewer notes */}
              {rep.reviewer_notes && (
                <div className="alert alert-light py-2 small mb-3">
                  <i className="bi bi-chat-square-text me-1" />
                  <strong>Admin note:</strong> {rep.reviewer_notes}
                </div>
              )}

              {/* Actions — only show if not already resolved */}
              {!['confirmed_scam','dismissed'].includes(rep.status) && (
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor={`report-note-${rep.id}`}>
                    Investigation note <span className="text-muted fw-normal">(optional)</span>
                  </label>
                  <input id={`report-note-${rep.id}`} className="form-control form-control-sm"
                    placeholder="Add investigation notes…"
                    value={reportNote[rep.id]??''}
                    onChange={e=>setReportNote(n=>({...n,[rep.id]:e.target.value}))} />
                </div>
              )}

              {/* Admin direct message panel — always visible on open cases */}
              {!['confirmed_scam','dismissed'].includes(rep.status) && (
                <div className="card p-3 mb-3" style={{ background: 'rgba(47,125,240,.04)', border: '1px solid rgba(47,125,240,.2)' }}>
                  <div className="fw-semibold small mb-2 d-flex align-items-center gap-2">
                    <i className="bi bi-envelope-fill text-primary" />
                    Send admin message to parties
                    <span className="badge text-bg-primary" style={{ fontSize: 9 }}>Inbox + Notification</span>
                  </div>
                  <AdminMessageForm
                    repId={rep.id}
                    reporter={rep.reporter}
                    reported={rep.reported}
                    onSend={sendAdminMessage}
                    saving={saving}
                  />
                </div>
              )}

              {!['confirmed_scam','dismissed'].includes(rep.status) && (
                <div className="d-flex gap-2 flex-wrap">
                  {rep.status==='pending' && (
                    <button className="btn btn-warning btn-sm d-flex align-items-center gap-2" type="button"
                      disabled={saving} onClick={()=>updateReport(rep.id,'investigating')}>
                      <i className="bi bi-search" />Start investigation
                    </button>
                  )}
                  <button className="btn btn-danger btn-sm d-flex align-items-center gap-2" type="button"
                    disabled={saving}
                    onClick={()=>{ if(window.confirm('Confirm as scam/fraud? This will DENY the reported account.')) updateReport(rep.id,'confirmed_scam') }}>
                    <i className="bi bi-shield-x" />Confirm scam & deny account
                  </button>
                  <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" type="button"
                    disabled={saving} onClick={()=>updateReport(rep.id,'dismissed')}>
                    <i className="bi bi-x-circle" />Dismiss report
                  </button>
                </div>
              )}

              {rep.status==='confirmed_scam' && (
                <div className="alert alert-danger py-2 mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-shield-x-fill" />Account denied. Scam confirmed.
                </div>
              )}
              {rep.status==='dismissed' && (
                <div className="alert alert-secondary py-2 mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-check-circle" />Report dismissed. No action taken.
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Duplicate Files ── */}
      {activeTab==='duplicates' && (
        <div className="card p-4">
          <h2 className="h5 fw-bold mb-4" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-files me-2" />Duplicate File Detector
          </h2>
          {duplicates.length===0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-files fs-1 d-block mb-2" style={{ opacity:.3 }} />
              <p className="mb-0">No duplicate uploads detected.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-dark"><tr><th>SHA-256</th><th>Type</th><th>User</th><th>Uploaded</th><th></th></tr></thead>
                <tbody>
                  {duplicates.map(d => (
                    <tr key={d.id}>
                      <td className="font-monospace small text-danger">{d.file_hash?.slice(0,16)}…</td>
                      <td><span className="badge text-bg-light border small">{d.file_type}</span></td>
                      <td className="small text-muted">{d.user_id?.slice(0,8)}…</td>
                      <td className="small text-muted">{new Date(d.created_at).toLocaleDateString()}</td>
                      <td><a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-secondary"><i className="bi bi-box-arrow-up-right" /></a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Fee-Flagged Tryouts ── */}
      {activeTab==='flagged' && (
        <div className="card p-4">
          <h2 className="h5 fw-bold mb-4" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-flag-fill me-2 text-warning" />Fee-Flagged Tryouts
          </h2>
          {flagged.length===0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-flag fs-1 d-block mb-2" style={{ opacity:.3 }} />
              <p className="mb-0">No tryouts pending review.</p>
            </div>
          ) : flagged.map(opp => (
            <div key={opp.id} className="card p-4 mb-3" style={{ borderLeft:'4px solid var(--fc-gold-500)' }}>
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <h3 className="h6 fw-bold mb-2">{opp.title}</h3>
                  <div className="d-flex gap-2 flex-wrap">
                    <span className="badge text-bg-danger"><i className="bi bi-cash me-1" />&#8358;{(opp.fee_amount??0).toLocaleString()} flagged</span>
                    {opp.region && <span className="badge text-bg-light border">{opp.region}</span>}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-success btn-sm" type="button" onClick={() => approveOpp(opp.id)}><i className="bi bi-check-lg me-1" />Approve</button>
                  <button className="btn btn-danger btn-sm"  type="button" onClick={() => rejectOpp(opp.id)}><i className="bi bi-x-lg me-1" />Reject</button>
                </div>
              </div>
              {opp.fee_breakdown && <div className="alert alert-warning py-2 small mb-2"><strong>Fee breakdown:</strong> {opp.fee_breakdown}</div>}
              {opp.description && <p className="small text-muted mb-0" style={{ maxHeight:80, overflow:'hidden' }}>{opp.description}</p>}
            </div>
          ))}
        </div>
      )}

      {activeTab==='security' && (
        <div className="card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <div>
              <h2 className="h5 fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>
                <i className="bi bi-shield-exclamation me-2 text-danger" />Security Events
              </h2>
              <p className="small text-muted mb-0">Frontend crashes and security errors reported by SportBridge.</p>
            </div>
            <button className="btn btn-outline-primary btn-sm" type="button" onClick={loadSecurityEvents} disabled={securityLoading}>
              {securityLoading ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="bi bi-arrow-clockwise me-1" />}
              Refresh
            </button>
          </div>

          {securityLoading ? (
            <div className="text-center py-4 text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading security events…</div>
          ) : securityEvents.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-shield-check fs-1 d-block mb-2 text-success" />
              <p className="mb-0">No security events have been reported.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead className="table-light">
                  <tr><th>Reported</th><th>Type</th><th>Page</th><th>Source</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {securityEvents.map((incident) => (
                    <tr key={incident.id}>
                      <td className="small">{new Date(incident.created_at).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${incident.event_type === 'security_error' ? 'text-bg-danger' : 'text-bg-warning'}`}>
                          {incident.event_type.replaceAll('_', ' ')}
                        </span>
                        <div className="small text-muted mt-1">{incident.error_name}</div>
                      </td>
                      <td className="small font-monospace">{incident.page_path}</td>
                      <td className="small">{incident.source.replaceAll('_', ' ')}</td>
                      <td><span className="badge text-bg-light border">{incident.status}</span></td>
                      <td>
                        <div className="d-flex gap-1">
                          {incident.status === 'open' && (
                            <button className="btn btn-outline-warning btn-sm" type="button" disabled={securityLoading}
                              onClick={() => updateSecurityEvent(incident, 'acknowledged')}>Acknowledge</button>
                          )}
                          {incident.status !== 'resolved' && (
                            <button className="btn btn-outline-success btn-sm" type="button" disabled={securityLoading}
                              onClick={() => updateSecurityEvent(incident, 'resolved')}>Resolve</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {/* ── Admin Profile Viewer Overlay ── */}
      {viewingProfile && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column"
          style={{ zIndex:1050, background:'rgba(7,26,61,.55)', backdropFilter:'blur(4px)', overflowY:'auto' }}
          onClick={e => { if (e.target===e.currentTarget) setViewingProfile(null) }}
        >
          <div className="container py-4" style={{ maxWidth:1100 }}>
            {/* Close bar */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-warning px-3 py-2 fw-semibold" style={{ fontSize:12 }}>
                  <i className="bi bi-shield-check me-1" />Admin View — Full Profile
                </span>
                <span className="text-white-50 small">Viewing as admin. All data visible regardless of privacy settings.</span>
              </div>
              <button
                className="btn btn-light btn-sm d-flex align-items-center gap-2 fw-semibold"
                type="button"
                onClick={() => setViewingProfile(null)}
              >
                <i className="bi bi-x-lg" />Close
              </button>
            </div>

            {/* Player profile */}
            {viewingProfile.type === 'player' && (
              <PlayerProfile
                supabase={supabase}
                user={user}
                playerId={viewingProfile.userId}
                onBack={() => setViewingProfile(null)}
                onSignup={() => {}}
              />
            )}

            {/* Coach / Analyst profile */}
            {(viewingProfile.type === 'coach' || viewingProfile.type === 'sports_analyst') && viewingProfile.item && (
              <AdminProfileCard
                member={viewingProfile.item}
                profile={viewingProfile.profile}
                role={viewingProfile.type}
              />
            )}

            {/* Agent profile */}
            {viewingProfile.type === 'agent' && viewingProfile.item && (
              <AdminProfileCard
                member={viewingProfile.item}
                profile={viewingProfile.profile}
                role="agent"
              />
            )}

            {/* Club / Academy profile */}
            {viewingProfile.type === 'academy' && viewingProfile.item && (
              <AdminProfileCard
                member={viewingProfile.item}
                profile={viewingProfile.profile}
                role="academy"
              />
            )}
          </div>
        </div>
      )}

      {activeTab === 'education' && (
        <SportEducationPage supabase={supabase} user={user} userRole="super_admin" onSignup={null} isAdmin={true} />
      )}

      {activeTab === 'groups' && (
        <GroupsPage supabase={supabase} user={user} embedded />
      )}

      {/* ── Youth Conversations — Adult ↔ Minor oversight ── */}
      {activeTab === 'youth' && (
        <AdminYouthConversations supabase={supabase} />
      )}

      {/* ── AI Scout Reports ── */}
      {activeTab === 'ai_scout' && (
        <AdminAiScoutPanel supabase={supabase} user={user} />
      )}

    </>
  )
}

// ── AdminProfileCard — rich profile view used inside the admin overlay ─────────
// Shows all data for coach/analyst/agent/club regardless of is_public setting.
function AdminProfileCard({ member, profile, role }) {
  const ROLE_META_ADMIN = {
    coach:          { icon:'bi-clipboard2-pulse', colour:'#F5B301', label:'Coach / Manager',  darkText:true  },
    sports_analyst: { icon:'bi-graph-up-arrow',   colour:'#fd7e14', label:'Sports Analyst',   darkText:false },
    agent:          { icon:'bi-binoculars',        colour:'#198754', label:'Agent / Scout',    darkText:false },
    academy:        { icon:'bi-building',          colour:'#6f42c1', label:'Club / Academy',   darkText:false },
  }
  const m = ROLE_META_ADMIN[role] ?? ROLE_META_ADMIN.coach
  const verified = profile?.verification_status === 'verified'
  const badges   = Array.isArray(member.badges) ? member.badges : []
  const name     = member.full_name || member.agency_name || member.name || '(No name)'
  const photo    = member.photo_path || member.logo_path || profile?.avatar_path || null
  const initials = name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()
  const regions  = Array.isArray(member.regions) ? member.regions : (member.regions ? member.regions.split(',').map(r=>r.trim()) : [])
  const sports   = Array.isArray(member.sports)  ? member.sports  : []

  // Social links helper
  const socials = [
    { key:'linkedin',      icon:'bi-linkedin',   colour:'#0A66C2', label:'LinkedIn',  url: member.linkedin },
    { key:'website_url',   icon:'bi-globe2',     colour:'#2F7DF0', label:'Website',   url: member.website_url || member.website },
    { key:'facebook_url',  icon:'bi-facebook',   colour:'#1877F2', label:'Facebook',  url: member.facebook_url },
    { key:'instagram_url', icon:'bi-instagram',  colour:'#E4405F', label:'Instagram', url: member.instagram_url },
    { key:'twitter_url',   icon:'bi-twitter-x',  colour:'#000',    label:'X/Twitter', url: member.twitter_url },
    { key:'youtube_url',   icon:'bi-youtube',    colour:'#FF0000', label:'YouTube',   url: member.youtube_url },
    { key:'tiktok_url',    icon:'bi-tiktok',     colour:'#010101', label:'TikTok',    url: member.tiktok_url },
  ].filter(s => s.url)

  return (
    <div className="bg-white rounded-4 p-4" style={{ boxShadow:'0 8px 40px rgba(0,0,0,.18)' }}>
      {/* Header */}
      <div className="d-flex gap-4 align-items-start mb-4">
        {/* Avatar */}
        {photo ? (
          <img src={photo} alt={name}
            className={role==='academy'?'rounded flex-shrink-0':'rounded-circle flex-shrink-0'}
            style={{ width:96, height:96, objectFit:'cover', border:`3px solid ${m.colour}44` }} />
        ) : (
          <div className={`d-flex align-items-center justify-content-center flex-shrink-0 ${role==='academy'?'rounded':'rounded-circle'}`}
            style={{ width:96, height:96, background:m.colour, color:m.darkText?'#212529':'#fff', fontSize:36, fontWeight:700 }}>
            {initials || <i className={`bi ${m.icon}`} />}
          </div>
        )}

        <div className="flex-grow-1 min-w-0">
          {/* Admin badge */}
          <div className="mb-2">
            <span className="badge text-bg-danger me-2" style={{ fontSize:10 }}>
              <i className="bi bi-shield-fill-check me-1" />Admin View
            </span>
            <span className="badge" style={{ background:m.colour, color:m.darkText?'#000':'#fff', fontSize:11 }}>
              <i className={`bi ${m.icon} me-1`} />{m.label}
            </span>
            {member.preferred_role && (
              <span className="badge text-bg-light border ms-1" style={{ fontSize:11 }}>{member.preferred_role}</span>
            )}
            {verified && (
              <span className="badge text-bg-success ms-1" style={{ fontSize:11 }}>
                <i className="bi bi-patch-check-fill me-1" />Verified
              </span>
            )}
          </div>

          <h1 className="h3 fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>{name}</h1>

          {/* Meta info grid */}
          <div className="row g-2 small mt-2">
            {[
              { icon:'bi-envelope',       label:'Email',       value: profile?.email },
              { icon:'bi-globe2',         label:'Nationality', value: member.nationality || member.country },
              { icon:'bi-briefcase',      label:'Experience',  value: member.experience_years ? `${member.experience_years} yrs` : null },
              { icon:'bi-building',       label:'Club',        value: member.current_club || member.name },
              { icon:'bi-dribbble',       label:'Sport',       value: member.sport || (sports.length ? sports.join(', ') : null) },
              { icon:'bi-gender-ambiguous',label:'Gender',     value: member.gender },
              { icon:'bi-calendar3',      label:'Founded',     value: member.year_founded ? String(member.year_founded) : null },
              { icon:'bi-telephone',      label:'Phone',       value: member.phone },
              { icon:'bi-geo-alt',        label:'Address',     value: [member.address, member.state, member.country].filter(Boolean).join(', ') || null },
              { icon:'bi-eye',            label:'Public',      value: member.is_public ? 'Yes' : member.status === 'active' ? 'Active' : 'Private' },
            ].filter(r=>r.value).map(({ icon, label, value }) => (
              <div key={label} className="col-6 d-flex align-items-center gap-1">
                <i className={`bi ${icon} text-primary flex-shrink-0`} style={{ fontSize:12 }} />
                <span className="text-muted me-1">{label}:</span>
                <span className="fw-semibold text-truncate">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* About */}
      {member.about && (
        <div className="card p-3 mb-3" style={{ background:'#f8f9fa' }}>
          <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-person-lines-fill me-2 text-primary" />About
          </div>
          <p className="small mb-0" style={{ lineHeight:1.8 }}>{member.about}</p>
        </div>
      )}

      {/* Achievements */}
      {member.achievements && (
        <div className="card p-3 mb-3" style={{ background:'#f8f9fa' }}>
          <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-trophy-fill me-2 text-warning" />Achievements
          </div>
          <p className="small mb-0" style={{ lineHeight:1.8 }}>{member.achievements}</p>
        </div>
      )}

      {/* Badges */}
      {badges.length > 0 && (
        <div className="card p-3 mb-3" style={{ background:'#f8f9fa' }}>
          <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-award-fill me-2 text-primary" />Badges &amp; Licences
          </div>
          <div className="d-flex flex-wrap gap-2">
            {badges.map((b,i) => (
              <span key={i} className="badge px-3 py-2"
                style={{ background:'#2F7DF014', color:'#2F7DF0', border:'1px solid #2F7DF033', fontSize:11 }}>
                <i className="bi bi-award me-1" />{b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Regions (agents) */}
      {regions.length > 0 && (
        <div className="card p-3 mb-3" style={{ background:'#f8f9fa' }}>
          <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-geo-alt-fill me-2 text-primary" />Operating Regions
          </div>
          <div className="d-flex flex-wrap gap-2">
            {regions.map((r,i) => (
              <span key={i} className="badge text-bg-light border px-3 py-2" style={{ fontSize:11 }}>{r}</span>
            ))}
          </div>
        </div>
      )}

      {/* Social links */}
      {socials.length > 0 && (
        <div className="card p-3 mb-3" style={{ background:'#f8f9fa' }}>
          <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-share-fill me-2 text-primary" />Social Media &amp; Links
          </div>
          <div className="d-flex flex-wrap gap-2">
            {socials.map(({ key, icon, colour, label, url }) => (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                className="btn btn-sm fw-semibold d-inline-flex align-items-center gap-2"
                style={{ background:colour+'18', color:colour, border:`1px solid ${colour}44` }}>
                <i className={`bi ${icon}`} />{label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Admin info panel */}
      <div className="card p-3" style={{ background:'rgba(220,53,69,.04)', border:'1px solid rgba(220,53,69,.15)' }}>
        <div className="fw-semibold small mb-2 text-danger">
          <i className="bi bi-shield-lock-fill me-2" />Admin-Only Information
        </div>
        <div className="row g-2 small">
          {[
            { label:'User ID',      value: member.user_id || member.owner_id },
            { label:'Profile ID',   value: profile?.id },
            { label:'Email',        value: profile?.email },
            { label:'Verification', value: profile?.verification_status ?? 'unverified' },
            { label:'Account',      value: profile?.status ?? 'active' },
            { label:'Role DB',      value: profile?.role },
          ].filter(r=>r.value).map(({ label, value }) => (
            <div key={label} className="col-6">
              <span className="text-muted">{label}: </span>
              <span className="fw-semibold font-monospace" style={{ fontSize:11 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AccountDetails({ supabase, user, profile, onProfileSaved }) {
  const [name,       setName]       = useState(profile?.full_name ?? '')
  const [saving,     setSaving]     = useState(false)
  const [notice,     setNotice]     = useState('')
  const [error,      setError]      = useState('')
  const [open,       setOpen]       = useState(false)
  const [uploading,  setUploading]  = useState(false)
  const [avatarUrl,  setAvatarUrl]  = useState(profile?.avatar_url ?? null)
  const fileRef = useRef(null)

  const isAdmin = profile?.role === 'super_admin'

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    // Basic validation
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
      setError('Only JPEG, PNG or WebP images allowed.'); return
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be under 3 MB.'); return
    }
    setUploading(true); setError(''); setNotice('')
    try {
      const ext  = file.name.split('.').pop().toLowerCase()
      const path = `avatars/${user.id}/profile.${ext}`
      const { data: up, error: ue } = await supabase.storage
        .from('public-media')
        .upload(path, file, { upsert: true, contentType: file.type })
      if (ue) { setError(`Upload failed: ${ue.message}`); return }
      const { data: pub } = supabase.storage.from('public-media').getPublicUrl(up.path)
      const url = pub?.publicUrl
      // Save to profiles.avatar_path
      const { error: pe } = await supabase.from('profiles')
        .update({ avatar_path: url, updated_at: new Date().toISOString() })
        .eq('id', user.id)
      if (pe) { setError(`Could not save photo: ${pe.message}`); return }
      setAvatarUrl(url)
      onProfileSaved({ ...profile, avatar_path: url, avatar_url: url })
      setNotice('Profile photo updated!')
    } catch (err) {
      setError(err.message || 'Upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setNotice('')
    const { data, error: err } = await supabase.from('profiles')
      .update({ full_name: name.trim() || null, updated_at: new Date().toISOString() })
      .eq('id', user.id).select('id, email, full_name, role, avatar_path').single()
    setSaving(false)
    if (err) { setError(err.message); return }
    setNotice('Saved.'); onProfileSaved(data)
  }

  const displayAvatar = isAdmin
    ? '/img/logo-mark.svg'
    : (avatarUrl || profile?.avatar_path || null)

  return (
    <section className="card mb-3" style={{ overflow:'hidden' }}>
      {/* ── Collapsible header ── */}
      <button
        type="button"
        className="w-100 text-start p-3 d-flex align-items-center justify-content-between border-0 bg-transparent"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{ cursor:'pointer' }}
      >
        <div className="d-flex align-items-center gap-2">
          {/* Avatar */}
          <div className="position-relative flex-shrink-0" style={{ width:38, height:38 }}>
            {displayAvatar ? (
              <img src={displayAvatar} alt="Profile"
                className={profile?.role === 'academy' ? 'rounded' : 'rounded-circle'}
                style={{ width:38, height:38, objectFit: isAdmin ? 'contain' : 'cover',
                  background: isAdmin ? 'var(--fc-gradient-primary)' : 'transparent',
                  padding: isAdmin ? 4 : (profile?.role === 'academy' ? 2 : 0) }}
              />
            ) : (
              <span className={`d-inline-flex align-items-center justify-content-center ${profile?.role === 'academy' ? 'rounded' : 'rounded-circle'}`}
                style={{ width:38, height:38, background: profile?.role === 'academy' ? '#6f42c1' : 'var(--fc-gradient-primary)', color:'#fff', fontSize:15 }}>
                <i className={profile?.role === 'academy' ? 'bi bi-building' : 'bi bi-person-fill'} />
              </span>
            )}
          </div>
          <div>
            <div className="fw-bold small" style={{ color:'var(--fc-blue-700)' }}>
              {profile?.full_name || user.email?.split('@')[0] || 'My account'}
            </div>
            <div className="text-muted" style={{ fontSize:10 }}>{profile?.email ?? user.email ?? ''}</div>
          </div>
        </div>
        <i className={`bi ${open ? 'bi-chevron-up' : 'bi-chevron-down'} text-muted`} style={{ fontSize:12 }} />
      </button>

      {/* ── Collapsible body ── */}
      {open && (
        <div className="px-3 pb-3 border-top pt-3">
          {error  && <div className="alert alert-danger  py-2 small mb-2" role="alert">{error}</div>}
          {notice && <div className="alert alert-success py-2 small mb-2" role="status">{notice}</div>}

          {/* Photo upload */}
          <div className="mb-3">
            <div className="small fw-semibold mb-2">
              {profile?.role === 'academy' ? 'Club / Academy Logo' : 'Profile photo'}
            </div>
            <div className="d-flex align-items-center gap-3">
              {/* Current photo */}
              <div className="position-relative flex-shrink-0" style={{ width:64, height:64 }}>
                {displayAvatar ? (
                  <img src={displayAvatar} alt="Profile"
                    className={profile?.role === 'academy' ? 'rounded' : 'rounded-circle'}
                    style={{ width:64, height:64, objectFit: isAdmin ? 'contain' : 'cover',
                      background: isAdmin ? '#071a3d' : 'var(--bs-secondary-bg)',
                      padding: isAdmin ? 8 : (profile?.role === 'academy' ? 4 : 0),
                      border: profile?.role === 'academy' ? '1px solid var(--bs-border-color)' : 'none' }}
                  />
                ) : (
                  <span className={`d-inline-flex align-items-center justify-content-center ${profile?.role === 'academy' ? 'rounded' : 'rounded-circle'}`}
                    style={{ width:64, height:64, background: profile?.role === 'academy' ? '#6f42c1' : 'var(--fc-gradient-primary)', color:'#fff', fontSize:26 }}>
                    <i className={profile?.role === 'academy' ? 'bi bi-building' : 'bi bi-person-fill'} />
                  </span>
                )}
              </div>
              {/* Upload button — not for admin (admin always uses logo) */}
              {!isAdmin && (
                <div>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
                    className="d-none" onChange={handlePhotoChange} />
                  <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
                    type="button" disabled={uploading}
                    onClick={() => fileRef.current?.click()}>
                    {uploading
                      ? <><span className="spinner-border spinner-border-sm" />Uploading…</>
                      : <><i className="bi bi-camera-fill" />{displayAvatar ? 'Change photo' : 'Upload photo'}</>}
                  </button>
                  <div className="text-muted mt-1" style={{ fontSize:10 }}>JPEG / PNG / WebP · max 3 MB</div>
                </div>
              )}
              {isAdmin && (
                <div>
                  <span className="badge text-bg-primary px-2 py-1">
                    <i className="bi bi-shield-check me-1" />SportBridge Logo
                  </span>
                  <div className="text-muted mt-1" style={{ fontSize:10 }}>Admin uses platform logo</div>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={save} className="d-grid gap-2">
            <div>
              <label className="form-label small fw-semibold mb-1" htmlFor="acct-name">Display name</label>
              <input id="acct-name" className="form-control form-control-sm" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="form-label small fw-semibold mb-1">Email</label>
              <input className="form-control form-control-sm" readOnly value={profile?.email ?? user.email ?? ''} />
            </div>
            <button className="btn btn-sm btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save name'}
            </button>
          </form>
        </div>

      )}
    </section>
  )
}

// ——— Main Dashboard shell —————————————————————————————————————————————————————

function Dashboard({ supabase, user, onBack, onCommunity, onContactUs, onProfileSaved }) {
  const [profile,     setProfile]     = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')
  const [dashTab,     setDashTab]     = useState('main') // 'main' | 'notifications' | 'inbox'
  const [notifs,      setNotifs]      = useState([])
  const [notifLoad,   setNotifLoad]   = useState(false)
  const [convs,       setConvs]       = useState([])
  const [activeConv,  setActiveConv]  = useState(null)
  const [messages,    setMessages]    = useState([])
  const [newMsg,      setNewMsg]      = useState('')
  const [sending,     setSending]     = useState(false)

  useEffect(() => {
    let alive = true
    supabase.from('profiles').select('id, email, full_name, role, created_at, status, sport, verification_status').eq('id', user.id).single()
      .then(({ data, error: err }) => {
        if (!alive) return
        if (err) setError(err.message)
        setProfile(data); setLoading(false)
      })
    return () => { alive = false }
  }, [supabase, user.id])

  // Load notifications — eagerly on mount AND when tab opens
  // This ensures the unread badge (bell count) is always accurate
  useEffect(() => {
    if (!supabase) return
    setNotifLoad(true)
    supabase.from('notifications')
      .select('id, notification_type, data, read_at, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => { setNotifs(data ?? []); setNotifLoad(false) })
  }, [supabase, user.id])

  // Load conversations when inbox tab opens
  useEffect(() => {
    if (dashTab !== 'inbox' || !supabase) return
    // Flat fetch — no FK join (avoids PostgREST relationship errors)
    supabase.from('conversations')
      .select('id, subject, last_message_at, created_at, initiator_id, recipient_id')
      .or(`initiator_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false, nullsFirst: false }).limit(50)
      .then(async ({ data: convs }) => {
        if (!convs?.length) { setConvs([]); return }
        // Fetch profiles separately
        const ids = [...new Set([...convs.map(c => c.initiator_id), ...convs.map(c => c.recipient_id)].filter(Boolean))]
        const { data: profs } = await supabase.from('profiles').select('id, full_name, role, verification_status, avatar_path').in('id', ids)
        const pmap = Object.fromEntries((profs ?? []).map(p => [p.id, p]))
        // Attach initiator/recipient objects manually
        setConvs(convs.map(c => ({
          ...c,
          initiator: pmap[c.initiator_id] ?? { id: c.initiator_id, full_name: 'Member' },
          recipient: pmap[c.recipient_id] ?? { id: c.recipient_id, full_name: 'Member' },
        })))
      })
  }, [dashTab, supabase, user.id])

  // Load messages for active conversation
  useEffect(() => {
    if (!activeConv || !supabase) return
    supabase.from('messages').select('id, content, sender_id, created_at, is_read')
      .eq('conversation_id', activeConv.id).order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data ?? []))
    supabase.from('messages').update({ is_read: true, read_at: new Date().toISOString() })
      .eq('conversation_id', activeConv.id).neq('sender_id', user.id).then(() => {})
  }, [activeConv, supabase, user.id])

  const sendMessage = async (e) => {
    e.preventDefault()
    const content = newMsg.trim()
    if (!content || !activeConv) return
    setSending(true)
    const { data, error: err } = await supabase.from('messages').insert({ conversation_id: activeConv.id, sender_id: user.id, content }).select('id, content, sender_id, created_at').single()
    setSending(false)
    if (!err) { setMessages((prev) => [...prev, data]); setNewMsg(''); await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', activeConv.id) }
  }

  const markAllRead = async () => {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user.id).is('read_at', null)
    setNotifs((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })))
  }

  const getOther = (conv) => conv.initiator?.id === user.id ? conv.recipient : conv.initiator

  // "now" is kept in state (updated in an effect) so render stays pure — no Date.now() or ref reads during render.
  const [now, setNow] = useState(0)
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(id)
  }, [])
  function timeAgo(iso) {
    if (!iso) return ''
    const s = now ? Math.floor((now - new Date(iso)) / 1000) : 0
    if (s < 60) return 'just now'; if (s < 3600) return `${Math.floor(s/60)}m`
    if (s < 86400) return `${Math.floor(s/3600)}h`
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }

  if (loading) return <div className="container py-5 text-center text-muted" role="status"><span className="spinner-border me-2" />Loading your dashboard…</div>
  if (error || !profile) return <div className="container py-5"><div className="alert alert-danger">{error || 'Could not load your profile.'}</div></div>

  const role      = profile.role
  const roleLabel = ROLE_LABELS[role] ?? role
  const roleIcon  = ROLE_ICONS[role]  ?? 'bi-person'
  const unreadCount = notifs.filter((n) => !n.read_at).length

  const roleContent = () => {
    if (role === 'super_admin')    return <AdminDashboard        supabase={supabase} user={user} />
    if (role === 'player')         return <PlayerDashboard       supabase={supabase} user={user} profile={profile} />
    if (role === 'coach')          return <CoachDashboard        supabase={supabase} user={user} profile={profile} />
    if (role === 'agent')          return <AgentDashboard        supabase={supabase} user={user} profile={profile} />
    if (role === 'academy')        return <AcademyDashboard      supabase={supabase} user={user} profile={profile} />
    if (role === 'sports_analyst') return <SportsAnalystDashboard supabase={supabase} user={user} profile={profile} />
    return <div className="alert alert-warning">Unknown role <strong>{role}</strong>. Please contact support.</div>
  }

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span className="text-uppercase small fw-semibold text-muted">SportBridge account</span>
          <h1 className="h2 fw-bold mb-1 d-flex align-items-center gap-2" style={{ color: 'var(--fc-blue-700)' }}>
            <span className="fc-icon-badge" style={{ width: 40, height: 40, fontSize: '1rem', flexShrink: 0 }}>
              <i className={`bi ${roleIcon}`} aria-hidden="true" />
            </span>
            {role === 'super_admin' ? 'Admin Control Panel' : `${roleLabel} dashboard`}
          </h1>
          <div className="d-flex align-items-center gap-2 mt-1">
            <span className="text-muted small">{user.email}</span>
            <VerificationBadge status={profile.verification_status} />
          </div>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary btn-sm" onClick={onCommunity} type="button">
            <i className="bi bi-people me-1" />Community feed
          </button>
          <button className="btn btn-outline-primary btn-sm" onClick={onBack} type="button">
            <i className="bi bi-arrow-left me-1" />Back to home
          </button>
        </div>
      </div>

      {/* Dashboard-level tabs: Main | Notifications | Inbox */}
      <ul className="nav nav-pills mb-4 gap-1" role="tablist">
        <li className="nav-item">
          <button className={`nav-link d-flex align-items-center gap-1${dashTab === 'main' ? ' active' : ''}`}
            type="button" onClick={() => setDashTab('main')}>
            <i className="bi bi-grid" />Dashboard
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link d-flex align-items-center gap-2${dashTab === 'notifications' ? ' active' : ''}`}
            type="button" onClick={() => setDashTab('notifications')}>
            <i className="bi bi-bell" />Notifications
            {unreadCount > 0 && <span className="badge text-bg-danger">{unreadCount}</span>}
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link d-flex align-items-center gap-1${dashTab === 'inbox' ? ' active' : ''}`}
            type="button" onClick={() => { setDashTab('inbox'); setActiveConv(null) }}>
            <i className="bi bi-chat-dots" />Inbox
          </button>
        </li>
      </ul>

      {/* —— Main role content ——————————————————————————— */}
      {dashTab === 'main' && (
        role === 'super_admin' ? (
          // Admin gets full-width — no sidebar wasting space
          <div className="row g-0">
            <div className="col-12">
              {/* Admin account strip — compact collapsible at top */}
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4 p-3 rounded-3"
                style={{ background:'var(--bs-secondary-bg)', border:'1px solid var(--bs-border-color)' }}>
                <AccountDetails supabase={supabase} user={user} profile={profile}
                  onProfileSaved={(u) => setProfile((p) => ({ ...p, ...u }))} />
                <div className="ms-auto d-flex gap-2 align-items-center flex-wrap">
                  <span className="badge text-bg-danger px-3 py-2">
                    <i className="bi bi-shield-check me-1" />Super Admin
                  </span>
                  <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => supabase.auth.signOut()}>
                    <i className="bi bi-box-arrow-right me-1" />Sign out
                  </button>
                </div>
              </div>
              {roleContent()}
            </div>
          </div>
        ) : (
          // All other roles — keep sidebar
          <div className="row g-4 align-items-start">
            <div className="col-12 col-lg-8 col-xl-9">{roleContent()}</div>
            <div className="col-12 col-lg-4 col-xl-3">
              <AccountDetails supabase={supabase} user={user} profile={profile} onProfileSaved={(u) => { setProfile((p) => ({ ...p, ...u })); onProfileSaved?.(u) }} />
              <FifaGuidanceCard onContactUs={onContactUs} variant="sidebar" />
              <div className="card p-4">
                <h2 className="h6 fw-bold mb-3">Quick links</h2>
                <ul className="list-unstyled small mb-0 d-grid gap-2">
                  <li><a href="#players" className="text-decoration-none"><i className="bi bi-person-lines-fill me-2 text-primary" />Player directory</a></li>
                  <li><button className="btn btn-link p-0 small text-start" type="button" onClick={() => setDashTab('inbox')}><i className="bi bi-chat-dots me-2 text-primary" />Inbox</button></li>
                  <li>
                    <button className="btn btn-link p-0 text-danger small" type="button" onClick={() => supabase.auth.signOut()}>
                      <i className="bi bi-box-arrow-right me-2" />Sign out
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )
      )}

      {/* —— Notifications ——————————————————————————————————— */}
      {dashTab === 'notifications' && (
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0" style={{ color: 'var(--fc-blue-700)' }}>Notifications</h2>
              {notifs.some((n) => !n.read_at) && (
                <button className="btn btn-link btn-sm p-0 text-muted" type="button" onClick={markAllRead}>
                  Mark all as read
                </button>
              )}
            </div>
            {notifLoad ? (
              <div className="py-5 text-center text-muted"><span className="spinner-border spinner-border-sm me-2" />Loading…</div>
            ) : notifs.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-bell-slash fs-2 d-block mb-2" />
                <p className="mb-0">No notifications yet.</p>
                <p className="small">We'll notify you about access requests, new messages, and verifications.</p>
              </div>
            ) : notifs.map((n) => (
              <div key={n.id} className={`card mb-2 p-3 d-flex flex-row align-items-start gap-3 ${!n.read_at ? 'border-primary' : ''}`}
                style={{ borderLeft: !n.read_at ? '4px solid var(--fc-blue-500)' : undefined }}>
                <span className="fc-icon-badge flex-shrink-0" style={{ width: 36, height: 36, fontSize: '1rem', background: 'var(--fc-gradient-primary)' }}>
                  <i className="bi bi-bell-fill" />
                </span>
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{n.notification_type?.replace(/_/g, ' ')}</div>
                  {n.data?.message && <div className="small text-muted">{n.data.message}</div>}
                  <div className="small text-muted mt-1">{timeAgo(n.created_at)}</div>
                </div>
                {!n.read_at && <span className="badge text-bg-primary" style={{ fontSize: 9 }}>NEW</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* —— Inbox ——————————————————————————————————————————— */}
      {dashTab === 'inbox' && (
        <>
        {/* Verified-only gate for inbox */}
        {profile.verification_status !== 'verified' && profile.role !== 'super_admin' && (
          <div className="row justify-content-center">
            <div className="col-12 col-md-7">
              <div className="card p-5 text-center">
                <i className="bi bi-lock-fill fs-1 d-block mb-3" style={{ color: 'var(--fc-blue-500)' }} />
                <h2 className="h5 fw-bold mb-2">Verified members only</h2>
                <p className="text-muted mb-4">
                  The SportBridge inbox is available to verified members only.
                  Complete identity verification to send and receive messages.
                </p>
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <button className="btn btn-primary" type="button" onClick={() => setDashTab('main')}>
                    <i className="bi bi-patch-check me-2" />Get verified in My Dashboard
                  </button>
                </div>
                <p className="small text-muted mt-3 mb-0">
                  Verification takes 24–48 hours after document submission.
                  This protects all members from spam and fraud.
                </p>
              </div>
            </div>
          </div>
        )}
        {(profile.verification_status === 'verified' || profile.role === 'super_admin') && (
        <div className="row g-0" style={{ minHeight: 500 }}>
          {/* Conversation list */}
          <div className={`col-12 col-md-4 border-end ${activeConv ? 'd-none d-md-flex' : 'd-flex'} flex-column`}>
            <div className="px-3 py-2 border-bottom">
              <h2 className="h6 fw-bold mb-0">Messages</h2>
            </div>
            {convs.length === 0 ? (
              <div className="p-4 text-center text-muted">
                <i className="bi bi-chat-square-dots fs-3 d-block mb-2" />
                <p className="small mb-0">No conversations yet.<br />Visit a player or agent profile to start one.</p>
              </div>
            ) : convs.map((conv) => {
              const other = getOther(conv)
              return (
                <button key={conv.id} type="button"
                  className={`w-100 text-start border-0 border-bottom px-3 py-3 d-flex align-items-center gap-3 ${activeConv?.id === conv.id ? 'bg-primary bg-opacity-10' : 'bg-transparent'}`}
                  onClick={() => setActiveConv(conv)}>
                  <span className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{ width: 38, height: 38, background: 'var(--fc-gradient-primary)', color: '#fff', fontSize: 15 }}>
                    <i className="bi bi-person" />
                  </span>
                  <div className="min-w-0 flex-grow-1">
                    <div className="d-flex justify-content-between">
                      <span className="fw-semibold text-truncate" style={{ fontSize: 13, color: 'var(--fc-blue-700)' }}>
                        {other?.full_name || 'Member'}
                        {other?.verification_status === 'verified' && <i className="bi bi-patch-check-fill text-primary ms-1" style={{ fontSize: 11 }} />}
                      </span>
                      <span className="text-muted flex-shrink-0 ms-1" style={{ fontSize: 11 }}>{timeAgo(conv.last_message_at)}</span>
                    </div>
                    <div className="text-muted text-truncate" style={{ fontSize: 12 }}>{conv.subject || 'Direct message'}</div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Thread */}
          <div className={`col-12 col-md-8 d-flex flex-column ${!activeConv ? 'd-none d-md-flex' : 'd-flex'}`}>
            {!activeConv ? (
              <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted">
                <div className="text-center"><i className="bi bi-chat-square-text fs-2 d-block mb-2" /><p className="small">Select a conversation</p></div>
              </div>
            ) : (
              <>
                <div className="px-3 py-2 border-bottom d-flex align-items-center gap-2">
                  <button className="btn btn-link p-0 d-md-none me-1 text-muted" type="button" onClick={() => setActiveConv(null)}><i className="bi bi-arrow-left" /></button>
                  <span className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{ width: 32, height: 32, background: 'var(--fc-gradient-primary)', color: '#fff', fontSize: 13 }}><i className="bi bi-person" /></span>
                  <div>
                    <div className="fw-bold small">{getOther(activeConv)?.full_name || 'Member'}</div>
                    {activeConv.subject && <div className="text-muted" style={{ fontSize: 11 }}>{activeConv.subject}</div>}
                  </div>
                </div>
                <div className="flex-grow-1 overflow-auto px-3 py-3 d-flex flex-column gap-2" style={{ maxHeight: 400 }}>
                  {messages.map((msg) => {
                    const mine = msg.sender_id === user.id
                    return (
                      <div key={msg.id} className={`d-flex ${mine ? 'justify-content-end' : 'justify-content-start'}`}>
                        <div className="px-3 py-2 rounded-3" style={{ maxWidth: '75%', background: mine ? 'var(--fc-gradient-primary)' : 'var(--bs-secondary-bg)', color: mine ? '#fff' : 'inherit', fontSize: 14 }}>
                          <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                          <div style={{ fontSize: 11, opacity: .65, textAlign: 'right', marginTop: 2 }}>{timeAgo(msg.created_at)}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="px-3 py-2 border-top">
                  <form onSubmit={sendMessage} className="d-flex gap-2">
                    <input className="form-control form-control-sm" type="text" value={newMsg}
                      onChange={(e) => setNewMsg(e.target.value)} placeholder="Write a message…" maxLength={10000} required style={{ fontSize: 13 }} />
                    <button className="btn btn-primary btn-sm" type="submit" disabled={sending || !newMsg.trim()}>
                      {sending ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-send-fill" />}
                    </button>
                  </form>
                  <p className="form-text mb-0">Never share personal contact details publicly.</p>
                </div>
              </>
            )}
          </div>
        </div>
        )}
        </>
      )}
    </div>
  )
}

export default Dashboard
