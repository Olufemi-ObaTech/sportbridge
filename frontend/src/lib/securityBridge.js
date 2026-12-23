const ALLOWED_EVENT_TYPES = new Set(['frontend_error', 'security_error'])
const ALLOWED_SOURCES = new Set([
  'react_error_boundary',
  'window_error',
  'unhandled_rejection',
  'security_policy_violation',
])
const recentEvents = new Map()

function safeErrorName(value) {
  const name = value && typeof value === 'object' ? value.name : null
  return String(name || 'Error').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 80) || 'Error'
}

export function reportSecurityEvent(supabase, eventType, errorName, source) {
  if (!supabase || !ALLOWED_EVENT_TYPES.has(eventType) || !ALLOWED_SOURCES.has(source)) return

  const pagePath = window.location.pathname.slice(0, 200)
  const safeName = safeErrorName(errorName)
  const eventKey = `${eventType}:${source}:${safeName}`
  const lastReported = recentEvents.get(eventKey) || 0
  if (Date.now() - lastReported < 60_000) return
  recentEvents.set(eventKey, Date.now())

  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.warn('Security event could not be reported:', error.code || 'session_unavailable')
      return
    }

    if (!data.session) return

    return supabase.from('security_events').insert({
      event_type: eventType,
      source,
      error_name: safeName,
      page_path: pagePath,
    }).then(({ error: insertError }) => {
      if (insertError) console.warn('Security event could not be reported:', insertError.code || 'request_failed')
    })
  }).catch((error) => {
    console.warn('Security event could not be reported:', safeErrorName(error))
  })
}

export function installSecurityBridge(supabase) {
  window.addEventListener('error', (event) => {
    if (event.target && event.target !== window) return
    reportSecurityEvent(supabase, 'frontend_error', event.error, 'window_error')
  })

  window.addEventListener('unhandledrejection', (event) => {
    reportSecurityEvent(supabase, 'frontend_error', event.reason, 'unhandled_rejection')
  })

  window.addEventListener('securitypolicyviolation', () => {
    reportSecurityEvent(supabase, 'security_error', 'SecurityPolicyViolation', 'security_policy_violation')
  })
}
