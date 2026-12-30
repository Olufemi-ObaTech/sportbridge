/**
 * PlayersInfoPage.jsx — Public info page for players (no login required)
 */
export default function PlayersInfoPage({ onSignup, onBack }) {
  const features = [
    {
      icon: 'bi-person-vcard-fill',
      colour: '#2F7DF0',
      title: 'Free verified profile — forever',
      body: 'Build a complete public profile with your position, age group, nationality, height, weight, preferred foot and playing style. Verified profiles rank higher in scout searches. Player accounts are free and will stay free — SportBridge earns from clubs, not players.',
    },
    {
      icon: 'bi-camera-video-fill',
      colour: '#198754',
      title: 'Full-match video upload',
      body: 'Upload uncut full-match footage alongside edited highlights so scouts can judge how you really perform for 90 minutes, not just your best moments. All videos are SHA-256 hashed to prevent duplicate or fake uploads from other accounts.',
    },
    {
      icon: 'bi-patch-check-fill',
      colour: '#F5B301',
      title: 'Verified identity badge',
      body: 'Nigerian players submit their NIN and a selfie with their NIN slip. International players submit a passport scan. Both require a club release letter. Once our team approves, you get a Verified ✓ badge that makes clubs and agents trust your profile immediately.',
    },
    {
      icon: 'bi-lock-fill',
      colour: '#6f42c1',
      title: 'Your contacts stay private',
      body: 'Your phone number and email are never shown publicly. Clubs and agents must request contact access and pass their own verification first. You are notified and can accept or decline. Phone numbers and emails typed into messages are automatically blocked.',
    },
    {
      icon: 'bi-briefcase-fill',
      colour: '#fd7e14',
      title: 'One-click job & tryout applications',
      body: 'Apply to Player Needed jobs and open tryouts posted by verified clubs and academies directly from your profile. Your verified profile is attached automatically — no CV to reformat, no middleman, no fee.',
    },
    {
      icon: 'bi-clock-history',
      colour: '#0dcaf0',
      title: 'Full career history & stats',
      body: 'Log every club you have played for with season dates, appearances, goals, assists and clean sheets. Build a career timeline that any scout can read in seconds. Your stats accumulate into a summary shown on your public profile.',
    },
    {
      icon: 'bi-bookmark-star-fill',
      colour: '#dc3545',
      title: 'Watchlist visibility',
      body: 'See how many scouts and agents have added you to their watchlist. When a verified scout adds you, you receive a notification. You can also see which clubs have viewed your profile and when.',
    },
    {
      icon: 'bi-share-fill',
      colour: '#198754',
      title: 'Social media & portfolio links',
      body: 'Connect your LinkedIn, Instagram, YouTube, TikTok, X and personal website directly to your profile. Scouts get the full picture without leaving SportBridge.',
    },
    {
      icon: 'bi-chat-dots-fill',
      colour: '#2F7DF0',
      title: 'Secure inbox',
      body: 'All communication happens inside the SportBridge inbox — no personal contact details ever shared. Messages are logged and monitored for safety. You can report any suspicious message in one click.',
    },
    {
      icon: 'bi-mortarboard-fill',
      colour: '#F5B301',
      title: 'Sport education & courses',
      body: 'Access coaching courses, football tactics, sports science, fitness, nutrition and career development resources inside the SportBridge Education Centre. Each course has lesson quizzes, a final exam and a downloadable certificate you can share with clubs. Available in all five platform languages.',
    },
    {
      icon: 'bi-award-fill',
      colour: '#6f42c1',
      title: 'Free FIFA agent exam guidance',
      body: 'Get free consultation from our admin team on FIFA TMS, FIFA Connect and the FIFA Football Agent Exam — no cost, no obligation. Use the Contact page to request a session.',
    },
    {
      icon: 'bi-robot',
      colour: '#dc3545',
      title: 'International AI Scout report on your profile',
      body: 'Any verified scout or agent viewing your video can run an International AI Scout report. The report scores 16 football attributes, identifies strengths and improvement areas, and delivers a training plan. You receive a notification when a scout analyses your video — a signal of real interest.',
    },
    {
      icon: 'bi-globe2',
      colour: '#0dcaf0',
      title: 'Visible in 25+ countries',
      body: 'Your verified profile is searchable by clubs, academies and agents across Africa, Europe, the Middle East and beyond. The platform is available in English, French, Portuguese, Arabic and Spanish.',
    },
  ]

  const steps = [
    { n: '1', label: 'Create your free account', detail: 'Takes under two minutes. Choose "Player" as your account type, enter your name, email and password.' },
    { n: '2', label: 'Complete your profile', detail: 'Add your position, age group, nationality, current club and a short bio. The more complete your profile, the higher you appear in scout searches.' },
    { n: '3', label: 'Upload your media', detail: 'Add a clear profile photo, upload a full-match video and add highlight clips. All files are validated and hashed for security.' },
    { n: '4', label: 'Submit for verification', detail: 'Upload your NIN or passport and a club release letter. Our team reviews within 48 hours and sends you a decision by inbox message.' },
    { n: '5', label: 'Get discovered', detail: 'Set your profile to Public. Verified clubs, academies, agents and scouts worldwide can now find you in the player search and add you to their watchlist.' },
  ]

  return (
    <div style={{ background: 'var(--bs-body-bg)' }}>
      {/* ── Hero ── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--fc-navy-800) 0%, var(--fc-blue-900) 60%, #1a3a6b 100%)',
        color: '#fff',
        paddingBottom: 0,
      }}>
        <div className="container py-5">
          <button className="btn btn-link p-0 mb-4 d-flex align-items-center gap-2"
            style={{ color: 'rgba(255,255,255,.65)', fontSize: 13 }}
            type="button" onClick={onBack}>
            <i className="bi bi-arrow-left" /> Back to home
          </button>
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7">
              <span className="badge px-3 py-2 mb-3 d-inline-flex align-items-center gap-2"
                style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.2)', fontSize: 12 }}>
                <i className="bi bi-person-arms-up text-warning" /> For Players
              </span>
              <h1 className="display-4 fw-bold mb-4" style={{ lineHeight: 1.15 }}>
                Your verified football profile.<br />
                <span style={{ background: 'linear-gradient(90deg,#F5B301,#FFCC33)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Discovered worldwide.
                </span>
              </h1>
              <p className="lead mb-4" style={{ color: 'rgba(255,255,255,.8)', maxWidth: '54ch' }}>
                SportBridge gives every footballer — grassroots to semi-professional — a free, verified public
                profile that real clubs, academies, agents and scouts can find and trust. No middleman. No fee.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-warning btn-lg fw-bold d-flex align-items-center gap-2 px-4"
                  style={{ color: '#071a3d' }}
                  type="button" onClick={() => onSignup('player')}>
                  <i className="bi bi-person-plus" /> Create free profile
                </button>
                <a href="#how-it-works" className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 px-4">
                  <i className="bi bi-play-circle" /> How it works
                </a>
              </div>
              <div className="d-flex flex-wrap gap-4 mt-5 pt-2">
                {[['bi-patch-check-fill','text-warning','Verified identity'],
                  ['bi-lock-fill','text-warning','Contacts locked'],
                  ['bi-camera-video-fill','text-warning','Full-match video'],
                  ['bi-shield-check','text-warning','Free forever'],
                ].map(([icon, cls, label]) => (
                  <div key={label} className="d-flex align-items-center gap-2 small" style={{ color: 'rgba(255,255,255,.8)' }}>
                    <i className={`bi ${icon} ${cls}`} /> {label}
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12 col-lg-5 d-none d-lg-block">
              <div className="position-relative">
                <img src="/img/football-stadium.jpg" alt="Football stadium"
                  className="rounded-4 w-100" style={{ height: 380, objectFit: 'cover', opacity: .85 }} />
                {/* Floating card */}
                <div className="position-absolute start-0 bottom-0 m-4 p-3 rounded-3"
                  style={{ background: 'rgba(5,11,31,.92)', border: '1px solid rgba(245,179,1,.35)', backdropFilter: 'blur(8px)', minWidth: 220 }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <div className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: 36, height: 36, background: 'var(--fc-gradient-gold)' }}>
                      <i className="bi bi-patch-check-fill" style={{ color: '#071a3d', fontSize: 16 }} />
                    </div>
                    <div>
                      <div className="fw-bold text-white small">Profile Verified</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.55)' }}>Identity confirmed by SportBridge</div>
                    </div>
                  </div>
                  <div className="d-flex gap-3" style={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>
                    <span><i className="bi bi-eye me-1" />248 views</span>
                    <span><i className="bi bi-bookmark-star me-1" />12 watchlists</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Wave divider */}
        <svg viewBox="0 0 1440 48" fill="var(--bs-body-bg)" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', marginTop: 32 }}>
          <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
        </svg>
      </div>

      {/* ── Stats strip ── */}
      <div className="container py-4">
        <div className="row g-3 text-center">
          {[
            { val: 'Free', label: 'Player accounts — always', icon: 'bi-gift-fill', colour: '#198754' },
            { val: '48h',  label: 'Verification turnaround', icon: 'bi-patch-check-fill', colour: '#F5B301' },
            { val: '25+',  label: 'Countries reached',       icon: 'bi-globe2',           colour: '#2F7DF0' },
            { val: '5',    label: 'Languages supported',     icon: 'bi-translate',         colour: '#6f42c1' },
          ].map(({ val, label, icon, colour }) => (
            <div className="col-6 col-md-3" key={label}>
              <div className="card h-100 p-4 text-center" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)' }}>
                <i className={`bi ${icon} mb-2`} style={{ fontSize: 28, color: colour }} />
                <div className="fw-bold" style={{ fontSize: 28, color: colour, fontFamily: 'var(--fc-font-heading)', lineHeight: 1 }}>{val}</div>
                <div className="text-muted small mt-1">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Features grid ── */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="badge text-bg-primary px-3 py-2 mb-3" style={{ fontSize: 12 }}>Everything included</span>
          <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>What you get as a player</h2>
          <p className="text-muted lead" style={{ maxWidth: '50ch', margin: '0 auto' }}>
            Every tool you need to get discovered — all free, all in one place.
          </p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {features.map(({ icon, colour, title, body }) => (
            <div className="col" key={title}>
              <div className="card h-100 p-4" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)', transition: 'transform .2s, box-shadow .2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--fc-shadow)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--fc-shadow-sm)' }}>
                <div className="d-flex align-items-center justify-content-center rounded-3 mb-3 flex-shrink-0"
                  style={{ width: 52, height: 52, background: colour + '18', fontSize: '1.4rem', color: colour }}>
                  <i className={`bi ${icon}`} />
                </div>
                <h3 className="h6 fw-bold mb-2">{title}</h3>
                <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── How it works ── */}
      <div id="how-it-works" style={{ background: 'var(--fc-blue-900)' }}>
        <div className="container py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold text-white">Get discovered in 5 steps</h2>
            <p className="text-white-50">From zero to verified — takes less than 10 minutes of your time.</p>
          </div>
          <div className="row g-4">
            {steps.map(({ n, label, detail }) => (
              <div className="col-12 col-md-6 col-lg" key={n}>
                <div className="d-flex gap-3 align-items-start">
                  <div className="d-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                    style={{ width: 44, height: 44, background: 'var(--fc-gradient-gold)', color: '#071a3d', fontSize: 18, fontFamily: 'var(--fc-font-heading)' }}>
                    {n}
                  </div>
                  <div>
                    <div className="fw-bold text-white mb-1">{label}</div>
                    <p className="small mb-0" style={{ color: 'rgba(255,255,255,.65)', lineHeight: 1.65 }}>{detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Safety box ── */}
      <div className="container py-5">
        <div className="card p-5" style={{ background: 'linear-gradient(135deg,rgba(220,53,69,.06),rgba(220,53,69,.02))', border: '2px solid rgba(220,53,69,.2)', borderRadius: 20 }}>
          <div className="row align-items-center g-4">
            <div className="col-12 col-md-8">
              <div className="d-flex align-items-center gap-3 mb-3">
                <i className="bi bi-shield-fill-exclamation text-danger" style={{ fontSize: 36 }} />
                <h2 className="h4 fw-bold mb-0" style={{ color: '#dc3545' }}>Your safety is our priority</h2>
              </div>
              <div className="d-grid gap-2">
                {[
                  'Legitimate agents and scouts NEVER charge players a fee to arrange a trial or introduction. If someone asks you to pay — it is a scam.',
                  'Never share your phone number or email address in your public profile. Use the SportBridge secure inbox only.',
                  'Always check the Verified ✓ badge before sharing any personal documents with an agent or scout.',
                  'Use the Report button on any profile to alert our team. We review all reports within 48 hours.',
                ].map((tip, i) => (
                  <div key={i} className="d-flex align-items-start gap-2">
                    <i className="bi bi-x-circle-fill text-danger flex-shrink-0 mt-1" style={{ fontSize: 14 }} />
                    <span className="small" style={{ lineHeight: 1.65 }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12 col-md-4 text-center">
              <button className="btn btn-danger d-inline-flex align-items-center gap-2 fw-bold"
                type="button" onClick={() => window.dispatchEvent(new CustomEvent('sb-nav', { detail: 'info-safety' }))}>
                <i className="bi bi-shield-exclamation" /> Read the Safety Guide
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Final CTA ── */}
      <div style={{ background: 'var(--fc-gradient-primary)' }}>
        <div className="container py-5 text-center">
          <i className="bi bi-trophy-fill text-warning d-block mb-3" style={{ fontSize: 48 }} />
          <h2 className="display-6 fw-bold text-white mb-3">Ready to get discovered?</h2>
          <p className="lead text-white mb-4" style={{ opacity: .85 }}>
            Create your free verified profile in under two minutes. No credit card. No catch.
          </p>
          <button className="btn btn-warning btn-lg fw-bold d-inline-flex align-items-center gap-2 px-5"
            style={{ color: '#071a3d', fontSize: 18 }}
            type="button" onClick={() => onSignup('player')}>
            <i className="bi bi-person-plus" /> Create free player profile
          </button>
          <p className="small mt-3 mb-0" style={{ color: 'rgba(255,255,255,.55)' }}>
            Free forever for players · No payment required
          </p>
        </div>
      </div>
    </div>
  )
}
