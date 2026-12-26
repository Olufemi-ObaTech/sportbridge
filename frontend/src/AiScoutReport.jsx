/**
 * AiScoutReport.jsx
 * Displays the International AI Scout analysis report for a player video.
 * Shows attribute ratings, strengths/weaknesses, improvement drills, and summary.
 */
import { useState } from 'react'

const ATTR_LABELS = {
  pace:                     'Pace',
  acceleration:             'Acceleration',
  technical_dribbling:      'Technical Dribbling',
  first_touch:              'First Touch',
  passing_accuracy:         'Passing Accuracy',
  vision_awareness:         'Vision & Awareness',
  shooting_power:           'Shooting Power',
  shooting_accuracy:        'Shooting Accuracy',
  heading:                  'Heading',
  aerial_duels:             'Aerial Duels',
  defensive_positioning:    'Defensive Positioning',
  tackling:                 'Tackling',
  work_rate:                'Work Rate',
  stamina:                  'Stamina',
  composure_under_pressure: 'Composure Under Pressure',
  decision_making:          'Decision Making',
}

function ScoreBar({ score, max = 99 }) {
  const pct = Math.round((score / max) * 100)
  const colour = score >= 80 ? '#198754' : score >= 65 ? '#F5B301' : score >= 50 ? '#fd7e14' : '#dc3545'
  return (
    <div className="d-flex align-items-center gap-2">
      <div className="flex-grow-1 rounded" style={{ height: 8, background: '#e9ecef', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: colour, borderRadius: 4, transition: 'width 0.6s ease' }} />
      </div>
      <span className="fw-bold" style={{ fontSize: 13, minWidth: 28, color: colour }}>{score}</span>
    </div>
  )
}

function GradeBadge({ grade }) {
  const colours = {
    'World Class': '#6f42c1',
    'Elite':       '#198754',
    'Professional':'#2F7DF0',
    'Semi-Pro':    '#F5B301',
    'Development': '#fd7e14',
    'Grassroots':  '#6c757d',
  }
  return (
    <span className="badge px-3 py-2 rounded-pill fw-bold" style={{ background: colours[grade] || '#6c757d', color: '#fff', fontSize: 13 }}>
      {grade}
    </span>
  )
}

