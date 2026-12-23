/**
 * Vercel Serverless Function: /api/notify
 * Sends transactional emails via Brevo for SportBridge events.
 *
 * Required env vars (set in Vercel dashboard → Settings → Environment Variables):
 *   BREVO_API_KEY    — Brevo v3 API key
 *   MAIL_FROM_EMAIL  — noreply@sportbridge.online
 *   MAIL_FROM_NAME   — SportBridge
 *   SITE_URL         — https://sportbridge.online
 *   NOTIFY_SECRET    — optional shared secret to authenticate calls
 *
 * POST body: { type, to, name?, data? }
 */

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email'

const CSS = `
  body { font-family: 'Inter', Arial, sans-serif; background: #F0F4FB; margin: 0; padding: 0; }
  .wrap { max-width: 540px; margin: 40px auto; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 24px rgba(11,43,107,.10); }
  .header { background: linear-gradient(135deg,#2F7DF0,#071a3d); padding: 28px 32px 22px; }
  .header h1 { color: #fff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -.3px; }
  .header p { color: rgba(255,255,255,.75); margin: 4px 0 0; font-size: 13px; }
  .body { padding: 28px 32px; color: #0B1220; }
  .body p { line-height: 1.65; font-size: 14px; color: #3B4A5A; margin: 0 0 16px; }
  .body h2 { font-size: 18px; font-weight: 800; color: #0B1220; margin: 0 0 12px; }
  .btn { display: inline-block; margin: 20px 0 8px; padding: 13px 28px; background: linear-gradient(135deg,#2F7DF0,#071a3d); color: #fff !important; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .badge.success { background: #d1fae5; color: #065f46; }
  .badge.danger  { background: #fee2e2; color: #991b1b; }
  .badge.info    { background: #dbeafe; color: #1e40af; }
  .notice { background: #f0f9ff; border-left: 4px solid #2F7DF0; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 16px 0; font-size: 13px; color: #1e40af; }
  .footer { padding: 18px 32px; border-top: 1px solid #E7EFFC; font-size: 11px; color: #9AA6B8; }
  .footer a { color: #2F7DF0; text-decoration: none; }
`

