/**
 * AiScoutReport.jsx — International AI Scout report modal
 * Shows full scouting analysis: scores, attributes, strengths/weaknesses, improvement plan.
 */
import { useState } from 'react'

const ATTR_LABELS = {
  pace:'Pace', acceleration:'Acceleration', technical_dribbling:'Technical Dribbling',
  first_touch:'First Touch', passing_accuracy:'Passing Accuracy', vision_awareness:'Vision & Awareness',
  shooting_power:'Shooting Power', shooting_accuracy:'Shooting Accuracy', heading:'Heading',
  aerial_duels:'Aerial Duels', defensive_positioning:'Defensive Positioning', tackling:'Tackling',
  work_rate:'Work Rate', stamina:'Stamina', composure_under_pressure:'Composure Under Pressure',
  decision_making:'Decision Making',
}

function Bar({ score }) {
  const c = score>=80?'#198754':score>=65?'#F5B301':score>=50?'#fd7e14':'#dc3545'
  return (
    <div className="d-flex align-items-center gap-2">
      <div className="flex-grow-1 rounded" style={{height:7,background:'#e9ecef',overflow:'hidden'}}>
        <div style={{width:`${Math.round(score)}%`,height:'100%',background:c,transition:'width .6s ease'}} />
      </div>
      <span className="fw-bold" style={{fontSize:12,minWidth:26,color:c}}>{score}</span>
    </div>
  )
}

function GradePill({ grade }) {
  const c={
    'World Class':'#6f42c1','Elite':'#198754','Professional':'#2F7DF0',
    'Semi-Pro':'#F5B301','Development':'#fd7e14','Grassroots':'#6c757d',
  }
  return <span className="badge px-3 py-2 rounded-pill fw-bold" style={{background:c[grade]||'#6c757d',color:'#fff',fontSize:12}}>{grade}</span>
}

