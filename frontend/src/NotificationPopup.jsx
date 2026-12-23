/**
 * NotificationPopup.jsx
 * Real-time popup notifications for all users and admin.
 * Subscribes to Supabase Realtime and shows toast-style popups.
 * Triggers on:
 *  - New feed posts (community_post)
 *  - Profile updates (profile_updated)
 *  - New members (new_member)
 *  - Verifications (verification_approved/rejected)
 */
import { useEffect, useRef, useState } from 'react'

const ROLE_ICONS = {
  player: 'bi-person-arms-up',
  coach: 'bi-clipboard2-pulse',
  agent: 'bi-binoculars',
  academy: 'bi-building',
  sports_analyst: 'bi-graph-up-arrow',
  super_admin: 'bi-shield-check',
}

const ROLE_COLOURS = {
  player: '#2F7DF0',
  coach: '#F5B301',
  agent: '#198754',
  academy: '#6f42c1',
  sports_analyst: '#fd7e14',
  super_admin: '#dc3545',
}

function NotifToast({ notif, onDismiss }) {
  const icon = notif.icon || 'bi-bell-fill'
  const colour = notif.colour || '#2F7DF0'

  return (
    <div
      className="d-flex align-items-start gap-3 rounded-3 p-3 shadow-lg mb-2"
      style={{
        background: '#fff',
        border: `1.5px solid ${colour}33`,
        borderLeft: `4px solid ${colour}`,
        maxWidth: 340,
        animation: 'slideInRight .3s ease',
        position: 'relative',
      }}
      role="alert"
      aria-live="polite"
    >
      <span
        className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
        style={{ width: 36, height: 36, background: colour + '18', color: colour, fontSize: 16 }}
      >
        <i className={`bi ${icon}`} />
      </span>
      <div className="flex-grow-1 min-w-0">
        <div className="fw-semibold small mb-1" style={{ color: '#0B1220', lineHeight: 1.3 }}>
          {notif.title}
        </div>
        <div className="small text-muted text-truncate" style={{ fontSize: 12 }}>
          {notif.body}
        </div>
      </div>
      <button
        type="button"
        className="btn btn-link p-0 text-muted flex-shrink-0"
        style={{ fontSize: 12, lineHeight: 1 }}
        onClick={() => onDismiss(notif.id)}
        aria-label="Dismiss"
      >
        <i className="bi bi-x-lg" />
      </button>
    </div>
  )
}

export default function NotificationPopup({ supabase, user, isAdmin }) {
  const [toasts, setToasts] = useState([])
  const channelRef = useRef(null)
  const counter = useRef(0)

  const addToast = (title, body, icon, colour) => {
    const id = ++counter.current
    setToasts(prev => [...prev.slice(-4), { id, title, body, icon, colour }])
    // Auto-dismiss after 6 seconds
    setTimeout(() => dismissToast(id), 6000)
  }

  const dismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  useEffect(() => {
    if (!supabase) return

    // Subscribe to feed_posts inserts
    const feedChannel = supabase
      .channel('realtime:feed_posts')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'feed_posts',
        filter: `status=eq.published`,
      }, (payload) => {
        // Don't notify the author themselves
        if (payload.new?.author_id === user?.id) return
        addToast(
          '📣 New Community Post',
          'Someone just posted in the Community Feed.',
          'bi-newspaper',
          '#2F7DF0'
        )
      })
      .subscribe()

    // Subscribe to profiles updates (for admin — see when users update profiles)
    const profileChannel = isAdmin
      ? supabase
          .channel('realtime:profiles_admin')
          .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'profiles',
          }, (payload) => {
            if (payload.new?.id === user?.id) return
            const role = payload.new?.role || 'player'
            addToast(
              '👤 Profile Updated',
              `${payload.new?.full_name || 'A member'} updated their ${role} profile.`,
              ROLE_ICONS[role] || 'bi-person',
              ROLE_COLOURS[role] || '#2F7DF0'
            )
          })
          .subscribe()
      : null

    // Subscribe to new user registrations (admin only)
    const newMemberChannel = isAdmin
      ? supabase
          .channel('realtime:new_members')
          .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'profiles',
          }, (payload) => {
            if (payload.new?.role === 'super_admin') return
            const role = payload.new?.role || 'player'
            addToast(
              '🎉 New Member Joined!',
              `${payload.new?.full_name || 'A new member'} just registered as a ${role}.`,
              ROLE_ICONS[role] || 'bi-person-plus',
              '#198754'
            )
          })
          .subscribe()
      : null

    // Subscribe to notifications table for current user
    const notifChannel = user
      ? supabase
          .channel('realtime:notifications_' + user.id)
          .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.id}`,
          }, (payload) => {
            const type = payload.new?.notification_type || 'info'
            const data = payload.new?.data || {}
            const typeMap = {
              verification_approved: { icon: 'bi-patch-check-fill', colour: '#198754', title: '✅ Verified!' },
              verification_rejected: { icon: 'bi-x-circle-fill', colour: '#dc3545', title: '⚠️ Verification' },
              new_message:           { icon: 'bi-chat-dots-fill',  colour: '#2F7DF0', title: '💬 New Message' },
              admin_message:         { icon: 'bi-shield-check',    colour: '#dc3545', title: '📬 Admin Message' },
            }
            const meta = typeMap[type] || { icon: 'bi-bell-fill', colour: '#2F7DF0', title: 'Notification' }
            addToast(meta.title, data.message || 'You have a new notification.', meta.icon, meta.colour)
          })
          .subscribe()
      : null

    channelRef.current = { feedChannel, profileChannel, newMemberChannel, notifChannel }

    return () => {
      supabase.removeChannel(feedChannel)
      if (profileChannel) supabase.removeChannel(profileChannel)
      if (newMemberChannel) supabase.removeChannel(newMemberChannel)
      if (notifChannel) supabase.removeChannel(notifChannel)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, user?.id, isAdmin])

  if (toasts.length === 0) return null

  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(120%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          pointerEvents: 'none',
        }}
      >
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'auto' }}>
            <NotifToast notif={t} onDismiss={dismissToast} />
          </div>
        ))}
      </div>
    </>
  )
}
