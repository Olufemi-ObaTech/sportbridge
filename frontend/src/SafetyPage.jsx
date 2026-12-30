/**
 * SafetyPage.jsx — Public safety guide (no login required)
 */
export default function SafetyPage({ onSignup, onBack }) {
  const redFlags = [
    {
      icon: 'bi-cash-coin',
      title: 'They ask you to pay any fee',
      detail: 'A legitimate football agent earns a percentage of your contract — from the club, not from you. Any agent who asks you to pay money upfront for a trial, an introduction, travel, accommodation, administration or a "registration fee" is running a scam. Walk away immediately and report them.',
    },
    {
      icon: 'bi-trophy-fill',
      title: '"Guaranteed selection" or "100% success" promises',
      detail: 'No honest person can guarantee a club will sign you. Phrases like "guaranteed trial", "100% selection", "secure your spot", "pay to be selected" or "we guarantee a contract" are designed to take your money. No legitimate club or agent uses this language.',
    },
    {
      icon: 'bi-envelope-fill',
      title: 'Unsolicited contact from an unknown "agent"',
      detail: 'Be very cautious of unexpected messages on WhatsApp, Instagram, Facebook or SMS from people claiming to be agents or scouts. Real scouts attend matches or use verified platforms. If someone cold-contacts you with an urgent opportunity, verify their identity before you respond.',
    },
    {
      icon: 'bi-hourglass-split',
      title: 'Extreme urgency or pressure to decide fast',
      detail: 'Fraudsters create artificial urgency — "this offer expires tonight", "we need payment in 24 hours", "another player is waiting". Legitimate opportunities give you time to verify who you are dealing with and speak to a parent or trusted adult first.',
    },
    {
      icon: 'bi-shield-x',
      title: 'No verifiable credentials or licence number',
      detail: 'Licensed FIFA agents are registered on the FIFA platform and have a unique licence number. National agents are registered with their football association (NFF, FA England, CAF etc.). Ask for the number and verify it directly with the governing body before you share any personal information.',
    },
    {
      icon: 'bi-phone-fill',
      title: 'Requests for personal documents over WhatsApp',
      detail: 'Never send your passport, NIN, birth certificate or family documents to anyone over WhatsApp, Instagram or personal email unless you have independently verified who they are through an official source. Document fraud is a serious crime that affects your whole family.',
    },
    {
      icon: 'bi-geo-alt-fill',
      title: 'Trials abroad with no contract in writing',
      detail: 'If someone promises a trial with a club in another country but cannot provide a written invitation letter on official club letterhead, do not travel. Human trafficking networks use fake football trials. Always verify with the club\'s official website or phone number before travelling anywhere.',
    },
    {
      icon: 'bi-person-x-fill',
      title: 'No verifiable club address or presence',
      detail: 'If the "club" or "agency" cannot be found on official websites, has no registered address and no traceable history, it does not exist. Search the club name on the national league website and the FIFA or AFC website before engaging.',
    },
  ]

  const protections = [
    {
      icon: 'bi-patch-check-fill',
      colour: '#198754',
      title: 'Identity verification for all agents & scouts',
      body: 'Every agent and scout must submit their FIFA licence or FA verification letter before they can contact players, unlock contact details or post opportunities on SportBridge.',
    },
    {
      icon: 'bi-lock-fill',
      colour: '#2F7DF0',
      title: 'Your contact details are locked',
      body: 'Your phone number and email are never shown publicly. Agents must request access and you can decline. Phone numbers and emails typed into messages are automatically detected and blocked.',
    },
    {
      icon: 'bi-camera-video-fill',
      colour: '#6f42c1',
      title: 'Full-match video requirement',
      body: 'Players must upload an uncut full-match video before they can get a Verified badge. This prevents fake profiles using other people\'s highlight reels to build false credibility.',
    },
    {
      icon: 'bi-film',
      colour: '#F5B301',
      title: 'Video SHA-256 hash integrity',
      body: 'Every uploaded video is SHA-256 hashed. If the same video appears on two accounts, the duplicate is flagged automatically. You can trust what you watch has not been stolen.',
    },
    {
      icon: 'bi-currency-exchange',
      colour: '#dc3545',
      title: 'Fee watchdog on every tryout',
      body: 'Every tryout post is scanned for fraud keywords and high fee amounts. Posts containing "guaranteed selection", "pay to be selected" or fees above threshold are held for admin review before going live.',
    },
    {
      icon: 'bi-flag-fill',
      colour: '#198754',
      title: 'One-click report on every profile',
      body: 'Every profile has a Report button. All reports are reviewed by our team within 48 hours. Accounts confirmed as fraudulent are permanently disabled and may be reported to law enforcement.',
    },
    {
      icon: 'bi-shield-lock-fill',
      colour: '#6f42c1',
      title: 'Under-18 profile protection',
      body: 'Profiles of players under 18 are restricted. Photos and full details are hidden from public visitors. Direct messaging from adult professionals to minor players is blocked on the platform.',
    },
    {
      icon: 'bi-eye-fill',
      colour: '#0dcaf0',
      title: 'Admin oversight of all conversations',
      body: 'SportBridge admin can review any conversation where safety concerns are raised. Conversations between adult professionals and minor players are automatically flagged for admin review.',
    },
    {
      icon: 'bi-robot',
      colour: '#2F7DF0',
      title: 'International AI Scout — real analysis only',
      body: 'The AI Scout analyses actual video content and player stats. It cannot generate false reports or fabricate player attributes. Every report is timestamped and tied to a specific video URL — fake videos using someone else\'s footage will be detected by the duplicate hash system.',
    },
    {
      icon: 'bi-mortarboard-fill',
      colour: '#198754',
      title: 'Sport Education — no fake courses',
      body: 'All courses in the SportBridge Education Centre are sourced from recognised football organisations (OFA, UEFA, CAF). Certificates carry a unique serial number and verification ID. Any certificate can be verified by an employer or club on the platform.',
    },
  ]

  const verifySteps = [
    'On SportBridge: check for the Verified ✓ badge on their profile. All verified agents have been reviewed by our team.',
    'Ask for their FIFA intermediary licence number or national FA registration number, then look it up directly on the FIFA or FA website — not through the agent themselves.',
    'Search their name, agency and registration number online. A legitimate agent will have a verifiable track record.',
    'Never pay any money before completing steps 1–3. No legitimate opportunity requires payment before you have verified who you are dealing with.',
    'Tell a parent, guardian or trusted adult before agreeing to anything involving travel, documents or money.',
  ]

  return (
    <div style={{ background: 'var(--bs-body-bg)' }}>
      {/* ── Hero ── */}
      <div style={{ background: 'linear-gradient(135deg,#2d0a0a 0%,#5c1010 50%,#3d0d0d 100%)', color: '#fff', paddingBottom: 0 }}>
        <div className="container py-5">
          <button className="btn btn-link p-0 mb-4 d-flex align-items-center gap-2"
            style={{ color: 'rgba(255,255,255,.65)', fontSize: 13 }}
            type="button" onClick={onBack}>
            <i className="bi bi-arrow-left" /> Back to home
          </button>
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7">
              <span className="badge px-3 py-2 mb-3 d-inline-flex align-items-center gap-2"
                style={{ background: 'rgba(220,53,69,.25)', border: '1px solid rgba(220,53,69,.5)', fontSize: 12 }}>
                <i className="bi bi-shield-exclamation text-danger" /> Player Safety Guide
              </span>
              <h1 className="display-4 fw-bold mb-4" style={{ lineHeight: 1.15 }}>
                How to spot a fake agent.<br />
                <span style={{ background: 'linear-gradient(90deg,#f97316,#ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Protect yourself now.
                </span>
              </h1>
              <p className="lead mb-4" style={{ color: 'rgba(255,255,255,.8)', maxWidth: '54ch' }}>
                Every year, thousands of footballers lose money — and sometimes their freedom — to fraudsters
                pretending to be licensed agents. This guide teaches you exactly what to watch for and what to do.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-danger btn-lg fw-bold d-flex align-items-center gap-2 px-4"
                  type="button" onClick={() => window.dispatchEvent(new CustomEvent('sb-nav', { detail: 'contact' }))}>
                  <i className="bi bi-flag-fill" /> Report a suspected scam
                </button>
                <button className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 px-4"
                  type="button" onClick={() => onSignup('player')}>
                  <i className="bi bi-shield-check" /> Get a verified profile
                </button>
              </div>
            </div>
            <div className="col-12 col-lg-5 d-none d-lg-block">
              <div className="card p-4 rounded-4" style={{ background: 'rgba(220,53,69,.12)', border: '2px solid rgba(220,53,69,.4)' }}>
                <div className="fw-bold text-danger mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill" /> Never do these things
                </div>
                {[
                  'Pay any fee before a trial',
                  'Share your passport on WhatsApp',
                  'Travel abroad without a written letter',
                  'Believe "guaranteed selection"',
                  'Sign anything you haven\'t read',
                  'Share your phone number publicly',
                ].map((item, i) => (
                  <div key={i} className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-x-circle-fill text-danger flex-shrink-0" style={{ fontSize: 14 }} />
                    <span className="small text-white">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <svg viewBox="0 0 1440 48" fill="var(--bs-body-bg)" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', marginTop: 32 }}>
          <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
        </svg>
      </div>

      {/* ── Red flags ── */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="badge text-bg-danger px-3 py-2 mb-3" style={{ fontSize: 12 }}>Red flags</span>
          <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>Walk away immediately if you see this</h2>
          <p className="text-muted" style={{ maxWidth: '52ch', margin: '0 auto' }}>
            These are the warning signs used by every football scammer. Know them by heart.
          </p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 g-4">
          {redFlags.map(({ icon, title, detail }) => (
            <div className="col" key={title}>
              <div className="card h-100 p-4" style={{ border: '1.5px solid rgba(220,53,69,.2)', background: 'rgba(220,53,69,.03)', borderRadius: 16, transition: 'transform .2s, box-shadow .2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(220,53,69,.12)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}>
                <div className="d-flex gap-3 align-items-start">
                  <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{ width: 48, height: 48, background: 'rgba(220,53,69,.12)', color: '#dc3545', fontSize: '1.3rem' }}>
                    <i className={`bi ${icon}`} />
                  </div>
                  <div>
                    <h3 className="h6 fw-bold mb-2" style={{ color: '#dc3545' }}>{title}</h3>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{detail}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SportBridge protections ── */}
      <div style={{ background: 'linear-gradient(135deg,rgba(25,135,84,.06),rgba(32,201,151,.04))' }}>
        <div className="container py-5">
          <div className="text-center mb-5">
            <span className="badge px-3 py-2 mb-3" style={{ background: '#198754', color: '#fff', fontSize: 12 }}>Platform protections</span>
            <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>How SportBridge protects you</h2>
            <p className="text-muted" style={{ maxWidth: '50ch', margin: '0 auto' }}>
              These safety systems are active on every account, every day.
            </p>
          </div>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
            {protections.map(({ icon, colour, title, body }) => (
              <div className="col" key={title}>
                <div className="card h-100 p-4 text-center" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)' }}>
                  <div className="mx-auto d-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{ width: 56, height: 56, background: colour + '18', color: colour, fontSize: '1.5rem' }}>
                    <i className={`bi ${icon}`} />
                  </div>
                  <h3 className="h6 fw-bold mb-2">{title}</h3>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 5-step verification guide ── */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>How to verify an agent yourself — 5 steps</h2>
          <p className="text-muted" style={{ maxWidth: '50ch', margin: '0 auto' }}>
            Before you share any personal information with someone claiming to be an agent or scout, do all five of these.
          </p>
        </div>
        <div className="row g-4">
          {verifySteps.map((step, i) => (
            <div className="col-12" key={i}>
              <div className="card p-4 d-flex flex-row gap-4 align-items-start" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)', borderRadius: 16 }}>
                <div className="d-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                  style={{ width: 48, height: 48, background: 'var(--fc-gradient-primary)', color: '#fff', fontSize: 20, fontFamily: 'var(--fc-font-heading)' }}>
                  {i + 1}
                </div>
                <p className="mb-0 pt-2" style={{ lineHeight: 1.75 }}>{step}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Emergency/resources strip ── */}
      <div style={{ background: 'var(--fc-navy-800)' }}>
        <div className="container py-4">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-7">
              <div className="fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-warning" />
                If you believe you have been scammed
              </div>
              <p className="small mb-0" style={{ color: 'rgba(255,255,255,.7)' }}>
                Report to SportBridge immediately using the button below. Also contact your local police or cybercrime
                unit. In Nigeria: EFCC (0803 840 1226) or FCCPC. In the UK: Action Fraud (0300 123 2040).
              </p>
            </div>
            <div className="col-12 col-md-5 d-flex gap-3 flex-wrap">
              <button className="btn btn-danger d-flex align-items-center gap-2 fw-bold"
                type="button" onClick={() => window.dispatchEvent(new CustomEvent('sb-nav', { detail: 'contact' }))}>
                <i className="bi bi-flag-fill" /> Report to SportBridge
              </button>
              <button className="btn btn-outline-light d-flex align-items-center gap-2"
                type="button" onClick={() => onSignup('player')}>
                <i className="bi bi-shield-check" /> Get a verified profile
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Final CTA ── */}
      <div style={{ background: 'var(--fc-gradient-primary)' }}>
        <div className="container py-5 text-center">
          <i className="bi bi-shield-fill-check d-block mb-3 text-warning" style={{ fontSize: 48 }} />
          <h2 className="display-6 fw-bold text-white mb-3">The safest way to get discovered</h2>
          <p className="lead text-white mb-4" style={{ opacity: .85 }}>
            A verified SportBridge profile keeps your details private until you choose to share them —
            with verified clubs and agents only.
          </p>
          <button className="btn btn-warning btn-lg fw-bold d-inline-flex align-items-center gap-2 px-5"
            style={{ color: '#071a3d', fontSize: 18 }}
            type="button" onClick={() => onSignup('player')}>
            <i className="bi bi-person-plus" /> Create free verified profile
          </button>
          <p className="small mt-3 mb-0" style={{ color: 'rgba(255,255,255,.55)' }}>
            Free forever for players · Identity verified · Contacts locked
          </p>
        </div>
      </div>
    </div>
  )
}
