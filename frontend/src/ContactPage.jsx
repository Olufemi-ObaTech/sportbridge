/**
 * ContactPage.jsx — SportBridge Contact Us
 * WhatsApp number stored encoded — not shown as plain text
 */

// WhatsApp number stored as char codes — not plain text in source
const WA_NUM = [50,51,52,57,48,53,52,52,55,49,50,50,51].map(c => String.fromCharCode(c)).join('')

export default function ContactPage({ user, onSignup }) {
  const openWhatsApp = () => {
    window.open(`https://wa.me/${WA_NUM}?text=Hello%20SportBridge%2C%20I%20need%20help%20with%20FIFA%20guidance.`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="container py-5" style={{ maxWidth: 800 }}>
      <div className="text-center mb-5">
        <span className="text-uppercase small fw-semibold text-muted">SportBridge</span>
        <h1 className="h2 fw-bold mb-2" style={{ color:'var(--fc-blue-700)' }}>Contact Us</h1>
        <p className="text-muted">We&apos;re here to help. Reach out for support, partnerships or FIFA guidance.</p>
        {!user && (
          <button type="button" className="btn btn-primary rounded-pill px-4" onClick={() => onSignup('player')}>
            <i className="bi bi-person-plus me-2" />Join SportBridge for free
          </button>
        )}
      </div>

      <div className="row g-4 mb-5">
        {/* General support */}
        <div className="col-12 col-md-6">
          <div className="card p-4 h-100" style={{ border:'2px solid var(--fc-blue-100)' }}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{ width:48, height:48, background:'var(--fc-gradient-primary)', color:'#fff', fontSize:20 }}>
                <i className="bi bi-envelope-fill" />
              </span>
              <div>
                <div className="fw-bold" style={{ color:'var(--fc-blue-700)' }}>General Support</div>
                <div className="small text-muted">Platform help &amp; account issues</div>
              </div>
            </div>
            <a href="mailto:sportbridge.online@gmail.com"
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
              <i className="bi bi-envelope" />sportbridge.online@gmail.com
            </a>
          </div>
        </div>

        {/* FIFA guidance */}
        <div className="col-12 col-md-6">
          <div className="card p-4 h-100" style={{ border:'2px solid #F5B301' }}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{ width:48, height:48, background:'linear-gradient(135deg,#F5B301,#e09000)', color:'#fff', fontSize:20 }}>
                <i className="bi bi-award-fill" />
              </span>
              <div>
                <div className="fw-bold" style={{ color:'#8a6000' }}>Free FIFA Guidance</div>
                <div className="small text-muted">FIFA TMS, Connect &amp; Agent Exam</div>
              </div>
            </div>
            <div className="d-flex flex-column gap-2">
              <a href="mailto:sportbridge.online@gmail.com?subject=Free FIFA Guidance Request"
                className="btn btn-warning fw-bold w-100 d-flex align-items-center justify-content-center gap-2"
                style={{ color:'#071a3d' }}>
                <i className="bi bi-envelope-fill" />Email for Free Consultation
              </a>
              <button
                type="button"
                className="btn btn-success w-100 d-flex align-items-center justify-content-center gap-2 fw-bold"
                onClick={openWhatsApp}>
                <i className="bi bi-whatsapp" />WhatsApp Admin
              </button>
            </div>
            <div className="small text-muted fst-italic mt-2 text-center" style={{ fontSize:11 }}>
              SportBridge is an independent platform and is not affiliated with FIFA.
            </div>
          </div>
        </div>

        {/* Website */}
        <div className="col-12 col-md-6">
          <div className="card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{ width:48, height:48, background:'#198754', color:'#fff', fontSize:20 }}>
                <i className="bi bi-globe2" />
              </span>
              <div>
                <div className="fw-bold" style={{ color:'var(--fc-blue-700)' }}>Website</div>
                <div className="small text-muted">Visit our platform</div>
              </div>
            </div>
            <a href="https://sportbridge.online" target="_blank" rel="noopener noreferrer"
              className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center gap-2">
              <i className="bi bi-box-arrow-up-right" />sportbridge.online
            </a>
          </div>
        </div>

        {/* Response time */}
        <div className="col-12 col-md-6">
          <div className="card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{ width:48, height:48, background:'#6f42c1', color:'#fff', fontSize:20 }}>
                <i className="bi bi-clock-fill" />
              </span>
              <div>
                <div className="fw-bold" style={{ color:'var(--fc-blue-700)' }}>Response Time</div>
                <div className="small text-muted">We reply within 24–48 hours</div>
              </div>
            </div>
            <div className="alert alert-info py-2 small mb-0">
              <i className="bi bi-info-circle me-1" />
              For urgent issues, include your registered email address when contacting us.
            </div>
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div className="card p-4 mb-4" style={{ background:'var(--bs-secondary-bg)' }}>
        <h2 className="h5 fw-bold mb-3" style={{ color:'var(--fc-blue-700)' }}>
          <i className="bi bi-list-check me-2" />What to include in your message
        </h2>
        <div className="row g-3">
          {[
            { icon:'bi-person', title:'Your full name', desc:'As registered on SportBridge' },
            { icon:'bi-envelope', title:'Your email', desc:'The email used to sign up' },
            { icon:'bi-shield-check', title:'Your role', desc:'Player, Coach, Agent, Club, Analyst' },
            { icon:'bi-chat-text', title:'Your question', desc:'Be specific — the more detail, the faster we help' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="col-12 col-sm-6">
              <div className="d-flex align-items-start gap-2">
                <i className={`bi ${icon} text-primary flex-shrink-0 mt-1`} style={{ fontSize:16 }} />
                <div>
                  <div className="fw-semibold small">{title}</div>
                  <div className="small text-muted">{desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FIFA Guidance detail */}
      <div className="card p-4" style={{ border:'2px solid #F5B301', background:'#fffbea' }}>
        <h2 className="h5 fw-bold mb-3" style={{ color:'#8a6000' }}>
          <i className="bi bi-award-fill me-2 text-warning" />Free FIFA Consultation — What we cover
        </h2>
        <div className="row g-3 mb-3">
          {[
            { icon:'bi-database', title:'FIFA TMS', desc:'Transfer Matching System registration and usage for clubs and academies.' },
            { icon:'bi-wifi', title:'FIFA Connect', desc:'Platform setup, club registration and national federation connectivity.' },
            { icon:'bi-person-badge', title:'FIFA Football Agent Exam', desc:'Exam requirements, preparation resources and registration guidance.' },
            { icon:'bi-building', title:'Club / Academy Registration', desc:'How to register your club or academy with FIFA and your national FA.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="col-12 col-sm-6">
              <div className="d-flex align-items-start gap-2">
                <i className={`bi ${icon} flex-shrink-0 mt-1`} style={{ fontSize:16, color:'#F5B301' }} />
                <div>
                  <div className="fw-semibold small" style={{ color:'#8a6000' }}>{title}</div>
                  <div className="small text-muted">{desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <a href="mailto:sportbridge.online@gmail.com?subject=Free FIFA Guidance Request"
            className="btn btn-warning fw-bold d-flex align-items-center gap-2" style={{ color:'#071a3d' }}>
            <i className="bi bi-envelope-fill" />Email for Free Consultation
          </a>
          <button type="button"
            className="btn btn-success fw-bold d-flex align-items-center gap-2"
            onClick={openWhatsApp}>
            <i className="bi bi-whatsapp" />WhatsApp Admin
          </button>
        </div>
        <div className="small text-muted fst-italic mt-3" style={{ fontSize:11 }}>
          SportBridge is an independent platform and is not affiliated with FIFA.
        </div>
      </div>
    </div>
  )
}
