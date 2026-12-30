/**
 * JobsPage.jsx — Public jobs board with full filter bar.
 * Desktop: sticky top filter bar.
 * Mobile: "Filters" button opens bottom-sheet drawer.
 */

import { useEffect, useRef, useState } from 'react'
import { FOOTBALL_POSITIONS, AGE_GROUPS, STAFF_ROLES, formatMoney } from './lib/features'
import { CityOptions } from './LocationOptions.jsx'
import FeeSafetyNotice from './FeeSafetyNotice.jsx'
import JobPostForm from './JobPostForm.jsx'

// ─── helpers ──────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="card p-4" style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>
      {[60, 40, 80, 50].map((w, i) => (
        <div key={i} className="rounded mb-2" style={{ height: i === 0 ? 18 : 12, width: `${w}%`, background: 'var(--bs-border-color)' }} />
      ))}
    </div>
  )
}

const BLANK = {
  q:          '',
  jobType:    '',   // player_needed | staff_needed | seeking_job
  position:   '',
  staffRole:  '',
  ageGroup:   '',
  region:     '',
  workType:   '',
  verifiedOnly: false,
}

const SORT_OPTIONS = [
  { value: 'newest',   label: 'Newest first'   },
  { value: 'salary',   label: 'Highest salary'  },
  { value: 'verified', label: 'Verified clubs first' },
]

