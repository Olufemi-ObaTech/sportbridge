/**
 * FifaGuidanceCard.jsx — Free FIFA Guidance card for dashboard sidebar
 * variant="sidebar" — compact card for dashboard sidebar
 * variant="full"    — full detail card (used on Contact Us page inline)
 */
export default function FifaGuidanceCard({ onContactUs, variant = 'sidebar' }) {
  if (variant === 'sidebar') {
    return (
      <div className="card mb-3 overflow-hidden" style={{ border:'2px solid #F5B301' }}>
        {/* Gold header strip */}
        <div className="px-3 py-2 d-flex align-items-center gap-2"
          style={{ background:'linear-gradient(135deg,#F5B301,#e09000)' }}>
          <i className="bi bi-award-fill text-white" style={{ fontSize:16 }} />
          <span className="fw-bold text-white small">Free FIFA Guidance</span>
        </div>

        <div className="p-3">
          <ul className="list-unstyled small mb-3 d-grid gap-1">
            {[
              ['bi-database',     'FIFA TMS',               'Transfer Matching System'],
              ['bi-wifi',         'FIFA Connect',           'Club & federation registration'],
              ['bi-person-badge', 'FIFA Agent Exam',        'Exam requirements & guidance'],
              ['bi-building',     'Club / Academy Reg.',    'Register with FIFA & national FA'],
            ].map(([icon, title, desc]) => (
              <li key={title} className="d-flex align-items-start gap-2">
                <i className={`bi ${icon} flex-shrink-0 mt-1`} style={{ fontSize:12, color:'#e09000' }} />
                <div>
                  <span className="fw-semibold" style={{ color:'#5a3e00', fontSize:12 }}>{title}</span>
                  <span className="text-muted ms-1" style={{ fontSize:11 }}>{desc}</span>
                </div>
              </li>
            ))}
          </ul>

          <button type="button"
            className="btn btn-warning fw-bold w-100 btn-sm d-flex align-items-center justify-content-center gap-2"
            style={{ color:'#071a3d' }}
            onClick={onContactUs}>
            <i className="bi bi-envelope-fill" />Contact Admin — Free Help
          </button>
          <div className="text-muted text-center fst-italic mt-2" style={{ fontSize:10 }}>
            SportBridge is not affiliated with FIFA.
          </div>
        </div>
      </div>
    )
  }

  // Full variant
  return (
    <div className="card p-4 mb-4" style={{ border:'2px solid #F5B301', background:'linear-gradient(135deg,#fffbea,#fff9e0)' }}>
      <div className="d-flex align-items-center gap-3 mb-3">
        <span className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
          style={{ width:44, height:44, background:'linear-gradient(135deg,#F5B301,#e09000)', color:'#fff', fontSize:20 }}>
          <i className="bi bi-award-fill" />
        </span>
        <div>
          <div className="fw-bold" style={{ color:'#8a6000' }}>🎓 Free FIFA Guidance from SportBridge</div>
          <div className="small" style={{ color:'#5a4000' }}>
            Free consultation on FIFA TMS, FIFA Connect and the FIFA Football Agent Exam.
          </div>
        </div>
      </div>
      <div className="row g-2 mb-3">
        {[
          ['bi-database',     'FIFA TMS',                   'Transfer Matching System registration and usage for clubs and academies.'],
          ['bi-wifi',         'FIFA Connect',               'Platform setup, club registration and national federation connectivity.'],
          ['bi-person-badge', 'FIFA Football Agent Exam',   'Exam requirements, preparation resources and registration guidance.'],
          ['bi-building',     'Club / Academy Registration','How to register your club or academy with FIFA and your national FA.'],
        ].map(([icon, title, desc]) => (
          <div key={title} className="col-12 col-sm-6">
            <div className="d-flex align-items-start gap-2">
              <i className={`bi ${icon} flex-shrink-0 mt-1`} style={{ fontSize:14, color:'#F5B301' }} />
              <div>
                <div className="fw-semibold small" style={{ color:'#8a6000' }}>{title}</div>
                <div className="small text-muted">{desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <button type="button"
          className="btn btn-warning fw-bold d-flex align-items-center gap-2" style={{ color:'#071a3d' }}
          onClick={onContactUs}>
          <i className="bi bi-envelope-fill" />Contact Admin — Free Consultation
        </button>
        <div className="small text-muted fst-italic" style={{ fontSize:10 }}>
          SportBridge is an independent platform and is not affiliated with FIFA.
        </div>
      </div>
    </div>
  )
}
