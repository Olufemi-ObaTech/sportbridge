/**
 * PrivacyPolicyPage.jsx
 * DRAFT — FOR LEGAL REVIEW BEFORE PUBLISHING
 */
export default function PrivacyPolicyPage({ onBack }) {
  return (
    <main className="container py-5" style={{ maxWidth: 760 }}>
      <button className="btn btn-link p-0 mb-4 text-muted small d-flex align-items-center gap-1"
        type="button" onClick={onBack}>
        <i className="bi bi-arrow-left" /> Back to home
      </button>

      <h1 className="h2 fw-bold mb-1" style={{ color: 'var(--fc-blue-700)' }}>Privacy Policy</h1>
      <p className="text-muted mb-5">SportBridge · sportbridge.online</p>

      {[
        {
          title: '1. Who we are',
          body: `SportBridge ("we", "us", "our") is an independent online platform that connects football players, clubs, academies, agents, scouts and coaches. Our website is sportbridge.online. To contact us about data privacy, email us through the Contact Us page.`,
        },
        {
          title: '2. What data we collect',
          body: `When you create an account we collect: your name, email address, your chosen role (player, club, agent, coach, analyst), and your sport preference. When you complete a player profile we may collect: age, age group, nationality, country, region, playing position, preferred foot, height, weight, current club, career history, achievements and a biography. Identity verification: for verification we collect government-issued identity document details (NIN number, passport number), scanned document images, and in the case of clubs, company registration numbers and facility photos. These verification documents are stored privately and are never shown publicly. If you upload a CV or video, that file is stored securely. We also collect usage data (pages visited, features used) to improve the platform.`,
        },
        {
          title: '3. How we use your data',
          body: `We use your data to: operate and improve the SportBridge platform; verify your identity so other users can trust your profile; allow clubs, agents and scouts to find and contact you (only after contact unlock); send you notifications about messages, verifications and account activity; comply with our legal obligations. We do not sell your personal data to third parties. We do not use your data for advertising.`,
        },
        {
          title: '4. Where your data is stored',
          body: `Your data is stored on Supabase (supabase.com), a database provider whose infrastructure is hosted in the European Union. Files you upload (photos, videos, documents) are stored in Supabase Storage. The platform is hosted on Vercel (vercel.com) with servers in the USA and Europe. By using SportBridge you consent to your data being processed in these locations.`,
        },
        {
          title: '5. Identity documents',
          body: `Verification documents (NIN slip, passport scans, CAC certificates) are stored in a private bucket. They cannot be accessed by other users. Admin staff can access them only for the purpose of reviewing your verification request. Documents are deleted within 90 days of account deletion.`,
        },
        {
          title: '6. Under-18 users',
          body: `Players under 18 years old require parental or guardian consent to use SportBridge. Profiles of minor players are restricted — their photos and contact details are not shown publicly. Direct messaging from adult professionals to minor players is blocked. If you believe a minor is using the platform without consent, please contact us immediately.`,
        },
        {
          title: '7. Your contact details',
          body: `Your email address and phone number are never shown publicly on SportBridge. Email is used only for account verification, password reset, and notification emails. We will never share your email or phone number with another user without your consent.`,
        },
        {
          title: '8. Cookies',
          body: `SportBridge uses session cookies to keep you logged in and to remember your language preference. We do not use advertising or tracking cookies. We do not use third-party analytics that track you across other websites.`,
        },
        {
          title: '9. Your rights',
          body: `You have the right to: access the personal data we hold about you; correct inaccurate data; request deletion of your account and data; object to certain uses of your data; receive a copy of your data in a portable format. To exercise these rights, contact us through the Contact Us page. We will respond within 30 days.`,
        },
        {
          title: '10. Account deletion',
          body: `You can request account deletion at any time from your dashboard or by contacting us. When you delete your account: your profile is removed from public view immediately; your personal data is deleted within 30 days; verification documents are deleted within 90 days; messages may be retained for up to 180 days for safety and legal compliance reasons.`,
        },
        {
          title: '11. Changes to this policy',
          body: `We will notify you by email and by an in-app notice if we make material changes to this policy. Continued use of SportBridge after notice of changes constitutes acceptance.`,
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
