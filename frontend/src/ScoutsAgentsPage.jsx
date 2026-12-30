/**
 * ScoutsAgentsPage.jsx — Public info page for scouts and agents (no login required)
 */
export default function ScoutsAgentsPage({ onSignup, onBack }) {
  const hiringRoles = [
    ['Head Coach', 'Leads the first-team or academy coaching programme and sets the playing philosophy.'],
    ['First Team Manager', 'Coordinates senior-team training, selection and match preparation.'],
    ['Sporting Director', 'Connects recruitment, coaching and long-term club strategy.'],
    ['Technical Director', 'Sets technical standards and player-development pathways across teams.'],
    ['Director of Football', 'Oversees football operations, squad planning and recruitment.'],
    ['Head of Recruitment', 'Builds the scouting strategy and manages player identification.'],
    ['Head of Analysis', 'Leads performance and opposition analysis for the coaching staff.'],
    ['Chief Scout', 'Coordinates regional and international scouting coverage.'],
    ['Performance Analyst', 'Turns match and training data into practical performance insights.'],
    ['Video Analyst', 'Breaks down match footage to support coaching and recruitment decisions.'],
    ['Data Analyst', 'Uses statistical models and datasets to inform player evaluation.'],
  ]

  const tools = [
    {
      icon: 'bi-search',
      colour: '#198754',
      title: 'Advanced player search',
      body: 'Filter the full player database by position, age group, nationality, preferred foot, region, availability and contract status. Combine filters to find exactly the profile your club needs in seconds.',
    },
    {
      icon: 'bi-camera-video-fill',
      colour: '#2F7DF0',
      title: 'Full-match video access',
      body: 'Every verified player can upload uncut full-match footage. Watch 90 minutes of real performance — not just an edited showreel — before you decide to make contact.',
    },
    {
      icon: 'bi-film',
      colour: '#6f42c1',
      title: 'Video hash integrity check',
      body: 'All uploaded videos are SHA-256 hashed. If the same video is submitted by a second account, the system flags it as a duplicate. You can trust what you are watching is real.',
    },
    {
      icon: 'bi-bookmark-star-fill',
      colour: '#F5B301',
      title: 'Watchlist & pipeline tracking',
      body: 'Save players to your personal watchlist and track their availability, new uploads and profile updates over time. Build a scouting pipeline you can review at any point.',
    },
    {
      icon: 'bi-lock-fill',
      colour: '#dc3545',
      title: 'Secure contact unlock',
      body: 'Request secure contact access for any player. The player is notified and decides whether to accept. Phone numbers and emails are never publicly exposed — all communication goes through the secured inbox.',
    },
    {
      icon: 'bi-send-fill',
      colour: '#0dcaf0',
      title: 'Direct player messaging',
      body: 'Send and receive messages directly inside the SportBridge inbox. All messages are logged and monitored for safety. Players can reply, attach media and accept or decline your request.',
    },
    {
      icon: 'bi-megaphone-fill',
      colour: '#fd7e14',
      title: 'Post Player Needed opportunities',
      body: 'Post specific Player Needed listings with position, age group, region, contract type and budget. Verified players matching your criteria receive a notification and can apply directly.',
    },
    {
      icon: 'bi-calendar-event-fill',
      colour: '#198754',
      title: 'Post verified tryouts',
      body: 'Announce open tryouts with date, venue, positions and fee details. All tryouts with fees are reviewed by our admin team before going live. Fraud keywords trigger automatic admin review.',
    },
    {
      icon: 'bi-graph-up-arrow',
      colour: '#2F7DF0',
      title: 'Player stats & career history',
      body: 'View each player\'s full career timeline — clubs, seasons, appearances, goals, assists and clean sheets — alongside their current stats summary. No need to request documents first.',
    },
    {
      icon: 'bi-patch-check-fill',
      colour: '#198754',
      title: 'Verified identity assurance',
      body: 'Every player with a Verified ✓ badge has had their identity confirmed by the SportBridge team through NIN, passport or federation documents. No fake profiles, no doubt.',
    },
    {
      icon: 'bi-people-fill',
      colour: '#6f42c1',
      title: 'Full members directory',
      body: 'Browse all roles — players, coaches, clubs, analysts and other agents — in one filterable directory. Find staff and collaborators as well as players.',
    },
    {
      icon: 'bi-award-fill',
      colour: '#F5B301',
      title: 'Free FIFA agent exam guidance',
      body: 'Get free consultation from the SportBridge team on FIFA TMS, FIFA Connect and the FIFA Football Agent Exam requirements. No cost, no obligation. Use the Contact page to request a session.',
    },
    {
      icon: 'bi-robot',
      colour: '#2F7DF0',
      title: 'International AI Scout',
      body: 'On any player\'s video tab, click "International AI Scout" to generate an instant AI-powered scouting report. The report scores 16 football attributes, identifies strengths and development areas, and delivers a personalised improvement plan — all inside the browser, no API key needed. Optionally upgrades to Google Gemini AI for deeper YouTube video analysis.',
    },
    {
      icon: 'bi-mortarboard-fill',
      colour: '#198754',
      title: 'Sport Education access',
      body: 'Access the SportBridge Education Centre — UEFA and CAF coaching content, OFA courses, sports science resources, fitness and tactical modules. Each course has lesson quizzes, a final exam and a downloadable certificate. Available in all five platform languages.',
    },
  ]

  const verifyMethods = [
    {
      icon: 'bi-patch-check-fill',
      colour: '#198754',
      title: 'FIFA Licensed Agent',
      doc: 'Submit your FIFA intermediary licence number and an international passport scan.',
      badge: 'Verified FIFA Agent',
    },
    {
      icon: 'bi-building',
      colour: '#2F7DF0',
      title: 'FA / Federation Verified',
      doc: 'Submit a verification letter from your national football association (NFF, CAF, FA England, CONMEBOL member etc.).',
      badge: 'Verified Agent',
    },
  ]

  return (
    <div style={{ background: 'var(--bs-body-bg)' }}>
      {/* ── Hero ── */}
      <div style={{ background: 'linear-gradient(135deg, #071a3d 0%, #0a2444 55%, #0d2b1e 100%)', color: '#fff', paddingBottom: 0 }}>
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
                <i className="bi bi-binoculars" style={{ color: '#20c997' }} /> For Scouts &amp; Agents
              </span>
              <h1 className="display-4 fw-bold mb-4" style={{ lineHeight: 1.15 }}>
                Scout smarter.<br />
                <span style={{ background: 'linear-gradient(90deg,#20c997,#0dcaf0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Find verified talent.
                </span>
              </h1>
              <p className="lead mb-4" style={{ color: 'rgba(255,255,255,.8)', maxWidth: '54ch' }}>
                SportBridge gives scouts and agents a searchable database of identity-verified players with
                full-match video, career stats and real-time availability — all from one trusted platform.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-lg fw-bold d-flex align-items-center gap-2 px-4"
                  style={{ background: 'linear-gradient(135deg,#198754,#20c997)', color: '#fff', border: 'none' }}
                  type="button" onClick={() => onSignup('agent')}>
                  <i className="bi bi-person-plus" /> Register as scout / agent
                </button>
                <a href="#verify-section" className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 px-4">
                  <i className="bi bi-shield-check" /> How verification works
                </a>
              </div>
              <div className="d-flex flex-wrap gap-4 mt-5 pt-2">
                {[['bi-search','text-success','Advanced search'],
                  ['bi-camera-video-fill','text-success','Full-match video'],
                  ['bi-bookmark-star-fill','text-warning','Watchlist'],
                  ['bi-lock-fill','text-success','Secure contact'],
                ].map(([icon, cls, label]) => (
                  <div key={label} className="d-flex align-items-center gap-2 small" style={{ color: 'rgba(255,255,255,.8)' }}>
                    <i className={`bi ${icon} ${cls}`} /> {label}
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12 col-lg-5 d-none d-lg-block">
              <div className="position-relative">
                <img src="/img/football-stadium1.jpg" alt="Scouting from the stands"
                  className="rounded-4 w-100" style={{ height: 380, objectFit: 'cover', opacity: .8 }} />
                <div className="position-absolute end-0 top-0 m-4 p-3 rounded-3"
                  style={{ background: 'rgba(5,11,31,.92)', border: '1px solid rgba(32,201,151,.3)', backdropFilter: 'blur(8px)', minWidth: 200 }}>
                  <div className="small fw-bold text-white mb-2 d-flex align-items-center gap-2">
                    <i className="bi bi-funnel-fill text-success" /> Active Filters
                  </div>
                  {[['Position','Centre Forward'],['Region','Lagos'],['Foot','Right'],['Status','Available Now']].map(([k,v]) => (
                    <div key={k} className="d-flex justify-content-between" style={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>
                      <span style={{ opacity: .6 }}>{k}</span><span className="fw-semibold text-white">{v}</span>
                    </div>
                  ))}
                  <div className="mt-2 pt-2 border-top border-secondary fw-bold" style={{ fontSize: 11, color: '#20c997' }}>
                    <i className="bi bi-people-fill me-1" /> 14 players found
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

      {/* ── Tools grid ── */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <span className="badge mb-3 px-3 py-2" style={{ background: '#198754', color: '#fff', fontSize: 12 }}>Full toolkit</span>
          <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>Everything scouts and agents need</h2>
          <p className="text-muted lead" style={{ maxWidth: '50ch', margin: '0 auto' }}>
            Purpose-built tools — not a job board, not a WhatsApp group.
          </p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {tools.map(({ icon, colour, title, body }) => (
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

      <section className="container pb-5" aria-labelledby="scout-hiring-roles">
        <div className="text-center mb-4">
          <h2 id="scout-hiring-roles" className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>Who scouts look for</h2>
          <p className="text-muted">Football recruitment involves a whole decision-making team. Build trusted connections with the people who identify, assess and sign talent.</p>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {hiringRoles.map(([title, description]) => (
            <div className="col" key={title}>
              <article className="card h-100 p-3">
                <h3 className="h6 fw-bold mb-2">{title}</h3>
                <p className="small text-muted mb-0">{description}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      {/* ── Verification section ── */}
      <div id="verify-section" style={{ background: 'linear-gradient(135deg,rgba(25,135,84,.06),rgba(32,201,151,.04))' }}>
        <div className="container py-5">
          <div className="text-center mb-5">
            <h2 className="display-6 fw-bold" style={{ color: 'var(--fc-blue-700)' }}>How agent verification works</h2>
            <p className="text-muted" style={{ maxWidth: '50ch', margin: '0 auto' }}>
              To post opportunities and unlock player contact details you must complete verification.
              This protects players from fraudulent approaches — and builds trust in your profile.
            </p>
          </div>
          <div className="row g-4 mb-5">
            {verifyMethods.map(({ icon, colour, title, doc, badge }) => (
              <div className="col-12 col-md-6" key={title}>
                <div className="card p-4 h-100" style={{ border: `2px solid ${colour}30` }}>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: 48, height: 48, background: colour + '18', color: colour, fontSize: 22 }}>
                      <i className={`bi ${icon}`} />
                    </div>
                    <div>
                      <div className="fw-bold">{title}</div>
                      <span className="badge mt-1" style={{ background: colour, fontSize: 10 }}>{badge}</span>
                    </div>
                  </div>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{doc}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Process steps */}
          <div className="row g-3">
            {[
              { n: '1', t: 'Register', d: 'Create your agent / scout account with your name, email and password.' },
              { n: '2', t: 'Submit documents', d: 'Upload your FIFA licence or FA letter plus an international passport scan.' },
              { n: '3', t: 'Admin review (48h)', d: 'Our team verifies your documents and approves your Verified Agent badge.' },
              { n: '4', t: 'Start scouting', d: 'Access the full player database, unlock contacts and post opportunities.' },
            ].map(({ n, t, d }) => (
              <div className="col-12 col-sm-6 col-lg-3" key={n}>
                <div className="card p-4 h-100 text-center" style={{ border: 'none', boxShadow: 'var(--fc-shadow-sm)' }}>
                  <div className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle fw-bold"
                    style={{ width: 48, height: 48, background: 'linear-gradient(135deg,#198754,#20c997)', color: '#fff', fontSize: 20, fontFamily: 'var(--fc-font-heading)' }}>
                    {n}
                  </div>
                  <div className="fw-bold mb-1">{t}</div>
                  <p className="text-muted small mb-0">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Anti-scam notice ── */}
      <div className="container py-4">
        <div className="card p-4 d-flex flex-row gap-3 align-items-start"
          style={{ background: 'rgba(220,53,69,.05)', border: '1.5px solid rgba(220,53,69,.25)', borderRadius: 16 }}>
          <i className="bi bi-exclamation-triangle-fill text-danger flex-shrink-0 mt-1" style={{ fontSize: 24 }} />
          <div>
            <div className="fw-bold text-danger mb-1">Zero tolerance for fee charging</div>
            <p className="text-muted small mb-0">
              Agents and scouts who charge players a fee to arrange a trial, introduction or opportunity will be permanently
              removed from SportBridge and reported to their national football association. All fee-based tryout posts
              are reviewed by our admin team before going live. Posts with fraud keywords are automatically held.
            </p>
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ background: 'linear-gradient(135deg,#198754,#20c997)' }}>
        <div className="container py-5 text-center">
          <i className="bi bi-binoculars d-block mb-3 text-white" style={{ fontSize: 48, opacity: .9 }} />
          <h2 className="display-6 fw-bold text-white mb-3">Start scouting today</h2>
          <p className="lead text-white mb-4" style={{ opacity: .85 }}>
            Create your verified agent account and access the full SportBridge player database.
          </p>
          <button className="btn btn-warning btn-lg fw-bold d-inline-flex align-items-center gap-2 px-5"
            style={{ color: '#071a3d', fontSize: 18 }}
            type="button" onClick={() => onSignup('agent')}>
            <i className="bi bi-person-plus" /> Register as scout / agent
          </button>
        </div>
      </div>
    </div>
  )
}
