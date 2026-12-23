/**
 * notify.js — Calls the Vercel serverless function at /api/notify for transactional emails.
 *
 * Usage:
 *   import { sendNotification } from './lib/notify'
 *   await sendNotification('verification_approved', { to: 'user@email.com', name: 'John' })
 *   await sendNotification('new_message', { to: 'user@email.com', data: { senderName: 'Club X', preview: '...' } })
 */

const NOTIFY_URL    = import.meta.env.VITE_NOTIFY_URL    || '/api/notify'
const NOTIFY_SECRET = import.meta.env.VITE_NOTIFY_SECRET || ''

/**
 * @param {string} type - notification type
 * @param {{ to: string, name?: string, data?: object }} opts
 * @returns {Promise<boolean>} true if sent successfully
 */
export async function sendNotification(type, { to, name, data } = {}) {
  if (!to) return false
  try {
    const headers = { 'content-type': 'application/json' }
    if (NOTIFY_SECRET) headers['x-notify-secret'] = NOTIFY_SECRET
    const res = await fetch(NOTIFY_URL, {
      method:  'POST',
      headers,
      body:    JSON.stringify({ type, to, name, data }),
    })
    return res.ok
  } catch (err) {
    console.warn('sendNotification failed (non-critical):', err.message)
    return false
  }
}