// ─── component ────────────────────────────────────────────────────────────────
export default function JobsPage({ supabase, user, onSignup }) {
  const [jobs,        setJobs]        = useState([])
  const [loading,     setLoading]     = useState(true)
  const [total,       setTotal]       = useState(null)
  const [filters,     setFilters]     = useState(BLANK)
  const [sort,        setSort]        = useState('newest')
  const [drawerOpen,  setDrawerOpen]  = useState(false)
  const [applying,    setApplying]    = useState(null)   // job id currently being applied to
  const [applied,     setApplied]     = useState(new Set()) // job ids already applied
  const [error,       setError]       = useState('')
  const [isAdmin,     setIsAdmin]     = useState(false)
  const [editingJob,  setEditingJob]  = useState(null)
  const [refreshKey,  setRefreshKey]  = useState(0)
  const drawerRef = useRef(null)

  useEffect(() => {
    let alive = true
    if (!supabase || !user) { setIsAdmin(false); return () => { alive = false } }
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      .then(({ data, error: profileError }) => {
        if (!alive) return
        if (profileError) console.warn('Could not verify job-board admin role:', profileError.message)
        setIsAdmin(data?.role === 'super_admin' || data?.role === 'admin')
      })
    return () => { alive = false }
  }, [supabase, user])

  const closeJob = async (job) => {
    if (!supabase || !window.confirm('Close this job listing? It will be removed from the public board.')) return
    const { error: closeError } = await supabase.from('jobs').update({ status: 'closed' }).eq('id', job.id)
    if (closeError) { setError(`Could not close the job: ${closeError.message}`); return }
    setJobs((current) => current.filter((item) => item.id !== job.id))
    setTotal((current) => current == null ? current : Math.max(0, current - 1))
  }

  const handleApply = async (job) => {
    if (!user) { onSignup?.('player'); return }
    if (applied.has(job.id)) return
    if (!supabase) return
    const authorId = job.posted_by_user_id || job.posted_by
    setError('')
    setApplying(job.id)
    const { error: applyError } = await supabase.from('applications').insert({
      job_id:           job.id,
      applicant_user_id: user.id,
      status:           'pending',
      applied_at:       new Date().toISOString(),
    })
    setApplying(null)
    if (applyError) {
      setError(`Could not submit your application: ${applyError.message}`)
      return
    }
    setApplied((prev) => new Set([...prev, job.id]))
    if (authorId && authorId !== user.id) {
      try {
        let { data: ec, error: conversationError } = await supabase.from('conversations')
          .select('id')
          .eq('initiator_id', user.id)
          .eq('recipient_id', authorId)
          .maybeSingle()
        if (!ec && !conversationError) {
          const reverse = await supabase.from('conversations')
            .select('id')
            .eq('initiator_id', authorId)
            .eq('recipient_id', user.id)
            .maybeSingle()
          ec = reverse.data
          conversationError = reverse.error
        }
        if (conversationError) throw conversationError
        let cid = ec?.id
        if (!cid) { const { data: nc, error: createError } = await supabase.from('conversations').insert({ initiator_id: user.id, recipient_id: authorId, subject: 'Application: ' + (job.title || 'Job'), last_message_at: new Date().toISOString() }).select('id').single(); if (createError) throw createError; cid = nc?.id }
        if (cid) {
          const { error: messageError } = await supabase.from('messages').insert({ conversation_id: cid, sender_id: user.id, content: 'Hello, I have applied for your position: ' + (job.title || 'Job Opportunity') + '.\n\nPosition: ' + (job.player_position || job.staff_role || 'Open') + '\nRegion: ' + (job.region || '') + '\n\nPlease view my verified SportBridge profile.' })
          if (messageError) throw messageError
          const { error: conversationUpdateError } = await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', cid)
          if (conversationUpdateError) throw conversationUpdateError
          const { error: notificationError } = await supabase.from('notifications').insert({ user_id: authorId, notification_type: 'job_application', data: { message: 'New application for: ' + (job.title || 'your job'), job_id: job.id } })
          if (notificationError) throw notificationError
        }
      } catch (notificationError) {
        setError(`Your application was submitted, but we could not notify the job author: ${notificationError.message}`)
      }
    }
  }

  // close drawer on outside click / Escape
  useEffect(() => {
    const click = (e) => { if (drawerOpen && drawerRef.current && !drawerRef.current.contains(e.target)) setDrawerOpen(false) }
    const key   = (e) => { if (e.key === 'Escape') setDrawerOpen(false) }
    document.addEventListener('mousedown', click)
    window.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', click); window.removeEventListener('keydown', key) }
  }, [drawerOpen])

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let alive = true
    setLoading(true)
    setError('')

    const run = async () => {
      let q = supabase
        .from('jobs')
        .select(`id, title, description, job_type, player_position, staff_role, age_group, region, country, nationality, work_type, budget, salary, currency, free_agent_only, license_required, facility_pictures, club_cv_url, is_verified, status, created_at, club_id, posted_by, posted_by_user_id`, { count: 'exact' })
        .eq('status', 'open')

      if (filters.jobType)   q = q.eq('job_type', filters.jobType)
      if (filters.position)  q = q.eq('player_position', filters.position)
      if (filters.staffRole) q = q.eq('staff_role', filters.staffRole)
      if (filters.ageGroup)  q = q.eq('age_group', filters.ageGroup)
      if (filters.region)    q = q.ilike('region', `%${filters.region}%`)
      if (filters.workType)  q = q.eq('work_type', filters.workType)
      if (filters.q)         q = q.or(`title.ilike.%${filters.q}%,description.ilike.%${filters.q}%`)

      if (sort === 'newest')   q = q.order('created_at', { ascending: false })
      else if (sort === 'salary')   q = q.order('salary', { ascending: false, nullsFirst: false })
      else q = q.order('created_at', { ascending: false })

      q = q.limit(60)
      const { data, count, error } = await q
      if (!alive) return
      if (error) {
        setJobs([])
        setTotal(null)
        setError(`Could not load jobs: ${error.message}`)
      } else {
        const rj = data ?? []
        const cids = [...new Set(rj.map(j=>j.club_id).filter(Boolean))]
        let cm = {}
        if (cids.length > 0) { const { data: cr } = await supabase.from('clubs').select('id,name,verified_badge,country,logo_path').in('id',cids); (cr??[]).forEach(c=>{cm[c.id]=c}) }
        setJobs(rj.map(j=>({...j,clubs:j.club_id?(cm[j.club_id]??null):null})))
        setTotal(count ?? rj.length ?? 0)
      }
      setLoading(false)
    }
    run().catch((loadError) => {
      if (!alive) return
      setJobs([])
      setTotal(null)
      setError(`Could not load jobs: ${loadError.message}`)
      setLoading(false)
    })
    return () => { alive = false }
  }, [filters, sort, supabase, refreshKey])

  const upd = (field) => (val) => setFilters((f) => ({ ...f, [field]: val }))
  const reset = () => setFilters(BLANK)
  const activeCount = Object.entries(filters).filter(([k, v]) => k !== 'verifiedOnly' ? Boolean(v) : v).length

  const filterPanel = (
    <div className="row g-2">
      <div className="col-12 col-md-4 col-lg-3">
        <div className="input-group input-group-sm">
          <span className="input-group-text"><i className="bi bi-search" /></span>
          <input className="form-control" type="search" placeholder="Search jobs…" value={filters.q} onChange={(e) => upd('q')(e.target.value)} />
        </div>
      </div>
      <div className="col-6 col-md-3 col-lg-2">
        <select className="form-select form-select-sm" value={filters.jobType} onChange={(e) => upd('jobType')(e.target.value)} aria-label="Job type">
          <option value="">All types</option>
          <option value="player_needed">Player Needed</option>
          <option value="staff_needed">Staff Needed</option>
          <option value="seeking_job">Professionals seeking roles</option>
        </select>
      </div>
      {filters.jobType !== 'staff_needed' && (
        <div className="col-6 col-md-3 col-lg-2">
          <select className="form-select form-select-sm" value={filters.position} onChange={(e) => upd('position')(e.target.value)} aria-label="Position">
            <option value="">All positions</option>
            {FOOTBALL_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      )}
      {filters.jobType === 'staff_needed' && (
        <div className="col-6 col-md-3 col-lg-2">
          <select className="form-select form-select-sm" value={filters.staffRole} onChange={(e) => upd('staffRole')(e.target.value)} aria-label="Staff role">
            <option value="">All roles</option>
            {STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      )}
      <div className="col-6 col-md-2 col-lg-2">
        <select className="form-select form-select-sm" value={filters.ageGroup} onChange={(e) => upd('ageGroup')(e.target.value)} aria-label="Age group">
          <option value="">All ages</option>
          {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div className="col-6 col-md-2 col-lg-2">
        <select className="form-select form-select-sm" value={filters.region} onChange={(e) => upd('region')(e.target.value)} aria-label="Region">
          <option value="">All regions</option>
          <CityOptions />
        </select>
      </div>
      <div className="col-6 col-md-2 col-lg-2">
        <select className="form-select form-select-sm" value={filters.workType} onChange={(e) => upd('workType')(e.target.value)} aria-label="Work arrangement">
          <option value="">Any arrangement</option>
          <option value="full_time">Full-time</option>
          <option value="short_term">Short-term</option>
          <option value="loan">Loan</option>
          <option value="internship">Internship</option>
        </select>
      </div>
      <div className="col-6 col-md-2 col-lg-1">
        <select className="form-select form-select-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="col-auto d-flex align-items-center gap-3">
        <div className="form-check form-switch mb-0">
          <input className="form-check-input" type="checkbox" id="jobs-verified" checked={filters.verifiedOnly} onChange={(e) => upd('verifiedOnly')(e.target.checked)} />
          <label className="form-check-label small fw-semibold" htmlFor="jobs-verified">Verified clubs</label>
        </div>
        {activeCount > 0 && (
          <button className="btn btn-sm btn-outline-secondary" type="button" onClick={reset}>Reset</button>
        )}
      </div>
    </div>
  )

  return (
    <div className="container py-5" id="jobs-page">
      {/* Header */}
      <div className="mb-4">
        <span className="text-uppercase small fw-semibold text-muted">Opportunities</span>
        <h1 className="h2 fw-bold mb-1" style={{ color: 'var(--fc-blue-700)' }}>Football Job Board</h1>
        <p className="text-muted mb-0">Player and staff openings, plus verified professionals seeking roles.</p>
      </div>
      <FeeSafetyNotice />

      {/* Desktop sticky filter bar */}
      <div className="d-none d-md-block sb-filter-bar mb-4 py-3 px-0">
        {filterPanel}
      </div>

      {/* Mobile filter controls */}
      <div className="d-md-none mb-3">
        <div className="d-flex gap-2">
          <div className="flex-grow-1">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input className="form-control" type="search" placeholder="Search jobs…" value={filters.q} onChange={(e) => upd('q')(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 flex-shrink-0" type="button" onClick={() => setDrawerOpen(true)}>
            <i className="bi bi-sliders" />
            Filters
            {activeCount > 0 && <span className="badge text-bg-primary ms-1" style={{ fontSize: 10 }}>{activeCount}</span>}
          </button>
        </div>
      </div>

      {/* Mobile bottom-sheet */}
      {drawerOpen && <div className="sb-drawer-overlay d-md-none" onClick={() => setDrawerOpen(false)} />}
      <div ref={drawerRef} className={`sb-drawer d-md-none${drawerOpen ? '' : ' is-closed'}`} role="dialog" aria-label="Job filters">
        <div className="sb-drawer-handle" />
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="h5 fw-bold mb-0">Filter Jobs</h2>
          <button className="btn btn-link p-0 text-muted" type="button" onClick={() => setDrawerOpen(false)}><i className="bi bi-x-lg" /></button>
        </div>
        {filterPanel}
        <div className="d-flex gap-2 mt-4">
          <button className="btn btn-primary flex-fill" type="button" onClick={() => setDrawerOpen(false)}>
            Show {total ?? ''} results
          </button>
          <button className="btn btn-outline-secondary" type="button" onClick={reset}>Reset</button>
        </div>
      </div>

      {/* Results count */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="small text-muted">
          {loading ? 'Loading…' : total == null ? '' : `${total} job${total !== 1 ? 's' : ''} found`}
        </span>
      </div>

      {!supabase && <div className="alert alert-warning">Database not configured — job board unavailable.</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {/* Job cards */}
      {loading ? (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {Array.from({ length: 6 }).map((_, i) => <div className="col" key={i}><SkeletonCard /></div>)}
        </div>
      ) : error && jobs.length === 0 ? null : jobs.length === 0 ? (
        <div className="fc-empty-state">
          <i className="bi bi-briefcase display-4 text-muted d-block mb-3" />
          <h3 className="h5">No jobs match your filters</h3>
          <p className="text-muted">Try adjusting position, region or removing the verified-only filter.</p>
          <button className="btn btn-outline-primary" type="button" onClick={reset}>Clear filters</button>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {jobs.map((job) => {
            const isPlayer = job.job_type === 'player_needed'
            const isSeeking = job.job_type === 'seeking_job'
            const roleText = isPlayer ? job.player_position : job.staff_role
            const pay      = isPlayer ? job.budget : job.salary
            const club     = job.clubs
            // poster_profile removed (FK join causes ambiguous relationship error)
            // Use club.verified_badge for verification display
            const posterLabel = club?.name ?? 'SportBridge member'
            const canManage = Boolean(user && (isAdmin || job.posted_by_user_id === user.id || job.posted_by === user.id))

            return (
              <div className="col" key={job.id}>
                <article className="card h-100 p-4 fc-hover" style={{ cursor: 'default' }}>
                  {/* Club header */}
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 40, height: 40, background: 'var(--fc-gradient-primary)' }}>
                      <i className="bi bi-building text-white" style={{ fontSize: 18 }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="fw-bold small text-truncate" style={{ color: 'var(--fc-blue-700)' }}>
                        {club?.name ?? posterLabel}
                      </div>
                      {club?.verified_badge && (
                        <span className="badge text-bg-success d-inline-flex align-items-center gap-1" style={{ fontSize: 11 }}>
                          <i className="bi bi-patch-check-fill" aria-hidden="true" />
                          Verified Club
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Fee safety notice for all jobs */}

                  {/* Job type badge */}
                  <div className="d-flex gap-1 flex-wrap mb-2">
                    <span className={`badge ${isPlayer ? 'text-bg-primary' : 'text-bg-secondary'}`} style={{ fontSize: 10 }}>
                      {isSeeking ? 'Professional Seeking Role' : isPlayer ? 'Player Needed' : 'Staff Needed'}
                    </span>
                    {job.age_group && <span className="badge text-bg-light text-dark" style={{ fontSize: 10 }}>{job.age_group}</span>}
                    {job.free_agent_only && <span className="badge text-bg-warning text-dark" style={{ fontSize: 10 }}>Free agents only</span>}
                  </div>

                  <h2 className="h5 mb-1">{job.title}</h2>

                  {roleText && (
                    <div className="small fw-semibold text-primary mb-1">
                      <i className="bi bi-person-arms-up me-1" aria-hidden="true" />{roleText}
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-2 small text-muted mb-3">
                    {job.region && <span><i className="bi bi-geo-alt me-1" aria-hidden="true" />{job.region}</span>}
                    {job.country && <span><i className="bi bi-globe2 me-1" aria-hidden="true" />{job.country}</span>}
                    {job.nationality && <span><i className="bi bi-flag me-1" aria-hidden="true" />{job.nationality}</span>}
                    {job.work_type && <span><i className="bi bi-clock me-1" aria-hidden="true" />{job.work_type.replace(/_/g, ' ')}</span>}
                    {pay > 0 && <span><i className="bi bi-cash me-1" aria-hidden="true" />{formatMoney(pay, job.currency || 'NGN')}/mo</span>}
                    <span><i className="bi bi-clock me-1" aria-hidden="true" />{new Date(job.created_at).toLocaleDateString()}</span>
                  </div>

                  <p className="small text-muted mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {job.description}
                  </p>

                  <div className="mt-auto">
                    {canManage && (
                      <div className="d-flex gap-2 mb-2">
                        <button className="btn btn-outline-primary btn-sm flex-fill" type="button" onClick={() => setEditingJob(job)}>
                          <i className="bi bi-pencil me-1" />Edit
                        </button>
                        <button className="btn btn-outline-danger btn-sm flex-fill" type="button" onClick={() => closeJob(job)}>
                          <i className="bi bi-trash me-1" />Delete
                        </button>
                      </div>
                    )}
                    {user && (job.posted_by_user_id === user.id || job.posted_by === user.id) ? null : applied.has(job.id) ? (
                      <div className="btn btn-success btn-sm w-100 d-flex align-items-center justify-content-center gap-2" style={{ cursor: 'default' }}>
                        <i className="bi bi-check-circle-fill" aria-hidden="true" />Applied
                      </div>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
                        type="button"
                        disabled={applying === job.id}
                        onClick={() => handleApply(job)}
                      >
                        {applying === job.id
                          ? <><span className="spinner-border spinner-border-sm" />Applying…</>
                          : <><i className="bi bi-send-check-fill" aria-hidden="true" />{user ? 'Apply with my profile' : 'Sign in to apply'}</>}
                      </button>
                    )}
                  </div>
                </article>
                {editingJob?.id === job.id && (
                  <div className="modal d-block" role="dialog" aria-modal="true" aria-label="Edit job listing" style={{ background: 'rgba(0,0,0,.55)', zIndex: 1080 }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                      <div className="modal-content">
                        <div className="modal-header">
                          <h2 className="modal-title h5">Edit job listing</h2>
                          <button type="button" className="btn-close" aria-label="Close" onClick={() => setEditingJob(null)} />
                        </div>
                        <div className="modal-body">
                          <JobPostForm
                            key={editingJob.id}
                            supabase={supabase}
                            user={user}
                            profile={{ role: 'academy', verification_status: 'verified' }}
                            initialJob={editingJob}
                            onCancel={() => setEditingJob(null)}
                            onSaved={() => setRefreshKey((key) => key + 1)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