export default function AiScoutReport({ report, playerName, videoUrl, onClose, onShare, supabase, user }) {
  const [sharing, setSharing] = useState(false)
  const [shared, setShared] = useState(false)
  const [shareError, setShareError] = useState('')
  const [copied, setCopied] = useState(false)

  const attrs = report?.attributes || {}
  const improvements = report?.improvements || []
  const strengths = report?.strengths || []
  const weaknesses = report?.weaknesses || []

  const handleShare = async () => {
    if (!supabase || !user) { setShareError('Sign in to save this report.'); return }
    setSharing(true)
    setShareError('')
    try {
      const { error } = await supabase.from('ai_scout_reports').upsert({
        player_id:        report.player_id,
        video_url:        videoUrl,
        scouted_by_id:    user.id,
        report_data:      report,
        overall_score:    report.overall_score,
        grade:            report.grade,
        analysis_method:  report.analysis_method,
        created_at:       new Date().toISOString(),
      }, { onConflict: 'player_id,video_url,scouted_by_id' })
      if (error) throw error
      setShared(true)
      onShare?.(report)
    } catch (err) {
      setShareError(err.message || 'Could not save report.')
    } finally {
      setSharing(false)
    }
  }

  const handleCopy = () => {
    const text = `SportBridge International AI Scout Report\n\n` +
      `Player: ${report.player_name}\nPosition: ${report.position}\nAge: ${report.age}\n` +
      `Nationality: ${report.nationality}\n\nOverall Score: ${report.overall_score}/99 (${report.grade})\n\n` +
      `Summary:\n${report.summary}\n\n` +
      `Strengths: ${strengths.join(', ')}\nWeaknesses: ${weaknesses.join(', ')}\n\n` +
      `Analysis: ${report.analysis_method}\nGenerated: ${new Date(report.generated_at).toLocaleDateString()}`
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  if (!report) return null

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-label="AI Scout Report"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">

          {/* ── Header ── */}
          <div style={{ background: 'linear-gradient(135deg, #071a3d, #2F7DF0)', padding: '24px 28px' }}>
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <i className="bi bi-robot text-warning" style={{ fontSize: 20 }} />
                  <span className="fw-bold text-white" style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' }}>International AI Scout</span>
                </div>
                <h2 className="h4 fw-bold text-white mb-1">{report.player_name || playerName}</h2>
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <span className="text-white-50 small">{report.position} · {report.nationality} · Age {report.age}</span>
                  <GradeBadge grade={report.grade} />
                </div>
              </div>
              <div className="text-center">
                <div className="fw-bold text-white" style={{ fontSize: 44, lineHeight: 1 }}>{report.overall_score}</div>
                <div className="text-white-50" style={{ fontSize: 11 }}>/ 99 Overall</div>
                {report.potential > report.overall_score && (
                  <div className="text-warning small mt-1">↑ {report.potential} Potential</div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-body p-4">

            {/* ── Summary ── */}
            <div className="p-3 rounded-3 mb-4" style={{ background: '#f0f7ff', borderLeft: '4px solid #2F7DF0' }}>
              <div className="small fw-bold text-primary mb-1"><i className="bi bi-file-text me-1" />Scout Summary</div>
              <p className="mb-0 small" style={{ lineHeight: 1.7 }}>{report.summary}</p>
            </div>

            {/* ── Attributes grid ── */}
            <h3 className="h6 fw-bold mb-3"><i className="bi bi-bar-chart-fill me-2 text-primary" />Attribute Ratings</h3>
            <div className="row g-2 mb-4">
              {Object.entries(attrs).map(([key, val]) => (
                <div key={key} className="col-12 col-md-6">
                  <div className="d-flex flex-column gap-1 p-2 rounded-2" style={{ background: '#f8f9fa' }}>
                    <div className="d-flex justify-content-between">
                      <span className="small text-muted">{ATTR_LABELS[key] || key}</span>
                    </div>
                    <ScoreBar score={val} />
                  </div>
                </div>
              ))}
            </div>

            {/* ── Strengths & Weaknesses ── */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 h-100" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                  <h4 className="h6 fw-bold text-success mb-2"><i className="bi bi-check-circle-fill me-1" />Strengths</h4>
                  {strengths.map((s, i) => (
                    <div key={i} className="d-flex align-items-center gap-2 mb-1">
                      <i className="bi bi-star-fill text-success" style={{ fontSize: 10 }} />
                      <span className="small">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 h-100" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                  <h4 className="h6 fw-bold text-danger mb-2"><i className="bi bi-exclamation-triangle-fill me-1" />Development Areas</h4>
                  {weaknesses.map((w, i) => (
                    <div key={i} className="d-flex align-items-center gap-2 mb-1">
                      <i className="bi bi-arrow-up-circle text-danger" style={{ fontSize: 10 }} />
                      <span className="small">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Improvement Plan ── */}
            {improvements.length > 0 && (
              <div className="mb-4">
                <h3 className="h6 fw-bold mb-3"><i className="bi bi-lightning-fill me-2 text-warning" />Improvement Plan</h3>
                {improvements.map((imp, i) => (
                  <div key={i} className="d-flex gap-3 mb-3 p-3 rounded-3" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                    <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                      style={{ width: 36, height: 36, background: '#F5B301', color: '#fff' }}>
                      <span className="fw-bold small">{i + 1}</span>
                    </div>
                    <div>
                      <div className="fw-bold small mb-1">{imp.area}</div>
                      <div className="small text-muted mb-1">{imp.drill}</div>
                      <span className="badge text-bg-warning" style={{ fontSize: 10 }}>⏱ {imp.timeline}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Meta ── */}
            <div className="text-center small text-muted border-top pt-3">
              <i className="bi bi-robot me-1" />{report.scouted_by} · {report.analysis_method}
              <br />Generated {new Date(report.generated_at).toLocaleString()}
            </div>

            {shareError && <div className="alert alert-danger small py-2 mt-3 mb-0">{shareError}</div>}
          </div>

          {/* ── Footer actions ── */}
          <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2 flex-wrap">
            <button className="btn btn-sm btn-outline-secondary" onClick={handleCopy}>
              <i className={`bi ${copied ? 'bi-check-lg' : 'bi-clipboard'} me-1`} />{copied ? 'Copied!' : 'Copy Report'}
            </button>
            {!shared ? (
              <button className="btn btn-sm btn-primary" onClick={handleShare} disabled={sharing}>
                {sharing ? <><span className="spinner-border spinner-border-sm me-1" />Saving…</> : <><i className="bi bi-cloud-upload me-1" />Save &amp; Share Report</>}
              </button>
            ) : (
              <span className="badge bg-success py-2 px-3"><i className="bi bi-check-lg me-1" />Report Saved</span>
            )}
            <button className="btn btn-sm btn-outline-dark ms-auto" onClick={onClose}>
              <i className="bi bi-x-lg me-1" />Close
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
