/**
 * JobPostForm — Demo Flow 1
 * Club / Academy posts either a "Player Needed" or "Staff Needed" job.
 *
 * Security applied:
 * - Phone/email contact-info blocked in all text areas
 * - Facility pictures: validated (jpg/png/webp, 3 MB, max 5)
 * - Club CV / presentation: validated (pdf, 2 MB)
 * - All files hashed + duplicate-checked before upload
 */

import { useState, useEffect } from 'react'
import {
  FOOTBALL_POSITIONS,
  AGE_GROUPS,
  COUNTRIES,
  STAFF_ROLES,
  CURRENCIES,
  containsFraudKeywords,
} from './lib/features'
import { CityOptions, CountryOptions } from './LocationOptions.jsx'
import { blockContactInfo, validateImage, validateCV, guardedUpload } from './lib/uploadGuards'

// ─── helpers ──────────────────────────────────────────────────────────────────

function Field({ label, col = 'col-12 col-md-6', required, hint, children }) {
  return (
    <div className={col}>
      <label className="form-label fw-semibold" style={{ fontSize: 13 }}>
        {label}{required && <span className="text-danger ms-1" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && <div className="form-text">{hint}</div>}
    </div>
  )
}

const BLANK = {
  jobType:     'player_needed',
  // Player needed
  position:    '',
  ageGroup:    '',
  region:      '',
  budget:      '',
  currency:    'USD',
  freeAgentOnly: false,
  country:     '',
  nationality: '',
  workType:    'full_time',
  // Staff needed
  staffRole:   '',
  licenseRequired: false,
  ageGroupToCoach: '',
  salary:      '',
  // Common
  description: '',
  skipFeedPost: false,
}