export default function AiScoutReport({ report, videoUrl, supabase, user, onClose, onShare }) {
  const [saving,setSaving]=useState(false)
  const [saved,setSaved]=useState(false)
  const [err,setErr]=useState('')
  const [copied,setCopied]=useState(false)
  if (!report) return null

  const attrs = report.attributes || {}
  const improvements = report.improvements || []

  const save = async () => {
    if (!supabase||!user) { setErr('Sign in to save this report.'); return }
    setSaving(true); setErr('')
    try {
      const {error} = await supabase.from('ai_scout_reports').upsert({
        player_id: report.player_id,
        video_url: videoUrl,
        scouted_by_id: user.id,
        report_data: report,
        overall_score: report.overall_score,
        grade: report.grade,
        analysis_method: report.analysis_method,
        created_at: new Date().toISOString(),
      },{onConflict:'player_id,video_url,scouted_by_id'})
      if (error) throw error
      setSaved(true)
      onShare?.(report)
    } catch(e) { setErr(e.message||'Could not save report.') }
    finally { setSaving(false) }
  }

  const copy = () => {
    navigator.clipboard.writeText(
      `SportBridge International AI Scout Report\n\nPlayer: ${report.player_name}\nPosition: ${report.position} | Age: ${report.age} | ${report.nationality}\nOverall: ${report.overall_score}/99 (${report.grade})\n\nSummary:\n${report.summary}\n\nStrengths: ${(report.strengths||[]).join(', ')}\nAreas to improve: ${(report.weaknesses||[]).join(', ')}\n\nAnalysis: ${report.analysis_method}`
    ).then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),2000) })
  }

  return (
    <div className="modal show d-block" role="dialog" aria-modal="true"
      style={{background:'rgba(0,0,0,.65)',backdropFilter:'blur(4px)',zIndex:9999}}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">

          {/* Header */}
          <div style={{background:'linear-gradient(135deg,#071a3d,#2F7DF0)',padding:'24px 28px'}}>
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <i className="bi bi-robot text-warning" style={{fontSize:18}}/>
                  <span className="text-white fw-bold" style={{fontSize:11,letterSpacing:1.5,textTransform:'uppercase'}}>
                    International AI Scout Report
                  </span>
                  {report.used_gemini && <span className="badge bg-warning text-dark" style={{fontSize:10}}>Gemini AI</span>}
                </div>
                <h2 className="h4 fw-bold text-white mb-1">{report.player_name}</h2>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="text-white-50 small">{report.position} · {report.nationality} · Age {report.age}</span>
                  <GradePill grade={report.grade} />
                </div>
              </div>
              <div className="text-center ms-3">
                <div className="fw-bold text-white" style={{fontSize:52,lineHeight:1}}>{report.overall_score}</div>
                <div className="text-white-50" style={{fontSize:11}}>/ 99 Overall</div>
                {report.potential>report.overall_score && (
                  <div className="text-warning small">↑{report.potential} Potential</div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-body p-4">

            {/* Summary */}
            <div className="p-3 rounded-3 mb-4" style={{background:'#f0f7ff',borderLeft:'4px solid #2F7DF0'}}>
              <div className="small fw-bold text-primary mb-1"><i className="bi bi-file-text me-1"/>Scout Summary</div>
              <p className="mb-0 small" style={{lineHeight:1.75}}>{report.summary}</p>
            </div>

            {/* Attribute ratings */}
            <h3 className="h6 fw-bold mb-3"><i className="bi bi-bar-chart-fill me-2 text-primary"/>Attribute Ratings</h3>
            <div className="row g-2 mb-4">
              {Object.entries(attrs).map(([k,v])=>(
                <div key={k} className="col-12 col-md-6">
                  <div className="p-2 rounded-2" style={{background:'#f8f9fa'}}>
                    <div className="small text-muted mb-1" style={{fontSize:11}}>{ATTR_LABELS[k]||k}</div>
                    <Bar score={v}/>
                  </div>
                </div>
              ))}
            </div>

            {/* Strengths & Weaknesses */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 h-100" style={{background:'#f0fdf4',border:'1px solid #bbf7d0'}}>
                  <h4 className="h6 fw-bold text-success mb-2"><i className="bi bi-check-circle-fill me-1"/>Strengths</h4>
                  {(report.strengths||[]).map((s,i)=>(
                    <div key={i} className="d-flex align-items-start gap-2 mb-1">
                      <i className="bi bi-star-fill text-success mt-1" style={{fontSize:9}}/>
                      <span className="small">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 h-100" style={{background:'#fef2f2',border:'1px solid #fecaca'}}>
                  <h4 className="h6 fw-bold text-danger mb-2"><i className="bi bi-arrow-up-circle-fill me-1"/>Development Areas</h4>
                  {(report.weaknesses||[]).map((w,i)=>(
                    <div key={i} className="d-flex align-items-start gap-2 mb-1">
                      <i className="bi bi-lightning-fill text-danger mt-1" style={{fontSize:9}}/>
                      <span className="small">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Improvement plan */}
            {improvements.length>0 && (
              <div className="mb-4">
                <h3 className="h6 fw-bold mb-3"><i className="bi bi-lightning-fill me-2 text-warning"/>Personalised Improvement Plan</h3>
                {improvements.map((imp,i)=>(
                  <div key={i} className="d-flex gap-3 p-3 rounded-3 mb-2" style={{background:'#fffbeb',border:'1px solid #fde68a'}}>
                    <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                      style={{width:34,height:34,background:'#F5B301',color:'#fff'}}>
                      <span className="fw-bold small">{i+1}</span>
                    </div>
                    <div>
                      <div className="fw-bold small mb-1">{imp.area}</div>
                      <div className="small text-muted mb-1" style={{lineHeight:1.6}}>{imp.drill}</div>
                      <span className="badge bg-warning text-dark" style={{fontSize:10}}>⏱ {imp.timeline}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer meta */}
            <div className="text-center small text-muted border-top pt-3">
              <i className="bi bi-robot me-1"/>{report.scouted_by}<br/>
              <span style={{fontSize:10}}>{report.analysis_method} · {new Date(report.generated_at).toLocaleString()}</span>
            </div>

            {err && <div className="alert alert-danger small py-2 mt-3 mb-0">{err}</div>}
          </div>

          {/* Actions */}
          <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2 flex-wrap">
            <button className="btn btn-sm btn-outline-secondary" onClick={copy}>
              <i className={`bi ${copied?'bi-check-lg':'bi-clipboard'} me-1`}/>{copied?'Copied!':'Copy Report'}
            </button>
            <button className="btn btn-sm" onClick={window.print}
              style={{background:'transparent',border:'1px solid #ccc'}}>
              <i className="bi bi-printer me-1"/>Print
            </button>
            {!saved ? (
              <button className="btn btn-sm btn-primary" onClick={save} disabled={saving}>
                {saving?<><span className="spinner-border spinner-border-sm me-1"/>Saving…</>:<><i className="bi bi-cloud-upload me-1"/>Save & Share</>}
              </button>
            ) : (
              <span className="badge bg-success py-2 px-3"><i className="bi bi-check-lg me-1"/>Report Saved</span>
            )}
            <button className="btn btn-sm btn-outline-dark ms-auto" onClick={onClose}>
              <i className="bi bi-x-lg me-1"/>Close
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
