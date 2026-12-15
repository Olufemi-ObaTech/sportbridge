/**
 * GroupsPage.jsx — SportBridge Groups & Meetings
 * Features: create, edit, update groups; invite by email; group chat;
 * schedule meetings (in-platform link OR external Zoom/Meet);
 * admin sees ALL groups.
 */
import { useEffect, useState, useCallback, useRef } from 'react'

function timeAgo(iso) {
  if (!iso) return ''
  const s = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  if (s < 86400) return `${Math.floor(s/3600)}h ago`
  return new Date(iso).toLocaleDateString('en-GB', { day:'numeric', month:'short' })
}

const ROLE_COLOURS = {
  player:'#2F7DF0', coach:'#F5B301', agent:'#198754',
  academy:'#6f42c1', sports_analyst:'#fd7e14', super_admin:'#dc3545',
}

const EMPTY_FORM = { name:'', description:'', is_private: false }
const EMPTY_MEETING = { title:'', link:'', meeting_type:'external', scheduled_at:'', duration_minutes:60, notes:'' }

export default function GroupsPage({ supabase, user, onSignup, embedded }) {
  const [groups,       setGroups]       = useState([])
  const [activeGroup,  setActiveGroup]  = useState(null)
  const [members,      setMembers]      = useState([])
  const [meetings,     setMeetings]     = useState([])
  const [messages,     setMessages]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [view,         setView]         = useState('list') // list|detail|create|edit|meeting
  const [newMsg,       setNewMsg]       = useState('')
  const [sending,      setSending]      = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')
  const [isAdmin,      setIsAdmin]      = useState(false)
  const [form,         setForm]         = useState(EMPTY_FORM)
  const [inviteEmail,  setInviteEmail]  = useState('')
  const [inviteResult, setInviteResult] = useState(null)
  const [searching,    setSearching]    = useState(false)
  const [meetingForm,  setMeetingForm]  = useState(EMPTY_MEETING)
  const [userRole,     setUserRole]     = useState('member') // role in active group
  const msgEndRef = useRef(null)

  // Auto-scroll chat
  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  const isGroupAdmin = userRole === 'admin' || isAdmin

  const loadGroups = useCallback(async () => {
    if (!supabase || !user) { setLoading(false); return }
    setLoading(true)

    // Check if user is platform admin
    const { data: prof } = await supabase
      .from('profiles').select('role').eq('id', user.id).maybeSingle()
    const adminUser = ['super_admin','admin'].includes(prof?.role)
    setIsAdmin(adminUser)

    let query
    if (adminUser) {
      // Admin sees ALL groups
      query = supabase.from('groups')
        .select('id, name, description, is_private, created_by, created_at, member_count')
        .order('created_at', { ascending: false })
    } else {
      // Regular users see groups they're in
      const { data: memberRows } = await supabase
        .from('group_members').select('group_id').eq('user_id', user.id).eq('status', 'active')
      const groupIds = (memberRows ?? []).map(r => r.group_id)
      if (groupIds.length === 0) { setGroups([]); setLoading(false); return }
      query = supabase.from('groups')
        .select('id, name, description, is_private, created_by, created_at, member_count')
        .in('id', groupIds).order('created_at', { ascending: false })
    }

    const { data } = await query
    setGroups(data ?? [])
    setLoading(false)
  }, [supabase, user])

  useEffect(() => { loadGroups() }, [loadGroups])

  const loadGroupDetail = async (group) => {
    setActiveGroup(group); setView('detail'); setError(''); setNotice('')
    if (!supabase) return

    // Get user's role in this group
    if (!isAdmin) {
      const { data: myMember } = await supabase.from('group_members')
        .select('role').eq('group_id', group.id).eq('user_id', user.id).maybeSingle()
      setUserRole(myMember?.role || 'member')
    } else {
      setUserRole('admin')
    }

    // Members with profiles
    const { data: memberData } = await supabase.from('group_members')
      .select('id, user_id, role, joined_at')
      .eq('group_id', group.id).eq('status', 'active').order('joined_at')

    if (memberData?.length) {
      const ids = memberData.map(m => m.user_id)
      const { data: profData } = await supabase.from('profiles')
        .select('id, full_name, role, verification_status').in('id', ids)
      const profMap = Object.fromEntries((profData ?? []).map(p => [p.id, p]))
      setMembers(memberData.map(m => ({ ...m, profiles: profMap[m.user_id] || {} })))
    } else {
      setMembers([])
    }

    // Meetings
    const { data: meetingData } = await supabase.from('group_meetings')
      .select('id, title, link, meeting_type, scheduled_at, duration_minutes, status, notes, created_by')
      .eq('group_id', group.id).order('scheduled_at', { ascending: false }).limit(20)
    setMeetings(meetingData ?? [])

    // Messages
    const { data: msgData } = await supabase.from('group_messages')
      .select('id, content, sender_id, created_at').eq('group_id', group.id)
      .order('created_at', { ascending: true }).limit(200)

    if (msgData?.length) {
      const senderIds = [...new Set(msgData.map(m => m.sender_id).filter(Boolean))]
      const { data: senderProfs } = await supabase.from('profiles')
        .select('id, full_name, role').in('id', senderIds)
      const sMap = Object.fromEntries((senderProfs ?? []).map(p => [p.id, p]))
      setMessages(msgData.map(m => ({ ...m, profiles: sMap[m.sender_id] || {} })))
    } else {
      setMessages([])
    }
  }

  const createGroup = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setError(''); setNotice('')
    const { data, error: err } = await supabase.from('groups').insert({
      name: form.name.trim(), description: form.description.trim() || null,
      is_private: form.is_private, created_by: user.id, member_count: 1,
    }).select('*').single()
    if (err) { setError(err.message); return }
    await supabase.from('group_members').insert({
      group_id: data.id, user_id: user.id, role: 'admin', status: 'active'
    })
    setGroups(prev => [data, ...prev])
    setForm(EMPTY_FORM)
    setNotice(`✅ Group "${data.name}" created!`)
    loadGroupDetail(data)
  }

  const updateGroup = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !activeGroup) return
    setError(''); setNotice('')
    const { data, error: err } = await supabase.from('groups').update({
      name: form.name.trim(), description: form.description.trim() || null,
      is_private: form.is_private, updated_at: new Date().toISOString(),
    }).eq('id', activeGroup.id).select('*').single()
    if (err) { setError(err.message); return }
    setGroups(prev => prev.map(g => g.id === data.id ? data : g))
    setActiveGroup(data)
    setNotice('✅ Group updated!')
    setView('detail')
  }

  const searchMember = async () => {
    if (!inviteEmail.trim()) return
    setSearching(true); setInviteResult(null)
    const { data } = await supabase.from('profiles')
      .select('id, full_name, role, verification_status')
      .ilike('email', inviteEmail.trim()).maybeSingle()
    setSearching(false)
    setInviteResult(data ?? 'not_found')
  }

  const inviteMember = async () => {
    if (!inviteResult || inviteResult === 'not_found' || !activeGroup) return
    // Check not already a member
    const { data: existing } = await supabase.from('group_members')
      .select('id').eq('group_id', activeGroup.id).eq('user_id', inviteResult.id).maybeSingle()
    if (existing) { setError('This user is already a member.'); return }
    const { error: err } = await supabase.from('group_members').insert({
      group_id: activeGroup.id, user_id: inviteResult.id,
      role: 'member', status: 'active', invited_by: user.id,
    })
    if (err) { setError(err.message); return }
    await supabase.from('groups').update({ member_count: (activeGroup.member_count || 1) + 1 })
      .eq('id', activeGroup.id)
    setNotice(`✅ ${inviteResult.full_name} added!`)
    setInviteEmail(''); setInviteResult(null)
    loadGroupDetail(activeGroup)
  }

  const removeMember = async (memberId, memberUserId) => {
    if (!window.confirm('Remove this member?')) return
    await supabase.from('group_members').update({ status: 'banned' }).eq('id', memberId)
    await supabase.from('groups').update({ member_count: Math.max(1, (activeGroup.member_count || 1) - 1) }).eq('id', activeGroup.id)
    setMembers(prev => prev.filter(m => m.id !== memberId))
    setNotice('Member removed.')
  }

  const sendGroupMessage = async (e) => {
    e.preventDefault()
    if (!newMsg.trim() || !activeGroup) return
    setSending(true)
    const { data, error: err } = await supabase.from('group_messages').insert({
      group_id: activeGroup.id, sender_id: user.id, content: newMsg.trim(),
    }).select('id, content, sender_id, created_at').single()
    setSending(false)
    if (err) { setError(err.message); return }
    const myProf = members.find(m => m.user_id === user.id)?.profiles || {}
    setMessages(prev => [...prev, { ...data, profiles: myProf }])
    setNewMsg('')
  }

  const scheduleMeeting = async (e) => {
    e.preventDefault()
    if (!meetingForm.title.trim()) return
    if (meetingForm.meeting_type === 'external' && !meetingForm.link.trim()) {
      setError('Please provide a meeting link for external meetings.'); return
    }
    setError('')
    // For in-platform meetings, generate a link
    const link = meetingForm.meeting_type === 'internal'
      ? `${window.location.origin}/?meeting=${activeGroup.id}-${Date.now()}`
      : meetingForm.link.trim()

    const { data, error: err } = await supabase.from('group_meetings').insert({
      group_id: activeGroup.id, created_by: user.id,
      title: meetingForm.title.trim(), link,
      meeting_type: meetingForm.meeting_type,
      scheduled_at: meetingForm.scheduled_at ? new Date(meetingForm.scheduled_at).toISOString() : null,
      duration_minutes: Number(meetingForm.duration_minutes) || 60,
      notes: meetingForm.notes.trim() || null,
      status: 'scheduled',
    }).select('*').single()
    if (err) { setError(err.message); return }
    setMeetings(prev => [data, ...prev])
    setMeetingForm(EMPTY_MEETING)
    setView('detail')
    setNotice('✅ Meeting scheduled! Members can join from the group.')
  }

  const deleteMeeting = async (id) => {
    if (!window.confirm('Delete this meeting?')) return
    await supabase.from('group_meetings').delete().eq('id', id)
    setMeetings(prev => prev.filter(m => m.id !== id))
  }

  if (!user) return (
    <div className="container py-5 text-center">
      <i className="bi bi-people-fill fs-1 text-muted d-block mb-3" />
      <h2 className="h4 fw-bold mb-2">Groups & Meetings</h2>
      <p className="text-muted mb-4">Sign in to create and join groups, chat with members and host meetings.</p>
      <button className="btn btn-primary" type="button" onClick={() => onSignup?.('player')}>
        <i className="bi bi-person-plus me-2" />Join SportBridge
      </button>
    </div>
  )

  const containerClass = embedded ? '' : 'container py-4'

  // ── Create / Edit group form ───────────────────────────────────────────
  if (view === 'create' || view === 'edit') {
    const isEdit = view === 'edit'
    return (
      <div className={containerClass} style={{ maxWidth: embedded ? '100%' : 600 }}>
        <button className="btn btn-link p-0 mb-4 text-decoration-none" onClick={() => setView(isEdit ? 'detail' : 'list')}>
          <i className="bi bi-arrow-left me-1" />Back
        </button>
        <h1 className="h4 fw-bold mb-4" style={{ color:'var(--fc-blue-700)' }}>
          <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`} />
          {isEdit ? 'Edit Group' : 'Create a Group'}
        </h1>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <form onSubmit={isEdit ? updateGroup : createGroup} className="card p-4">
          <div className="mb-3">
            <label className="form-label fw-semibold">Group name *</label>
            <input className="form-control" value={form.name}
              onChange={e => setForm(f => ({...f, name:e.target.value}))}
              placeholder="e.g. Lagos Players Network" required maxLength={80} />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Description</label>
            <textarea className="form-control" rows={3} value={form.description}
              onChange={e => setForm(f => ({...f, description:e.target.value}))}
              placeholder="What is this group about?" maxLength={500} />
          </div>
          <div className="form-check mb-4">
            <input className="form-check-input" type="checkbox" id="private-check"
              checked={form.is_private} onChange={e => setForm(f => ({...f, is_private:e.target.checked}))} />
            <label className="form-check-label" htmlFor="private-check">
              <strong>Private group</strong> — only invited members can join
            </label>
          </div>
          <button className="btn btn-primary w-100" type="submit">
            <i className={`bi ${isEdit ? 'bi-check-lg' : 'bi-plus-circle'} me-2`} />
            {isEdit ? 'Save Changes' : 'Create Group'}
          </button>
        </form>
      </div>
    )
  }

  // ── Schedule meeting view ──────────────────────────────────────────────
  if (view === 'meeting') return (
    <div className={containerClass} style={{ maxWidth: embedded ? '100%' : 600 }}>
      <button className="btn btn-link p-0 mb-4 text-decoration-none" onClick={() => setView('detail')}>
        <i className="bi bi-arrow-left me-1" />Back to group
      </button>
      <h1 className="h4 fw-bold mb-4" style={{ color:'var(--fc-blue-700)' }}>
        <i className="bi bi-camera-video me-2" />Schedule a Meeting
      </h1>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <form onSubmit={scheduleMeeting} className="card p-4">
        <div className="mb-3">
          <label className="form-label fw-semibold">Meeting title *</label>
          <input className="form-control" value={meetingForm.title}
            onChange={e => setMeetingForm(f => ({...f, title:e.target.value}))}
            placeholder="e.g. Weekly training session review" required />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">Meeting type</label>
          <div className="d-flex gap-3">
            <div className="form-check">
              <input className="form-check-input" type="radio" id="mt-external" name="meeting_type"
                value="external" checked={meetingForm.meeting_type === 'external'}
                onChange={() => setMeetingForm(f => ({...f, meeting_type:'external'}))} />
              <label className="form-check-label" htmlFor="mt-external">
                <i className="bi bi-box-arrow-up-right me-1" />External (Zoom, Meet, Teams)
              </label>
            </div>
            <div className="form-check">
              <input className="form-check-input" type="radio" id="mt-internal" name="meeting_type"
                value="internal" checked={meetingForm.meeting_type === 'internal'}
                onChange={() => setMeetingForm(f => ({...f, meeting_type:'internal'}))} />
              <label className="form-check-label" htmlFor="mt-internal">
                <i className="bi bi-camera-video-fill me-1" />In-platform link
              </label>
            </div>
          </div>
        </div>

        {meetingForm.meeting_type === 'external' && (
          <div className="mb-3">
            <label className="form-label fw-semibold">Meeting link *</label>
            <input className="form-control" type="url" value={meetingForm.link}
              onChange={e => setMeetingForm(f => ({...f, link:e.target.value}))}
              placeholder="https://zoom.us/j/... or meet.google.com/..." required />
          </div>
        )}

        {meetingForm.meeting_type === 'internal' && (
          <div className="alert alert-info py-2 small mb-3">
            <i className="bi bi-info-circle me-1" />
            A SportBridge meeting link will be generated automatically and shared with group members.
          </div>
        )}

        <div className="row g-3 mb-3">
          <div className="col-7">
            <label className="form-label fw-semibold">Date & time</label>
            <input className="form-control" type="datetime-local" value={meetingForm.scheduled_at}
              onChange={e => setMeetingForm(f => ({...f, scheduled_at:e.target.value}))} />
          </div>
          <div className="col-5">
            <label className="form-label fw-semibold">Duration (mins)</label>
            <input className="form-control" type="number" min={15} max={480} value={meetingForm.duration_minutes}
              onChange={e => setMeetingForm(f => ({...f, duration_minutes:e.target.value}))} />
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold">Meeting notes (optional)</label>
          <textarea className="form-control" rows={2} value={meetingForm.notes}
            onChange={e => setMeetingForm(f => ({...f, notes:e.target.value}))}
            placeholder="Agenda, topics to discuss, what to prepare…" maxLength={500} />
        </div>

        <button className="btn btn-primary w-100" type="submit">
          <i className="bi bi-camera-video me-2" />Schedule Meeting
        </button>
      </form>
    </div>
  )

  // ── Group detail view ──────────────────────────────────────────────────
  if (view === 'detail' && activeGroup) return (
    <div className={containerClass} style={{ maxWidth: embedded ? '100%' : 1000 }}>
      <button className="btn btn-link p-0 mb-3 text-decoration-none" onClick={() => { setView('list'); setActiveGroup(null) }}>
        <i className="bi bi-arrow-left me-1" />Back to groups
      </button>
      {notice && <div className="alert alert-success py-2 small mb-3">{notice}</div>}
      {error  && <div className="alert alert-danger  py-2 small mb-3">{error}</div>}

      <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-people-fill me-2" />{activeGroup.name}
            {activeGroup.is_private && <span className="badge text-bg-secondary ms-2" style={{ fontSize:11 }}>Private</span>}
            {isAdmin && <span className="badge text-bg-danger ms-2" style={{ fontSize:10 }}>Admin View</span>}
          </h1>
          {activeGroup.description && <p className="text-muted small mb-0">{activeGroup.description}</p>}
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {isGroupAdmin && (
            <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              onClick={() => { setForm({ name:activeGroup.name, description:activeGroup.description||'', is_private:activeGroup.is_private }); setView('edit') }}>
              <i className="bi bi-pencil" />Edit Group
            </button>
          )}
          {isGroupAdmin && (
            <button className="btn btn-warning fw-bold btn-sm d-flex align-items-center gap-2" style={{ color:'#071a3d' }}
              onClick={() => { setMeetingForm(EMPTY_MEETING); setView('meeting') }}>
              <i className="bi bi-camera-video-fill" />Host Meeting
            </button>
          )}
        </div>
      </div>

      <div className="row g-4">
        {/* Chat */}
        <div className="col-12 col-lg-7">
          <div className="card d-flex flex-column" style={{ height:500 }}>
            <div className="card-header fw-semibold small d-flex align-items-center gap-2 py-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-chat-dots" />Group Chat
            </div>
            <div className="overflow-auto p-3 flex-grow-1">
              {messages.length === 0 ? (
                <div className="text-center text-muted py-5 small">No messages yet. Say hello! 👋</div>
              ) : messages.map(m => {
                const isMe = m.sender_id === user.id
                return (
                  <div key={m.id} className={`d-flex mb-3 ${isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div style={{ maxWidth:'75%' }}>
                      {!isMe && <div className="small text-muted mb-1 fw-semibold">{m.profiles?.full_name || 'Member'}</div>}
                      <div className={`rounded-3 px-3 py-2 ${isMe ? 'bg-primary text-white' : ''}`}
                        style={{ fontSize:14, lineHeight:1.5, background: isMe ? undefined : 'var(--bs-secondary-bg)' }}>
                        {m.content}
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize:10, textAlign: isMe ? 'right' : 'left' }}>{timeAgo(m.created_at)}</div>
                    </div>
                  </div>
                )
              })}
              <div ref={msgEndRef} />
            </div>
            <div className="card-footer p-2 border-top">
              <form onSubmit={sendGroupMessage} className="d-flex gap-2">
                <input className="form-control form-control-sm" value={newMsg}
                  onChange={e => setNewMsg(e.target.value)} placeholder="Message the group…" maxLength={1000} />
                <button className="btn btn-primary btn-sm px-3" type="submit" disabled={sending || !newMsg.trim()}>
                  {sending ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-send-fill" />}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-12 col-lg-5">
          {/* Invite */}
          {isGroupAdmin && (
            <div className="card p-3 mb-3">
              <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
                <i className="bi bi-person-plus me-1" />Invite member by email
              </div>
              <div className="input-group input-group-sm mb-2">
                <input className="form-control" type="email" value={inviteEmail}
                  onChange={e => { setInviteEmail(e.target.value); setInviteResult(null) }}
                  placeholder="member@email.com"
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), searchMember())} />
                <button className="btn btn-outline-primary" type="button" onClick={searchMember} disabled={searching}>
                  {searching ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-search" />}
                </button>
              </div>
              {inviteResult === 'not_found' && <div className="small text-danger">No user found with that email.</div>}
              {inviteResult && inviteResult !== 'not_found' && (
                <div className="d-flex align-items-center justify-content-between p-2 rounded border">
                  <div className="d-flex align-items-center gap-2">
                    <span className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width:28, height:28, background:ROLE_COLOURS[inviteResult.role]||'#6c757d', color:'#fff', fontSize:12 }}>
                      <i className="bi bi-person" />
                    </span>
                    <div>
                      <div className="small fw-semibold">{inviteResult.full_name}</div>
                      <div className="small text-muted text-capitalize">{inviteResult.role?.replace('_',' ')}</div>
                    </div>
                  </div>
                  <button className="btn btn-success btn-sm" onClick={inviteMember}>Add</button>
                </div>
              )}
            </div>
          )}

          {/* Members */}
          <div className="card p-3 mb-3">
            <div className="fw-semibold small mb-2" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-people me-1" />{members.length} member{members.length!==1?'s':''}
            </div>
            <div style={{ maxHeight:160, overflowY:'auto' }}>
              {members.map(m => (
                <div key={m.id} className="d-flex align-items-center gap-2 py-1">
                  <span className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width:28, height:28, background:ROLE_COLOURS[m.profiles?.role]||'#6c757d', color:'#fff', fontSize:11 }}>
                    <i className="bi bi-person" />
                  </span>
                  <div className="flex-grow-1 min-w-0">
                    <div className="small fw-semibold text-truncate">{m.profiles?.full_name || 'Member'}</div>
                    <div className="text-muted text-capitalize" style={{ fontSize:10 }}>
                      {m.profiles?.role?.replace('_',' ')} · {m.role}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-1 flex-shrink-0">
                    {m.profiles?.verification_status === 'verified' && (
                      <i className="bi bi-patch-check-fill text-primary" style={{ fontSize:12 }} />
                    )}
                    {isGroupAdmin && m.user_id !== user.id && (
                      <button className="btn btn-link btn-sm text-danger p-0 ms-1"
                        style={{ fontSize:11 }} onClick={() => removeMember(m.id, m.user_id)}
                        title="Remove member">
                        <i className="bi bi-x-lg" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Meetings */}
          <div className="card p-3">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="fw-semibold small" style={{ color:'var(--fc-blue-700)' }}>
                <i className="bi bi-camera-video me-1" />Meetings
              </div>
              {isGroupAdmin && (
                <button className="btn btn-warning btn-sm d-flex align-items-center gap-1 fw-bold"
                  style={{ color:'#071a3d', fontSize:11 }}
                  onClick={() => { setMeetingForm(EMPTY_MEETING); setView('meeting') }}>
                  <i className="bi bi-plus-lg" />Schedule
                </button>
              )}
            </div>
            {meetings.length === 0 ? (
              <div className="small text-muted">No meetings scheduled yet.</div>
            ) : meetings.map(m => (
              <div key={m.id} className="border rounded p-2 mb-2 small">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="fw-semibold">{m.title}</div>
                  {isGroupAdmin && (
                    <button className="btn btn-link btn-sm text-danger p-0" style={{ fontSize:11 }}
                      onClick={() => deleteMeeting(m.id)}>
                      <i className="bi bi-trash" />
                    </button>
                  )}
                </div>
                {m.scheduled_at && (
                  <div className="text-muted" style={{ fontSize:11 }}>
                    <i className="bi bi-calendar me-1" />
                    {new Date(m.scheduled_at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})}
                    {m.duration_minutes && ` · ${m.duration_minutes} mins`}
                  </div>
                )}
                {m.notes && <div className="text-muted fst-italic mt-1" style={{ fontSize:11 }}>{m.notes}</div>}
                <div className="d-flex gap-1 mt-2 flex-wrap">
                  <span className={`badge ${m.meeting_type === 'internal' ? 'text-bg-primary' : 'text-bg-secondary'}`} style={{ fontSize:10 }}>
                    {m.meeting_type === 'internal' ? '🔵 SportBridge' : '🔗 External'}
                  </span>
                  <a href={m.link} target="_blank" rel="noopener noreferrer"
                    className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1" style={{ fontSize:11 }}>
                    <i className="bi bi-camera-video-fill" />Join
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  // ── Groups list ────────────────────────────────────────────────────────
  return (
    <div className={containerClass} style={{ maxWidth: embedded ? '100%' : 800 }}>
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <h1 className="h3 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-people-fill me-2" />Groups & Meetings
          </h1>
          <p className="text-muted small mb-0">
            Create groups, invite members and host meetings.
            {isAdmin && <span className="badge text-bg-danger ms-2">Admin — viewing all groups</span>}
          </p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => { setForm(EMPTY_FORM); setNotice(''); setError(''); setView('create') }}>
          <i className="bi bi-plus-circle" />Create group
        </button>
      </div>
      {notice && <div className="alert alert-success py-2 small mb-3">{notice}</div>}
      {error  && <div className="alert alert-danger  py-2 small mb-3">{error}</div>}

      {loading ? (
        <div className="text-center py-5"><span className="spinner-border text-primary" /></div>
      ) : groups.length === 0 ? (
        <div className="card p-5 text-center">
          <i className="bi bi-people fs-1 d-block mb-3 text-muted" />
          <h3 className="h5 fw-bold mb-2">No groups yet</h3>
          <p className="text-muted small mb-3">Create your first group to connect with players, coaches, agents and more.</p>
          <button className="btn btn-primary mx-auto" style={{ width:'fit-content' }}
            onClick={() => { setForm(EMPTY_FORM); setView('create') }}>
            <i className="bi bi-plus-circle me-2" />Create a group
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {groups.map(g => (
            <div className="col-12 col-sm-6" key={g.id}>
              <div className="card p-3 h-100" style={{ cursor:'pointer', transition:'box-shadow .15s' }}
                onClick={() => loadGroupDetail(g)}
                onMouseEnter={e => e.currentTarget.style.boxShadow='0 4px 16px rgba(47,125,240,.15)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow=''}>
                <div className="d-flex align-items-center gap-3 mb-2">
                  <span className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{ width:44, height:44, background:'var(--fc-gradient-primary)', color:'#fff', fontSize:20 }}>
                    <i className="bi bi-people-fill" />
                  </span>
                  <div className="min-w-0">
                    <div className="fw-bold text-truncate" style={{ color:'var(--fc-blue-700)' }}>{g.name}</div>
                    <div className="small text-muted">
                      {g.member_count || 1} member{(g.member_count||1)!==1?'s':''}
                      {g.is_private && <span className="badge text-bg-secondary ms-2" style={{ fontSize:9 }}>Private</span>}
                    </div>
                  </div>
                </div>
                {g.description && <p className="small text-muted mb-0 text-truncate">{g.description}</p>}
                <div className="small text-muted mt-2" style={{ fontSize:11 }}>
                  <i className="bi bi-clock me-1" />Created {timeAgo(g.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