export default function JobPostForm({ supabase, user, profile, onVerify, onSaved, initialJob, onCancel }) {
  const [form,      setForm]      = useState(() => ({
    ...BLANK,
    jobType: ['coach', 'sports_analyst'].includes(profile?.role) ? 'seeking_job' : 'player_needed',
    ...(initialJob ? {
      jobType: initialJob.job_type || 'player_needed',
      position: initialJob.player_position || '',
      ageGroup: initialJob.age_group || '',
      region: initialJob.region || '',
      budget: initialJob.budget ?? '',
      currency: initialJob.currency || 'USD',
      freeAgentOnly: Boolean(initialJob.free_agent_only),
      country: initialJob.country || '',
      nationality: initialJob.nationality || '',
      workType: initialJob.work_type || 'full_time',
      staffRole: initialJob.staff_role || '',
      licenseRequired: Boolean(initialJob.license_required),
      ageGroupToCoach: initialJob.job_type === 'player_needed' ? '' : initialJob.age_group || '',
      salary: initialJob.salary ?? '',
      description: initialJob.description || '',
    } : {}),
  }))
  const [images,    setImages]    = useState([])
  const [clubCv,    setClubCv]    = useState(null)
  const [clubId,    setClubId]    = useState(null)  // resolved on mount
  const [saving,    setSaving]    = useState(false)
  const [error,     setError]     = useState('')
  const [notice,    setNotice]    = useState('')

  // Resolve the club_id for this user (academy owners have a linked club)
  useEffect(() => {
    if (!supabase || !user) return
    supabase.from('clubs').select('id').eq('owner_id', user.id).maybeSingle()
      .then(({ data }) => { if (data) setClubId(data.id) })
  }, [supabase, user])

  const upd = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  // ── image picker ─────────────────────────────────────────────────────────────
  const pickImages = (e) => {
    const files = Array.from(e.target.files ?? [])
    const next = [...images]
    for (const file of files) {
      const result = validateImage(file, next.length)
      if (!result.ok) {
        next.push({ file, preview: null, error: result.error })
      } else {
        next.push({ file, preview: URL.createObjectURL(file), error: null })
      }
      if (next.length >= 5) break
    }
    setImages(next)
    e.target.value = ''
  }

  const removeImage = (i) => {
    setImages((prev) => {
      if (prev[i]?.preview) URL.revokeObjectURL(prev[i].preview)
      return prev.filter((_, idx) => idx !== i)
    })
  }

  // ── club CV picker ────────────────────────────────────────────────────────────
  const pickClubCv = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const result = await validateCV(file)  // async — checks magic bytes
    setClubCv({ file: result.ok ? file : null, name: file.name, error: result.ok ? null : result.error })
  }

  // ── submit ───────────────────────────────────────────────────────────────────
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!initialJob && profile?.verification_status !== 'verified') {
      setError('Complete verification before posting a job or job-seeker listing.')
      return
    }

    // Role guard: only coaches and analysts can post seeking_job
    if (form.jobType === 'seeking_job' && !['coach', 'sports_analyst'].includes(profile?.role)) {
      setError('Only coaches and sports analysts can post job-seeking listings.')
      return
    }

    // Contact-info guard on description
    const ciErr = blockContactInfo(form.description, 'Description')
    if (ciErr) { setError(ciErr); return }

    // Fraud keyword guard on description
    if (containsFraudKeywords(form.description)) {
      setError('Your description contains language associated with fraudulent tryout fees ("guaranteed selection", "pay to be selected", etc.). Please remove these phrases and resubmit.')
      return
    }

    // Block any images with validation errors
    const badImg = images.find((i) => i.error)
    if (badImg) { setError(`Image error: ${badImg.error}`); return }

    if (clubCv?.error) { setError(`Club CV error: ${clubCv.error}`); return }

    // Required fields
    if (form.jobType === 'player_needed' && !form.position) { setError('Position is required for a Player Needed job.'); return }
    if (form.jobType !== 'player_needed' && !form.staffRole) { setError('Staff role is required.'); return }
    if (!form.region) { setError('Region is required.'); return }
    if (!form.description.trim()) { setError('Description is required.'); return }

    setSaving(true)

    try {
      // Upload facility images
      const imageUrls = []
      for (const img of images) {
        if (!img.file || img.error) continue
        const result = await guardedUpload(
          supabase, img.file, 'public-media',
          `jobs/${user.id}/`, 'image', user.id, imageUrls.length
        )
        if (!result.ok) { setError(result.error); setSaving(false); return }
        imageUrls.push(result.url)
      }

      // Upload club CV
      let clubCvUrl = null
      if (clubCv?.file) {
        const result = await guardedUpload(
          supabase, clubCv.file, 'private-documents',
          `club-cv/${user.id}/`, 'cv', user.id, 0
        )
        if (!result.ok) { setError(result.error); setSaving(false); return }
        clubCvUrl = result.url
      }

      // Insert job
      const payload = {
        posted_by:           initialJob?.posted_by || user.id,
        posted_by_user_id:   initialJob?.posted_by_user_id || user.id,
        title: (form.jobType === 'player_needed' ? 'Player Needed: ' + (form.position || 'Open') : form.jobType === 'staff_needed' ? 'Staff Needed: ' + (form.staffRole || 'Role') : 'Seeking: ' + (form.staffRole || 'Role')).slice(0, 200),
        club_id:             initialJob?.club_id || clubId || null,
        sport:               'football',
        job_type:            form.jobType,
        player_position:     form.jobType === 'player_needed' ? form.position     : null,
        staff_role:          form.jobType !== 'player_needed' ? form.staffRole    : null,
        age_group:           form.jobType === 'player_needed' ? form.ageGroup     : form.ageGroupToCoach,
        region:              form.region,
        country:             form.country.trim() || null,
        nationality:         form.nationality.trim() || null,
        work_type:           form.workType,
        budget:              form.jobType === 'player_needed' && form.budget ? Number(form.budget)   : null,
        salary:              form.jobType !== 'player_needed' && form.salary ? Number(form.salary)   : null,
        currency:            form.currency,
        free_agent_only:     form.jobType === 'player_needed' ? form.freeAgentOnly : false,
        license_required:    form.jobType === 'staff_needed'  ? form.licenseRequired : false,
        description:         form.description.trim(),
        facility_pictures:   [...(initialJob?.facility_pictures || []), ...imageUrls],
        club_cv_url:         clubCvUrl || initialJob?.club_cv_url || null,
        status:              'open',
        is_verified:         initialJob?.is_verified ?? false,
        ...(initialJob ? {} : { created_at: new Date().toISOString() }),
      }

      const { error: dbErr } = initialJob
        ? await supabase.from('jobs').update(payload).eq('id', initialJob.id)
        : await supabase.from('jobs').insert(payload)
      if (dbErr) { setError(dbErr.message); setSaving(false); return }

      if (!initialJob && !form.skipFeedPost) {
        const feedContent = [
          '⚽ New Job Opportunity',
          '',
          'Title: ' + payload.title,
          'Role: ' + (form.jobType === 'player_needed' ? form.position : form.staffRole),
          'Region: ' + form.region,
          '',
          'See the SportBridge Jobs board for details.',
        ].join('\n')
        const { error: feedError } = await supabase.from('feed_posts').insert({
          author_id: user.id,
          sport: 'football',
          content: feedContent,
          media_urls: imageUrls.map((url) => ({ url, type: 'image' })),
          visibility: 'public',
          status: 'published',
        })
        if (feedError) console.warn('Could not publish job feed post:', feedError.message)
      }

      setForm({ ...BLANK, jobType: ['coach', 'sports_analyst'].includes(profile.role) ? 'seeking_job' : 'player_needed' })
      setImages([])
      setClubCv(null)
      setNotice(initialJob ? 'Job updated successfully!' : 'Job posted successfully!')
      if (initialJob) onCancel?.()
      onSaved?.()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!initialJob && profile?.verification_status !== 'verified') {
    return (
      <div className="alert alert-warning d-flex justify-content-between align-items-center gap-3">
        <span>Verify your account before posting job openings or job-seeker availability.</span>
        <button className="btn btn-sm btn-primary flex-shrink-0" type="button" onClick={onVerify}>Get verified</button>
      </div>
    )
  }

  const jobTypes = initialJob
    ? [{ v: form.jobType, label: form.jobType === 'player_needed' ? 'Player Needed' : form.jobType === 'staff_needed' ? 'Staff Needed' : 'I am seeking a role', icon: 'bi-briefcase' }]
    : profile.role === 'academy'
    ? [
        { v: 'player_needed', label: 'Player Needed', icon: 'bi-person-arms-up' },
        { v: 'staff_needed', label: 'Staff Needed', icon: 'bi-clipboard2-pulse' },
      ]
    : profile.role === 'agent'
      ? [{ v: 'player_needed', label: 'Player Needed', icon: 'bi-person-arms-up' }]
      : [{ v: 'seeking_job', label: 'I am seeking a role', icon: 'bi-person-workspace' }]

  return (
    <form onSubmit={submit} noValidate>
      {/* Job type toggle */}
      <div className="d-flex gap-2 mb-4">
        {jobTypes.map(({ v, label, icon }) => (
          <button
            key={v}
            type="button"
            className={`btn flex-fill d-flex align-items-center justify-content-center gap-2 ${form.jobType === v ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setForm((f) => ({ ...f, jobType: v }))}
            aria-pressed={form.jobType === v}
          >
            <i className={`bi ${icon}`} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {error  && <div className="alert alert-danger  mb-3" role="alert">{error}</div>}
      {notice && <div className="alert alert-success mb-3" role="status">{notice}</div>}

      {/* Anti-scam notice for all job posts */}
      <div className="alert mb-3 d-flex gap-2" style={{ background: 'rgba(220,53,69,.06)', border: '1.5px solid rgba(220,53,69,.28)', borderRadius: 8 }} role="note">
        <i className="bi bi-shield-check text-danger flex-shrink-0 mt-1" aria-hidden="true" />
        <div className="small">
          <strong>Reminder:</strong> Never request payment from applicants. Legitimate jobs never charge candidates.
          Any club found collecting fees from players or coaches will be permanently removed.
        </div>
      </div>

      <div className="row g-3">
        {/* ── Player Needed fields ─────────────────────────────────────────── */}
        {form.jobType === 'player_needed' && (<>
          <Field label="Position" required>
            <select className="form-select" value={form.position} onChange={upd('position')} required>
              <option value="">— Select position —</option>
              {FOOTBALL_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Age group">
            <select className="form-select" value={form.ageGroup} onChange={upd('ageGroup')}>
              <option value="">— Any —</option>
              {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </Field>
          <Field label="Budget / fee" hint="Leave blank if not disclosed">
            <div className="input-group">
              <select className="form-select flex-grow-0" style={{ maxWidth: 170 }} value={form.currency} onChange={upd('currency')} aria-label="Budget currency">
                {CURRENCIES.map(({ code, symbol }) => <option key={code} value={code}>{symbol} {code}</option>)}
              </select>
              <input className="form-control" type="number" min="0" value={form.budget} onChange={upd('budget')} placeholder="e.g. 500" />
            </div>
          </Field>
          <Field label="Region" required>
            <select className="form-select" value={form.region} onChange={upd('region')} required>
              <option value="">— Select region —</option>
              <CityOptions />
            </select>
          </Field>
          <div className="col-12">
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" id="free-agent" checked={form.freeAgentOnly} onChange={upd('freeAgentOnly')} />
              <label className="form-check-label fw-semibold" htmlFor="free-agent">Free agents only</label>
              <div className="form-text">Only show this job to players without a current club.</div>
            </div>
          </div>
        </>)}

        {/* ── Staff Needed fields ──────────────────────────────────────────── */}
        {form.jobType !== 'player_needed' && (<>
          <Field label="Staff role" required>
            <select className="form-select" value={form.staffRole} onChange={upd('staffRole')} required>
              <option value="">— Select role —</option>
              {STAFF_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>
          {form.jobType === 'staff_needed' && (
            <Field label="Age group to coach">
              <select className="form-select" value={form.ageGroupToCoach} onChange={upd('ageGroupToCoach')}>
                <option value="">— Any —</option>
                {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
          )}
          <Field label="Region" required>
            <select className="form-select" value={form.region} onChange={upd('region')} required>
              <option value="">— Select region —</option>
              <CityOptions />
            </select>
          </Field>
          <Field label={form.jobType === 'seeking_job' ? 'Expected salary (optional)' : 'Salary'} hint="Leave blank if not disclosed">
            <div className="input-group">
              <select className="form-select flex-grow-0" style={{ maxWidth: 170 }} value={form.currency} onChange={upd('currency')} aria-label="Salary currency">
                {CURRENCIES.map(({ code, symbol }) => <option key={code} value={code}>{symbol} {code}</option>)}
              </select>
              <input className="form-control" type="number" min="0" value={form.salary} onChange={upd('salary')} placeholder="e.g. 1200" />
            </div>
          </Field>
          {form.jobType === 'staff_needed' && <div className="col-12">
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" id="license-req" checked={form.licenseRequired} onChange={upd('licenseRequired')} />
              <label className="form-check-label fw-semibold" htmlFor="license-req">Coaching licence required</label>
            </div>
          </div>}
        </>)}

        {form.jobType === 'player_needed' && (
          <>
            <Field label="Country" hint="Country where the opportunity is based">
              <select className="form-select" value={COUNTRIES.includes(form.country) ? form.country : form.country ? 'Other' : ''} onChange={upd('country')}>
                <option value="">— Select country —</option>
                <CountryOptions includeOther />
              </select>
              {(form.country === 'Other' || (form.country && !COUNTRIES.includes(form.country))) && (
                <input className="form-control mt-2" value={form.country === 'Other' ? '' : form.country} onChange={upd('country')} placeholder="Type country" maxLength={80} />
              )}
            </Field>
            <Field label="Required nationality" hint="Optional nationality preference">
              <input className="form-control" value={form.nationality} onChange={upd('nationality')} maxLength={80} />
            </Field>
          </>
        )}

        {form.jobType === 'seeking_job' && (
          <>
            <Field label="Nationality">
              <input className="form-control" value={form.nationality} onChange={upd('nationality')} maxLength={80} />
            </Field>
            <Field label="Country">
              <select className="form-select" value={COUNTRIES.includes(form.country) ? form.country : form.country ? 'Other' : ''} onChange={upd('country')}>
                <option value="">— Select country —</option>
                <CountryOptions includeOther />
              </select>
              {(form.country === 'Other' || (form.country && !COUNTRIES.includes(form.country))) && (
                <input className="form-control mt-2" value={form.country === 'Other' ? '' : form.country} onChange={upd('country')} placeholder="Type country" maxLength={80} />
              )}
            </Field>
          </>
        )}

        <Field label="Work arrangement">
          <select className="form-select" value={form.workType} onChange={upd('workType')}>
            <option value="full_time">Full-time</option>
            <option value="short_term">Short-term</option>
            <option value="loan">Loan</option>
            <option value="internship">Internship</option>
          </select>
        </Field>

        {/* ── Common: description ──────────────────────────────────────────── */}
        <div className="col-12">
          <label className="form-label fw-semibold" style={{ fontSize: 13 }}>
            Description <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <textarea
            className="form-control"
            rows={5}
            value={form.description}
            onChange={upd('description')}
            placeholder={
              form.jobType === 'player_needed'
                ? 'Describe the position, club setup, training schedule and requirements…\n\n⚠️ Do not include phone numbers or emails — use the secure message system.'
                : 'Describe the role, responsibilities, working conditions and requirements…\n\n⚠️ Do not include phone numbers or emails — use the secure message system.'
            }
            required
          />
          <div className="form-text">
            <i className="bi bi-shield-check text-success me-1" />
            Phone numbers and email addresses are automatically blocked. Use the secure inbox to share contact details.
          </div>
        </div>

        {/* ── Facility pictures ────────────────────────────────────────────── */}
        <div className="col-12">
          <label className="form-label fw-semibold" style={{ fontSize: 13 }}>
            Facility pictures <span className="text-muted fw-normal">(optional, max 5 · JPEG/PNG/WebP · 3 MB each)</span>
          </label>
          <input
            className="form-control"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            multiple
            onChange={pickImages}
            disabled={images.length >= 5}
          />
          {images.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mt-2">
              {images.map((img, i) => (
                <div key={i} className="position-relative" style={{ width: 80, height: 80 }}>
                  {img.error ? (
                    <div className="w-100 h-100 bg-danger bg-opacity-10 border border-danger rounded d-flex align-items-center justify-content-center p-1" style={{ fontSize: 10, color: 'var(--bs-danger)', textAlign: 'center' }}>
                      {img.error}
                    </div>
                  ) : (
                    <img src={img.preview} alt="" className="rounded" style={{ width: 80, height: 80, objectFit: 'cover' }} />
                  )}
                  <button
                    type="button"
                    className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 lh-1"
                    style={{ width: 20, height: 20, fontSize: 12 }}
                    onClick={() => removeImage(i)}
                    aria-label="Remove image"
                  >
                    <i className="bi bi-x" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Club CV / presentation ───────────────────────────────────────── */}
        <div className="col-12">
          <label className="form-label fw-semibold" style={{ fontSize: 13 }}>
            Club CV / presentation <span className="text-muted fw-normal">(optional · PDF · 2 MB max)</span>
          </label>
          <input
            className="form-control"
            type="file"
            accept=".pdf,application/pdf"
            onChange={pickClubCv}
          />
          {clubCv && (
            <div className={`mt-1 small ${clubCv.error ? 'text-danger' : 'text-success'}`}>
              <i className={`bi ${clubCv.error ? 'bi-exclamation-circle' : 'bi-file-earmark-check'} me-1`} />
              {clubCv.error ?? `${clubCv.name} — ready to upload`}
            </div>
          )}
          <div className="form-text">
            <i className="bi bi-lock me-1" />
            Club CV is stored securely and never shown publicly. Only shared with candidates you approve.
          </div>
        </div>

        {/* ── Submit ───────────────────────────────────────────────────────── */}
        <div className="col-12 pt-2">
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="job-skip-feed-post" checked={form.skipFeedPost} onChange={upd('skipFeedPost')} />
            <label className="form-check-label" htmlFor="job-skip-feed-post">Do not share this job to the community feed</label>
          </div>
          <button className="btn btn-primary px-5" type="submit" disabled={saving || !supabase}>
            {saving
              ? <><span className="spinner-border spinner-border-sm me-2" />Posting job…</>
              : <><i className={`bi ${initialJob ? 'bi-save' : 'bi-send'} me-2`} />{initialJob ? 'Save changes' : 'Post job'}</>}
          </button>
          {initialJob && <button className="btn btn-outline-secondary ms-2" type="button" onClick={onCancel}>Cancel</button>}
          {!supabase && (
            <div className="alert alert-warning mt-3 mb-0">
              Supabase is not configured. Job posting is unavailable.
            </div>
          )}
        </div>
      </div>
    </form>
  )
}
