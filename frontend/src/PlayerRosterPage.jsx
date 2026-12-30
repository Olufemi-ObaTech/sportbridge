/**
 * PlayerRosterPage.jsx
 * Agents, coaches, analysts — manage their player rosters.
 * Upload videos, images, CVs. Share information. Host meetings.
 */
import { useCallback, useEffect, useState } from 'react'

function timeAgo(iso) {
  if (!iso) return ''
  const s = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (s < 3600)  return `${Math.floor(s/60)}m ago`
  if (s < 86400) return `${Math.floor(s/3600)}h ago`
  return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
}

export default function PlayerRosterPage({ supabase, user }) {
  const [rosters,      setRosters]      = useState([])
  const [activeRoster, setActiveRoster] = useState(null)
  const [members,      setMembers]      = useState([])
  const [media,        setMedia]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [view,         setView]         = useState('list')  // list|detail|create
  const [form,         setForm]         = useState({ name:'', description:'', is_private:false })
  const [playerSearch, setPlayerSearch] = useState('')
  const [playerResults,setPlayerResults]= useState([])
  const [searching,    setSearching]    = useState(false)
  const [uploading,    setUploading]    = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')

  const loadRosters = useCallback(async () => {
    if (!supabase || !user) return
    setLoading(true)
    setError('')
    try {
      const { data, error: loadError } = await supabase.from('player_rosters')
        .select('id,name,description,is_private,created_at')
        .eq('owner_id', user.id).order('created_at',{ ascending:false })
      if (loadError) { setError(`Could not load rosters: ${loadError.message}`); return }
      setRosters(data ?? [])
    } finally {
      setLoading(false)
    }
  }, [supabase, user])

  useEffect(() => { loadRosters() }, [loadRosters])

  const loadRosterDetail = async (roster) => {
    setActiveRoster(roster); setView('detail'); setError(''); setNotice('')
    if (!supabase) return

    // Load members (players)
    const { data: memberData, error: memberError } = await supabase.from('roster_members')
      .select('id,notes,added_at,player_id,players:players!roster_members_player_id_fkey(id,display_name,position,country,availability)')
      .eq('roster_id', roster.id).order('added_at')
    if (memberError) { setError(`Could not load roster members: ${memberError.message}`); return }
    setMembers(memberData ?? [])

    // Load media
    const { data: mediaData, error: mediaError } = await supabase.from('roster_media')
      .select('id,asset_type,url,title,created_at,player_id')
      .eq('roster_id', roster.id).order('created_at',{ ascending:false })
    if (mediaError) { setError(`Could not load roster media: ${mediaError.message}`); return }
    setMedia(mediaData ?? [])
  }

  const createRoster = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setError('')
    const { data, error: err } = await supabase.from('player_rosters').insert({
      owner_id: user.id, name: form.name.trim(),
      description: form.description.trim() || null,
      is_private: form.is_private,
    }).select('*').single()
    if (err) { setError(err.message); return }
    setRosters(prev => [data, ...prev])
    setForm({ name:'', description:'', is_private:false })
    setNotice(`✅ Roster "${data.name}" created!`)
    loadRosterDetail(data)
  }

  const searchPlayers = async () => {
    if (!playerSearch.trim()) return
    setSearching(true)
    setError('')
    try {
      const { data, error: searchError } = await supabase.from('players')
        .select('id,display_name,position,country,profile_id')
        .ilike('display_name', `%${playerSearch.trim()}%`)
        .limit(10)
      if (searchError) { setError(`Could not search players: ${searchError.message}`); return }
      setPlayerResults(data ?? [])
    } finally {
      setSearching(false)
    }
  }

  const addPlayer = async (player) => {
    const { error: err } = await supabase.from('roster_members').insert({
      roster_id: activeRoster.id, player_id: player.id, notes: ''
    })
    if (err && err.code !== '23505') { setError(err.message); return }
    setNotice(`✅ ${player.display_name} added to roster!`)
    setPlayerSearch(''); setPlayerResults([])
    loadRosterDetail(activeRoster)
  }

  const removePlayer = async (memberId) => {
    const { error: deleteError } = await supabase.from('roster_members').delete().eq('id', memberId)
    if (deleteError) { setError(`Could not remove player: ${deleteError.message}`); return }
    setMembers(prev => prev.filter(m => m.id !== memberId))
    setNotice('Player removed.')
  }

  const uploadMedia = async (e, assetType) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    setError('')
    const failures = []
    for (const file of files) {
      const ext = file.name.split('.').pop()
      const path = `rosters/${user.id}/${activeRoster.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { data: upData, error: upErr } = await supabase.storage
        .from('public-media').upload(path, file, { contentType: file.type, upsert: false })
      if (upErr) { failures.push(`${file.name}: ${upErr.message}`); continue }
      const { data: urlData } = supabase.storage.from('public-media').getPublicUrl(upData.path)
      const { error: mediaError } = await supabase.from('roster_media').insert({
        roster_id: activeRoster.id, uploaded_by: user.id,
        asset_type: assetType, url: urlData.publicUrl, title: file.name,
      })
      if (mediaError) failures.push(`${file.name}: ${mediaError.message}`)
    }
    setUploading(false)
    if (failures.length) {
      setError(`Some files could not be saved: ${failures.join('; ')}`)
    } else {
      setNotice('✅ Files uploaded!')
    }
    loadRosterDetail(activeRoster)
  }

  if (view === 'create') return (
    <div style={{ maxWidth:500 }}>
      <button className="btn btn-link p-0 mb-3 text-decoration-none" onClick={() => setView('list')}>
        <i className="bi bi-arrow-left me-1" />Back
      </button>
      <h2 className="h5 fw-bold mb-3" style={{ color:'var(--fc-blue-700)' }}>
        <i className="bi bi-collection me-2" />Create Player Roster
      </h2>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <form onSubmit={createRoster} className="card p-4">
        <div className="mb-3">
          <label className="form-label fw-semibold">Roster name *</label>
          <input className="form-control" value={form.name}
            onChange={e=>setForm(f=>({...f,name:e.target.value}))}
            placeholder="e.g. My Players 2026" required />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Description</label>
          <textarea className="form-control" rows={2} value={form.description}
            onChange={e=>setForm(f=>({...f,description:e.target.value}))}
            placeholder="Purpose of this roster…" />
        </div>
        <div className="form-check mb-3">
          <input className="form-check-input" type="checkbox" id="priv"
            checked={form.is_private} onChange={e=>setForm(f=>({...f,is_private:e.target.checked}))} />
          <label className="form-check-label" htmlFor="priv">Private roster</label>
        </div>
        <button className="btn btn-primary w-100" type="submit">
          <i className="bi bi-plus-circle me-2" />Create Roster
        </button>
      </form>
    </div>
  )

  if (view === 'detail' && activeRoster) return (
    <div>
      <button className="btn btn-link p-0 mb-3 text-decoration-none" onClick={() => { setView('list'); setActiveRoster(null) }}>
        <i className="bi bi-arrow-left me-1" />Back to rosters
      </button>
      {notice && <div className="alert alert-success py-2 small mb-3">{notice}</div>}
      {error  && <div className="alert alert-danger  py-2 small mb-3">{error}</div>}

      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
            <i className="bi bi-collection me-2" />{activeRoster.name}
            {activeRoster.is_private && <span className="badge text-bg-secondary ms-2" style={{ fontSize:10 }}>Private</span>}
          </h2>
          {activeRoster.description && <div className="small text-muted mt-1">{activeRoster.description}</div>}
        </div>
      </div>

      <div className="row g-4">
        {/* Players */}
        <div className="col-12 col-lg-7">
          <div className="card p-3 mb-3">
            <h3 className="h6 fw-bold mb-3" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-person-arms-up me-2" />Players ({members.length})
            </h3>
            {/* Search to add */}
            <div className="input-group input-group-sm mb-3">
              <input className="form-control" type="text" value={playerSearch}
                onChange={e=>{setPlayerSearch(e.target.value);setPlayerResults([])}}
                placeholder="Search player by name…"
                onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),searchPlayers())} />
              <button className="btn btn-outline-primary" type="button" onClick={searchPlayers} disabled={searching}>
                {searching?<span className="spinner-border spinner-border-sm"/>:<i className="bi bi-search"/>}
              </button>
            </div>
            {playerResults.length > 0 && (
              <div className="border rounded mb-3 overflow-hidden">
                {playerResults.map(p => (
                  <div key={p.id} className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                    <div>
                      <div className="small fw-semibold">{p.display_name}</div>
                      <div className="small text-muted">{p.position} · {p.country}</div>
                    </div>
                    <button className="btn btn-success btn-sm" onClick={() => addPlayer(p)}>Add</button>
                  </div>
                ))}
              </div>
            )}
            {/* Members list */}
            {members.length === 0 ? (
              <div className="text-center text-muted small py-3">No players yet. Search to add players.</div>
            ) : members.map(m => (
              <div key={m.id} className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width:32,height:32,background:'#2F7DF0',color:'#fff',fontSize:13 }}>
                    <i className="bi bi-person-arms-up"/>
                  </span>
                  <div>
                    <div className="small fw-semibold">{m.players?.display_name||'Player'}</div>
                    <div className="small text-muted">{m.players?.position} · {m.players?.country}</div>
                  </div>
                </div>
                <button className="btn btn-link btn-sm text-danger p-0" onClick={() => removePlayer(m.id)}>
                  <i className="bi bi-x-lg"/>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Media & uploads */}
        <div className="col-12 col-lg-5">
          <div className="card p-3 mb-3">
            <h3 className="h6 fw-bold mb-3" style={{ color:'var(--fc-blue-700)' }}>
              <i className="bi bi-camera-video me-2" />Upload Media
            </h3>
            <div className="d-grid gap-2">
              <label className="btn btn-outline-primary btn-sm d-flex align-items-center justify-content-center gap-2">
                <i className="bi bi-camera-video" />Upload Videos/Photos
                <input type="file" className="visually-hidden" accept="video/*,image/*" multiple
                  onChange={e => uploadMedia(e, 'video')} disabled={uploading} />
              </label>
              <label className="btn btn-outline-secondary btn-sm d-flex align-items-center justify-content-center gap-2">
                <i className="bi bi-file-earmark-person" />Upload CVs / Documents
                <input type="file" className="visually-hidden"
                  accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  multiple onChange={e => uploadMedia(e, 'cv')} disabled={uploading} />
              </label>
            </div>
            {uploading && <div className="small text-muted mt-2"><span className="spinner-border spinner-border-sm me-1"/>Uploading…</div>}
          </div>

          {/* Media gallery */}
          {media.length > 0 && (
            <div className="card p-3">
              <h3 className="h6 fw-bold mb-2" style={{ color:'var(--fc-blue-700)' }}>
                <i className="bi bi-collection-play me-2" />Uploads ({media.length})
              </h3>
              <div className="row g-2">
                {media.map(m => (
                  <div key={m.id} className="col-6">
                    {m.asset_type === 'video' ? (
                      <video src={m.url} controls className="w-100 rounded" style={{ maxHeight:120 }} preload="metadata" />
                    ) : m.asset_type === 'cv' || m.asset_type === 'document' ? (
                      <a href={m.url} target="_blank" rel="noopener noreferrer"
                        className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center gap-1">
                        <i className="bi bi-file-earmark"/>{m.title?.substring(0,15)||'File'}
                      </a>
                    ) : (
                      <img src={m.url} alt={m.title||''} className="w-100 rounded" style={{ height:80,objectFit:'cover' }} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // List view
  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <h2 className="h5 fw-bold mb-0" style={{ color:'var(--fc-blue-700)' }}>
          <i className="bi bi-collection me-2" />My Player Rosters
        </h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({name:'',description:'',is_private:false}); setView('create') }}>
          <i className="bi bi-plus-circle me-1" />New Roster
        </button>
      </div>
      {notice && <div className="alert alert-success py-2 small mb-3">{notice}</div>}
      {loading ? (
        <div className="text-center py-4"><span className="spinner-border spinner-border-sm"/></div>
      ) : rosters.length === 0 ? (
        <div className="card p-4 text-center">
          <i className="bi bi-collection fs-1 d-block mb-3 text-muted"/>
          <div className="fw-bold mb-1">No rosters yet</div>
          <div className="small text-muted mb-3">Create a roster to manage and promote your players.</div>
          <button className="btn btn-primary mx-auto" style={{ width:'fit-content' }} onClick={() => setView('create')}>
            <i className="bi bi-plus-circle me-2"/>Create roster
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {rosters.map(r => (
            <div key={r.id} className="col-12 col-sm-6">
              <div className="card p-3 h-100" style={{ cursor:'pointer', transition:'box-shadow .15s' }}
                onClick={() => loadRosterDetail(r)}
                onMouseEnter={e=>e.currentTarget.style.boxShadow='0 4px 16px rgba(47,125,240,.15)'}
                onMouseLeave={e=>e.currentTarget.style.boxShadow=''}>
                <div className="fw-bold mb-1" style={{ color:'var(--fc-blue-700)' }}>{r.name}</div>
                {r.description && <div className="small text-muted text-truncate mb-1">{r.description}</div>}
                <div className="small text-muted mt-auto" style={{ fontSize:11 }}>
                  {r.is_private && <span className="badge text-bg-secondary me-2">Private</span>}
                  Created {timeAgo(r.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
