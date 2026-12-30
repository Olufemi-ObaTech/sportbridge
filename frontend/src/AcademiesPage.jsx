/**
 * AcademiesPage.jsx — Public info page for clubs and academies (no login required)
 */
export default function AcademiesPage({ onSignup, onBack }) {
  const staffRoles = [
    ['Scout', 'Finds promising players at matches, tournaments and local training centres.'],
    ['Chief Scout', 'Sets the scouting plan and coordinates the club’s recruitment network.'],
    ['Regional Scout', 'Tracks talent in a defined territory and reports players who fit the club.'],
    ['Performance Analyst', 'Uses match and training data to help coaches evaluate performance.'],
    ['Video Analyst', 'Reviews footage and prepares clips for coaching, opposition and recruitment work.'],
    ['Data Analyst', 'Organises player and team data to support evidence-based decisions.'],
    ['Tactical Analyst', 'Studies team shape, patterns of play and opposition tactics.'],
  ]

  const features = [
    {
      icon: 'bi-patch-check-fill',
      colour: '#6f42c1',
      title: 'Verified Club badge',
      body: 'Submit your CAC registration certificate, company number and facility photos. Once approved, your club carries a Verified ✓ badge that players, agents and scouts worldwide trust. Verification typically completes within 48 hours.',
    },
    {
      icon: 'bi-people-fill',
      colour: '#2F7DF0',
      title: 'Full squad roster management',
      body: 'Create and manage your complete squad roster. Add players directly, link them to their SportBridge profiles, assign positions and set visibility. Your roster is shown on your verified public club profile.',
    },
    {
      icon: 'bi-person-arms-up',
      colour: '#198754',
      title: 'Post Player Needed jobs',
      body: 'Post specific player positions with age group, region, budget and contract type. Verified players matching your criteria are notified and can apply directly — no agent fee required.',
    },
    {
      icon: 'bi-clipboard2-pulse-fill',
      colour: '#F5B301',
      title: 'Post Staff Needed jobs',
      body: 'Find head coaches, assistant coaches, analysts, physiotherapists, sporting directors and goalkeeping coaches. Post staff roles with salary, licence requirement and work type. Receive applications from verified professionals.',
    },
    {
      icon: 'bi-calendar-event-fill',
      colour: '#dc3545',
      title: 'Post open tryouts',
      body: 'Announce open tryouts with date, venue, positions, age group and fee details. All fee-based tryouts are reviewed by our admin team before going live. Fraud-keyword detection flags suspicious posts automatically.',
    },
    {
      icon: 'bi-search',
      colour: '#0dcaf0',
      title: 'Full player search access',
      body: 'Search the complete verified player database by position, age group, nationality, foot, region and availability. Watch full-match videos before you decide to reach out.',
    },
    {
      icon: 'bi-lock-fill',
      colour: '#6f42c1',
      title: 'Secure contact unlock',
      body: 'Request secure contact access for any player you want to sign or trial. The player receives a notification and decides whether to accept. Phone numbers are never publicly exposed.',
    },
    {
      icon: 'bi-send-fill',
      colour: '#2F7DF0',
      title: 'Direct inbox messaging',
      body: 'Send and receive messages with players, agents, coaches and analysts inside the SportBridge secure inbox. All communication is logged and monitored — no personal contact details needed.',
    },
    {
      icon: 'bi-database-fill',
      colour: '#198754',
      title: 'Free FIFA TMS guidance',
      body: 'Get free consultation from the SportBridge team on FIFA Transfer Matching System registration, FIFA Connect setup and national FA registration requirements. No cost, no obligation.',
    },
    {
      icon: 'bi-star-fill',
      colour: '#F5B301',
      title: 'Recommend players to agents',
      body: 'Club coaches can submit formal player recommendations directly to agents and scouts on the platform. Include a note, attach media and send through the verified inbox system.',
    },
    {
      icon: 'bi-mortarboard-fill',
      colour: '#6f42c1',
      title: 'Sport education resources',
      body: 'Access OFA courses, UEFA and CAF coaching content, and sport science resources. Academy directors can share education content with their coaching staff through the platform. All courses include lesson quizzes, a final exam and a certificate.',
    },
    {
      icon: 'bi-globe2',
      colour: '#0dcaf0',
      title: 'Global visibility',
      body: 'Your verified club profile is visible to players, scouts and agents across Africa, Europe, the Middle East and beyond. The platform is available in five languages: English, French, Portuguese, Arabic and Spanish.',
    },
    {
      icon: 'bi-robot',
      colour: '#2F7DF0',
      title: 'International AI Scout — on every player',
      body: 'From any player profile, click the International AI Scout button on their Videos tab. Instantly receive an AI scouting report covering 16 football attributes, an overall grade, strengths, development areas and a personalised training plan. Save and share reports with your coaching staff.',
    },
  ]

  const verifySteps = [
    { step: '1', label: 'Register your club', detail: 'Create an Academy / Club account with your club name, email and password.' },
    { step: '2', label: 'Submit CAC document', detail: 'Upload your Corporate Affairs Commission registration certificate (or equivalent for non-Nigerian clubs) as a PDF.' },
    { step: '3', label: 'Enter your RC number', detail: 'Provide your company registration number as printed on your CAC certificate.' },
    { step: '4', label: 'Upload 3 facility photos', detail: 'Photos of your pitch, changing rooms or training ground confirm you are a real operating club.' },
    { step: '5', label: 'Admin review (48h)', detail: 'Our team verifies your documents and approves your Verified Club badge within 48 hours.' },
    { step: '6', label: 'Go live', detail: 'Your verified club profile is published. Post jobs, build your roster and get discovered by players and scouts worldwide.' },
  ]

  return (
    <div style={{ background: 'var(--bs-body-bg)' }}>
    <div style={{ background: 'linear-gradient(135deg, #071a3d 0%, #0a2444 55%, #140a2d 100%)', color: '#fff', paddingBottom: 0 }}>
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
                <i className="bi bi-building" style={{ color: '#c084fc' }} /> For Clubs &amp; Academies
              </span>
              <h1 className="display-4 fw-bold mb-4" style={{ lineHeight: 1.15 }}>
                Showcase your club.<br />
                <span style={{ background: 'linear-gradient(90deg,#c084fc,#a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Build your verified squad.
                </span>
              </h1>
              <p className="lead mb-4" style={{ color: 'rgba(255,255,255,.8)', maxWidth: '54ch' }}>
                SportBridge gives clubs and academies a verified public profile, full squad roster tools,
                job and tryout posting, and direct access to the global player database — all in one place.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-lg fw-bold d-flex align-items-center gap-2 px-4"
                  style={{ background: 'linear-gradient(135deg,#6f42c1,#9b59b6)', color: '#fff', border: 'none' }}
                  type="button" onClick={() => onSignup('academy')}>
                  <i className="bi bi-building" /> Register your club / academy
                </button>
                <a href="#verify-steps" className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 px-4">
                  <i className="bi bi-patch-check" /> Verification steps
                </a>
              </div>
              <div className="d-flex flex-wrap gap-4 mt-5 pt-2">
                {[['bi-patch-check-fill','text-warning','Verified badge'],
                  ['bi-people-fill','text-warning','Squad roster'],
                  ['bi-briefcase-fill','text-warning','Post jobs & tryouts'],
                  ['bi-search','text-warning','Player search'],
                ].map(([icon, cls, label]) => (
                  <div key={label} className="d-flex align-items-center gap-2 small" style={{ color: 'rgba(255,255,255,.8)' }}>
                    <i className={`bi ${icon} ${cls}`} /> {label}
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12 col-lg-5 d-none d-lg-block">
              <div className="position-relative">
                <img src="/img/football-stadium.jpg" alt="Football club"
                  className="rounded-4 w-100" style={{ height: 380, objectFit: 'cover', opacity: .75 }} />
                {/* Floating verified badge card */}
                <div className="position-absolute start-0 top-0 m-4 p-3 rounded-3"
                  style={{ background: 'rgba(5,11,31,.92)', border: '1px solid rgba(111,66,193,.4)', backdropFilter: 'blur(8px)', minWidth: 210 }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-patch-check-fill" style={{ color: '#c084fc', fontSize: 22 }} />
                    <div>
                      <div className="fw-bold text-white small">Verified Club</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.55)' }}>Identity confirmed by SportBridge</div>
                    </div>
                  </div>
                  <div className="d-flex gap-3" style={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>
                    <span><i className="bi bi-people-fill me-1" />24 squad members</span>
                  </div>
                  <div className="d-flex gap-3 mt-1" style={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>
                    <span><i className="bi bi-briefcase me-1" />3 open positions</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <svg viewBox="0 0 1440 48" fill="var(--bs-body-bg)" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', marginTop: 32 }}>
          <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
        </svg>
      </div>

      {/* ── Features grid ── */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="badge mb-3 px-3 py-2" style={{ background: '#6f42c1', color: '#fff', fontSize: 12 }}>Full toolkit</span>
          <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>Everything clubs and academies need</h2>
          <p className="text-muted lead" style={{ maxWidth: '50ch', margin: '0 auto' }}>
            From squad management to global player search — built for the serious club.
          </p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {features.map(({ icon, colour, title, body }) => (
            <div className="col" key={title}>
              <div className="card h-100 p-4" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)', transition: 'transform .2s, box-shadow .2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--fc-shadow)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--fc-shadow-sm)' }}>
                <div className="d-flex align-items-center justify-content-center rounded-3 mb-3"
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

      <section className="container pb-5" aria-labelledby="academy-staff-roles">
        <div className="text-center mb-4">
          <h2 id="academy-staff-roles" className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>Build your complete staff</h2>
          <p className="text-muted">Bring scouting, analysis and coaching together with the right people around your players.</p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {staffRoles.map(([title, description]) => (
            <div className="col" key={title}>
              <article className="card h-100 p-3">
                <h3 className="h6 fw-bold mb-2">{title}</h3>
                <p className="small text-muted mb-0">{description}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      {/* ── Verification steps ── */}
      <div id="verify-steps" style={{ background: 'linear-gradient(135deg,rgba(111,66,193,.07),rgba(168,85,247,.04))' }}>
        <div className="container py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>How club verification works</h2>
            <p className="text-muted" style={{ maxWidth: '50ch', margin: '0 auto' }}>
              Verification is straightforward and usually completes within 48 hours.
            </p>
          </div>
          <div className="row g-4">
            {verifySteps.map(({ step, label, detail }) => (
              <div className="col-12 col-md-6 col-lg-4" key={step}>
                <div className="card p-4 h-100" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)' }}>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="d-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                      style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#6f42c1,#9b59b6)', color: '#fff', fontSize: 18, fontFamily: 'var(--fc-font-heading)' }}>
                      {step}
                    </div>
                    <div className="fw-bold">{label}</div>
                  </div>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{detail}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Optional FIFA TMS note */}
          <div className="card p-4 mt-4 d-flex flex-row gap-3 align-items-start"
            style={{ background: 'rgba(245,179,1,.07)', border: '1.5px solid rgba(245,179,1,.35)', borderRadius: 16 }}>
            <i className="bi bi-award-fill flex-shrink-0 mt-1" style={{ color: '#F5B301', fontSize: 22 }} />
            <div>
              <div className="fw-bold mb-1" style={{ color: '#b45309' }}>Fast-track option — FIFA TMS Connect ID</div>
              <p className="text-muted small mb-0">
                If your club is registered on FIFA Transfer Matching System, providing your FIFA TMS Connect ID during
                verification fast-tracks approval. Our team cross-checks the ID directly with FIFA TMS.
                Contact us for free guidance on registering your club on FIFA TMS if you haven't done it yet.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ background: 'linear-gradient(135deg,#6f42c1,#9b59b6)' }}>
        <div className="container py-5 text-center">
          <i className="bi bi-building d-block mb-3 text-white" style={{ fontSize: 48, opacity: .9 }} />
          <h2 className="display-6 fw-bold text-white mb-3">Get your club verified today</h2>
          <p className="lead text-white mb-4" style={{ opacity: .85 }}>
            Register your club or academy and start building your verified squad on a global stage.
          </p>
          <button className="btn btn-warning btn-lg fw-bold d-inline-flex align-items-center gap-2 px-5"
            style={{ color: '#071a3d', fontSize: 18 }}
            type="button" onClick={() => onSignup('academy')}>
            <i className="bi bi-building" /> Register your club / academy
          </button>
        </div>
      </div>
    </div>
  )
}
