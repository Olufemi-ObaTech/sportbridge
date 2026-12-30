/**
 * TermsOfServicePage.jsx
 * DRAFT — FOR LEGAL REVIEW BEFORE PUBLISHING
 */
export default function TermsOfServicePage({ onBack }) {
  return (
    <main className="container py-5" style={{ maxWidth: 760 }}>
      <button className="btn btn-link p-0 mb-4 text-muted small d-flex align-items-center gap-1"
        type="button" onClick={onBack}>
        <i className="bi bi-arrow-left" /> Back to home
      </button>

      <h1 className="h2 fw-bold mb-1" style={{ color: 'var(--fc-blue-700)' }}>Terms of Service</h1>
      <p className="text-muted mb-5">SportBridge · sportbridge.online</p>

      {[
        {
          title: '1. Acceptance',
          body: `By creating an account on SportBridge you agree to these Terms of Service. If you do not agree, do not use the platform. These terms apply to all users including players, clubs, academies, agents, scouts, coaches and sports analysts.`,
        },
        {
          title: '2. Who can use SportBridge',
          body: `You must be at least 13 years old to create an account. Users under 18 must have parental or guardian consent. By registering you confirm that you have the right to use the platform and that the information you provide is accurate.`,
        },
        {
          title: '3. Acceptable use',
          body: `You agree not to: impersonate another person or organisation; submit false identity documents; charge players a fee to arrange a trial, introduction or opportunity; post fraudulent tryout or job listings; share another user's contact details, photos or personal information without consent; use the platform for any purpose that is illegal in your country; attempt to access data belonging to other users; use automated tools to scrape or bulk-download data.`,
        },
        {
          title: '4. No fee charging by agents',
          body: `Agents, scouts and clubs are strictly prohibited from charging players any fee in connection with a trial, introduction, opportunity or profile access arranged through SportBridge. Any account found charging players will be permanently disabled without notice. SportBridge may report such conduct to the relevant national football association or regulatory authority.`,
        },
        {
          title: '5. Verification',
          body: `Submitting false or altered identity documents for verification is a serious breach of these terms and may constitute fraud under applicable law. SportBridge reserves the right to report suspected document fraud to relevant authorities. Verified badges are granted by SportBridge at our sole discretion and may be removed if we find evidence of misrepresentation.`,
        },
        {
          title: '6. Content you post',
          body: `You retain ownership of content you post (profile information, photos, videos, messages). By posting content you grant SportBridge a non-exclusive licence to display that content to other users of the platform as part of normal operation. You are responsible for ensuring you have the right to share any content you upload. Do not upload content that is defamatory, obscene, violent, or that infringes another person's intellectual property rights.`,
        },
        {
          title: '7. No payment processing',
          body: `SportBridge does not currently process payments between users. Any financial arrangement between users (such as agency fees, transfer fees, or employment contracts) is entirely between those parties. SportBridge is not a party to any such arrangement and accepts no liability for disputes arising from them.`,
        },
        {
          title: '8. Account suspension and termination',
          body: `SportBridge may suspend or terminate any account that breaches these terms, poses a safety risk, or engages in fraudulent activity. We will give notice where reasonably possible except where immediate action is required for safety or legal reasons. You may appeal a suspension by contacting us through the Contact Us page.`,
        },
        {
          title: '9. Limitation of liability',
          body: `SportBridge is a platform that connects users. We are not responsible for the conduct of users on or off the platform. We do not guarantee that any user is who they claim to be beyond the scope of our verification process. Use the platform with appropriate caution. To the fullest extent permitted by law, SportBridge's liability for any claim arising from use of the platform is limited to the amount you have paid to SportBridge in the preceding 12 months.`,
        },
        {
          title: '10. Changes to these terms',
          body: `We may update these terms from time to time. We will give you at least 14 days notice of material changes by email and by in-app notice. Continued use after the effective date constitutes acceptance.`,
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
