import InstallButton from '../components/InstallButton.jsx'
import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { groups } from '../data/tools.js'
import AITutor from '../AITutor.jsx'

const fields = [['full_name', 'Full name'], ['institution', 'Institution'], ['department', 'Department'],
  ['course', 'Course of study'], ['level', 'Current level'], ['session', 'Academic session'], ['semester', 'Current semester']]

export default function Dashboard({ user }) {
  const p = user.user_metadata
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const [tutor, setTutor] = useState(false)
  if (tutor) return <AITutor onBack={() => setTutor(false)} />

  async function save(e) {
    e.preventDefault()
    setBusy(true); setMessage('')
    try {
      const { error } = await supabase.auth.updateUser({ data: Object.fromEntries(new FormData(e.target)) })
      if (error) setMessage(error.message)
      else { setEditing(false); setMessage('Profile saved.') }
    } catch {
      setMessage('Could not connect. Try again.')
    }
    setBusy(false)
  }

  return (
    <>
      <div className="portal">
      <aside>
        <strong>Golden Pen</strong>
        <nav>
          <a href="#home">Dashboard</a>
          <a href="#profile">Profile</a>
          <button onClick={() => setTutor(true)}>AI Tutor</button>
          {groups.map(g => <a key={g.name} href={'#' + g.name.replaceAll(' ', '-')}>{g.name}</a>)}
          <button onClick={() => { location.hash = ''; supabase.auth.signOut() }}>Log out</button>
        </nav>
      </aside>
      <main id="home">
        <h1>Welcome, {p.full_name || user.email}</h1>
        <section className="group" id="profile">
          <div className="profile-heading"><h2>Profile</h2><InstallButton /></div>
          <div className="auth" style={{ margin: 0 }}>
            {editing ? (
              <form onSubmit={save}>
                {fields.map(([n, label]) => <label key={n}>{label}<input name={n} defaultValue={p[n] || ''} required={n === 'full_name'} /></label>)}
                <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
                <button type="button" onClick={() => setEditing(false)}>Cancel</button>
              </form>
            ) : (
              <>
                <dl>{fields.slice(1).map(([n, label]) => <div key={n}><dt>{label}</dt><dd>{p[n] || 'Not added'}</dd></div>)}</dl>
                <p><button className="btn" onClick={() => { setMessage(''); setEditing(true) }}>Edit profile</button></p>
              </>
            )}
            <p role="status">{message}</p>
          </div>
        </section>
        {groups.map(g => (
          <section className="group" key={g.name} id={g.name.replaceAll(' ', '-')}>
            <h2>{g.name}</h2>
            <dl>{g.tools.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text} {name === 'AI Learning Room' ? <button className="btn" onClick={() => setTutor(true)}>Open</button> : <em>Coming soon.</em>}</dd></div>)}</dl>
          </section>
        ))}
      </main>
      </div>
    </>
  )
}