function wrap(headerTitle, headerSub, bodyHtml) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><style>${CSS}</style></head><body>
  <div class="wrap">
    <div class="header">
      <h1>⚽ SportBridge</h1>
      <p>${headerSub || 'The Verified Football Network'}</p>
    </div>
    <div class="body">
      <h2>${headerTitle}</h2>
      ${bodyHtml}
    </div>
    <div class="footer">
      You received this email because you have a SportBridge account.
      <a href="https://sportbridge.online">sportbridge.online</a> · 
      <a href="https://sportbridge.online">Manage preferences</a>
    </div>
  </div>
  </body></html>`
}

function buildEmail(type, name, data, siteUrl) {
  const greeting = name ? `Hi ${name},` : 'Hello,'
  const dash = `${siteUrl}/`

  switch (type) {
    case 'verification_approved':
      return {
        subject: '✅ Your SportBridge profile is now Verified',
        html: wrap("You're Verified!", 'Identity verification approved', `
          <p>${greeting}</p>
          <p>Your SportBridge identity verification has been <strong>approved</strong>.</p>
          <span class="badge success">✓ Verified Member</span>
          <p style="margin-top:16px">Your verified badge is now live on your profile. You can now:</p>
          <ul style="font-size:14px;color:#3B4A5A;line-height:1.9">
            <li>Send and receive messages via the secure inbox</li>
            <li>View full profiles of verified coaches, agents and clubs</li>
            <li>Apply for jobs and tryouts with your verified profile</li>
          </ul>
          <a href="${dash}" class="btn">Go to your dashboard →</a>
        `),
      }
    case 'verification_rejected':
      return {
        subject: '⚠️ SportBridge verification — action needed',
        html: wrap('Verification needs attention', 'Please review your documents', `
          <p>${greeting}</p>
          <p>Your SportBridge verification submission could not be approved at this time.</p>
          <span class="badge danger">Not approved</span>
          ${data?.reason ? `<div class="notice"><strong>Reviewer note:</strong> ${data.reason}</div>` : ''}
          <p>Please log in and re-submit with the correct documents under "Get Verified".</p>
          <a href="${dash}" class="btn">Go to Get Verified tab →</a>
        `),
      }
    case 'new_message':
      return {
        subject: `💬 New message on SportBridge from ${data?.senderName || 'a member'}`,
        html: wrap('You have a new message', 'Via the SportBridge secure inbox', `
          <p>${greeting}</p>
          <p><strong>${data?.senderName || 'A SportBridge member'}</strong> sent you a message.</p>
          ${data?.preview ? `<div class="notice">"${data.preview.slice(0, 120)}${data.preview.length > 120 ? '…' : ''}"</div>` : ''}
          <a href="${dash}" class="btn">Open inbox →</a>
        `),
      }
    case 'access_granted':
      return {
        subject: '🔓 Profile access granted on SportBridge',
        html: wrap('Access request approved', '', `
          <p>${greeting}</p>
          <p><strong>${data?.playerName || 'A player'}</strong> approved your profile access request.</p>
          <a href="${dash}" class="btn">View profile →</a>
        `),
      }
    case 'access_denied':
      return {
        subject: 'ℹ️ Profile access request on SportBridge',
        html: wrap('Access request declined', '', `
          <p>${greeting}</p>
          <p>Your request for <strong>${data?.playerName || "a player's"}</strong> profile was not approved.</p>
          <a href="${dash}" class="btn">Search players →</a>
        `),
      }
    case 'admin_message':
      return {
        subject: '📬 Message from SportBridge Admin',
        html: wrap('Message from SportBridge', 'Admin notification', `
          <p>${greeting}</p>
          <p>${data?.message || 'You have a new message from the SportBridge team. Please log in to view it.'}</p>
          <a href="${dash}" class="btn">Go to inbox →</a>
        `),
      }
    default:
      return null
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey    = process.env.BREVO_API_KEY
  const fromEmail = process.env.MAIL_FROM_EMAIL || 'noreply@sportbridge.online'
  const fromName  = process.env.MAIL_FROM_NAME  || 'SportBridge'
  const siteUrl   = process.env.SITE_URL         || 'https://sportbridge.online'
  const secret    = process.env.NOTIFY_SECRET

  // Always enforce the secret when it is configured.
  // If NOTIFY_SECRET is absent the endpoint is unprotected — log a warning
  // so the absence is visible in Vercel function logs.
  if (!secret) {
    console.warn('[notify] WARNING: NOTIFY_SECRET is not set. Endpoint is unauthenticated.')
  }

  if (secret && req.headers['x-notify-secret'] !== secret) {
    return res.status(401).json({ error: 'Unauthorized.' })
  }

  if (!apiKey) {
    return res.status(503).json({ error: 'Email service not configured.' })
  }

  const { type, to, name, data } = req.body || {}

  if (!type || !to) {
    return res.status(400).json({ error: 'Missing required fields: type, to.' })
  }

  const email = buildEmail(type, name, data, siteUrl)
  if (!email) {
    return res.status(400).json({ error: `Unknown notification type: ${type}` })
  }

  try {
    const brevoRes = await fetch(BREVO_URL, {
      method:  'POST',
      headers: {
        'api-key':      apiKey,
        'content-type': 'application/json',
        'accept':       'application/json',
      },
      body: JSON.stringify({
        sender:      { name: fromName, email: fromEmail },
        to:          [{ email: to, name: name || undefined }],
        subject:     email.subject,
        htmlContent: email.html,
      }),
    })
    const result = await brevoRes.json()
    if (!brevoRes.ok) throw new Error(result.message || `Brevo error ${brevoRes.status}`)
    return res.status(200).json({ ok: true, messageId: result.messageId })
  } catch (err) {
    console.error('[notify] Brevo error:', err.message)
    return res.status(502).json({ error: err.message })
  }
}
