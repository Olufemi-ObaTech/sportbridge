/**
 * ChildSafetyPage.jsx
 * DRAFT — FOR LEGAL REVIEW BEFORE PUBLISHING
 */
export default function ChildSafetyPage({ onBack }) {
  return (
    <main className="container py-5" style={{ maxWidth: 760 }}>
      <button className="btn btn-link p-0 mb-4 text-muted small d-flex align-items-center gap-1"
        type="button" onClick={onBack}>
        <i className="bi bi-arrow-left" /> Back to home
      </button>

      <h1 className="h2 fw-bold mb-1" style={{ color: 'var(--fc-blue-700)' }}>Child Safety Policy</h1>
      <p className="text-muted mb-5">SportBridge · sportbridge.online</p>

      <div className="card p-4 mb-5 d-flex flex-row gap-3 align-items-start"
        style={{ background: 'rgba(220,53,69,.06)', border: '1.5px solid rgba(220,53,69,.25)' }}>
        <i className="bi bi-shield-fill-check text-danger flex-shrink-0 mt-1" style={{ fontSize: 24 }} />
        <div>
          <div className="fw-bold mb-1">Our commitment</div>
          <p className="text-muted small mb-0">
            SportBridge is committed to the safety and welfare of young people on our platform.
            We take all concerns about child safety seriously and act on them promptly.
          </p>
        </div>
      </div>

      {[
        {
          title: '1. Age requirements',
          body: `Users must be at least 13 years old to register on SportBridge. Users under 18 are considered minors. A parent or legal guardian must give written consent before a minor can create an account or have a profile on the platform. By registering a minor's account, the parent or guardian confirms they have given this consent.`,
        },
        {
          title: '2. What data we collect about minors',
          body: `For minor players we collect the same profile information as adult players (name, age group, position, nationality, playing stats). We do not collect birth dates publicly. We do not display a minor's exact age — only their age group (e.g. U17). Minor players' photos are not shown publicly to logged-out visitors. Full profile details for minors are only visible to verified users.`,
        },
        {
          title: '3. How minor profiles are protected',
          body: `Players whose age group is U13, U15 or U17 receive the following automatic protections: their photos are hidden from public (non-logged-in) visitors; their name is displayed with last initial only in public search results; direct messages from adult professionals (agents, coaches, academy staff, analysts) to minor players are blocked on the platform; their profiles can only be fully viewed by other verified users.`,
        },
        {
          title: '4. Guardian consent',
          body: `When a user sets their age group to U13, U15 or U17, they are shown a consent confirmation prompt before saving their profile. By confirming, the person managing the account confirms that a parent or guardian has given consent. SportBridge may request a signed consent form during the verification process for minor players.`,
        },
        {
          title: '5. Admin oversight of youth conversations',
          body: `SportBridge admin staff have access to view any conversation involving a minor player account. Any conversation between an adult professional and a minor that reaches our platform is flagged for review. If we identify an adult attempting to contact a minor inappropriately, the adult's account is suspended immediately pending investigation.`,
        },
        {
          title: '6. Reporting a concern',
          body: `If you believe a child is at risk, is being contacted inappropriately, or if you suspect an adult is using SportBridge to target young players, please contact us immediately through the Contact Us page or by emailing us directly. All child safety reports are treated as urgent and investigated as a priority. If we believe there is an immediate risk to a child, we will report the matter to the relevant authorities.`,
        },
        {
          title: '7. Content involving minors',
          body: `It is strictly prohibited to upload, share or solicit any sexual content involving minors. Any such content discovered on the platform will be removed immediately, the account permanently disabled, and the matter reported to law enforcement and to the relevant national child protection authority.`,
        },
        {
          title: '8. Contact and reporting',
          body: `To report a child safety concern, use the Report button on any profile or contact us through the Contact Us page. All reports are treated confidentially to the extent permitted by our legal obligations. We may be required by law to report certain matters to authorities even without your consent.`,
        },
      ].map(({ title, body }) => (
        <section key={title} className="mb-4">
          <h2 className="h5 fw-bold mb-2" style={{ color: 'var(--fc-blue-700)' }}>{title}</h2>
          <p className="text-muted" style={{ lineHeight: 1.75 }}>{body}</p>
        </section>
      ))}
    </main>
  )
}
