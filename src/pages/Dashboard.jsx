import InstallButton from '../components/InstallButton.jsx'
import NelfundTracker from '../components/NelfundTracker.jsx'
import AcademicProgress from '../components/AcademicProgress.jsx'
import CgpaReader from '../components/CgpaReader.jsx'
import FocusCentre from '../components/FocusCentre.jsx'
import ExamCentre from '../components/ExamCentre.jsx'
import StudyPlanner from '../components/StudyPlanner.jsx'
import LanguageCentre from '../components/LanguageCentre.jsx'
import LectureRecovery from '../components/LectureRecovery.jsx'
import LectureCompanion from '../components/LectureCompanion.jsx'
import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { groups } from '../data/tools.js'
import AITutor from '../AITutor.jsx'
import '../styles/gpdash.css'

const fields = [['full_name', 'Full name'], ['institution', 'Institution'], ['department', 'Department'],
  ['course', 'Course of study'], ['level', 'Current level'], ['session', 'Academic session'], ['semester', 'Current semester']]
const nav = [['Home', '⌂'], ['Learn', '▣'], ['Activity', '◷'], ['Profile', '◉']]
const icons = ['✦', '▤', '✓', '◷']

export default function Dashboard({ user }) {
  const p = user.user_metadata
  const [view, setView] = useState('Home')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [tutor, setTutor] = useState(false)
  if (tutor) return <AITutor onBack={() => setTutor(false)} />

  const name = p.full_name || user.email
  const initials = name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
  const all = groups.flatMap(g => g.tools)
  const quick = [...all.filter(t => t[0] === 'AI Learning Room'), ...all.filter(t => t[0] !== 'AI Learning Room')].slice(0, 4)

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

  const card = ([title, text], i) => {
    const nelf = /nelfund/i.test(title)
    const ai = title === 'AI Learning Room'
    return (
      <button className="gp-card" key={title} onClick={() => { if (ai) setTutor(true); if (nelf) setView('NELFUND'); if (/lecture companion/i.test(title)) setView('Lecture'); if (/recovery/i.test(title)) setView('Recovery'); if (/language/i.test(title)) setView('Language'); if (/planner/i.test(title)) setView('Planner'); if (/exam/i.test(title)) setView('Exam'); if (/focus/i.test(title)) setView('Focus'); if (/cgpa/i.test(title)) setView('Cgpa'); if (/progress/i.test(title)) setView('Progress') }}>
        <span className="gp-icon">{icons[i % 4]}</span>
        <strong>{title}</strong>
        <small>{text}</small>
        <em>{ai || nelf || /progress/i.test(title) || /cgpa/i.test(title) || /focus/i.test(title) || /exam/i.test(title) || /planner/i.test(title) || /language/i.test(title) || /recovery/i.test(title) || /lecture companion/i.test(title) ? 'Open →' : 'Coming soon'}</em>
      </button>
    )
  }

  return (
    <div className="gpd">
      <aside>
        <div className="gp-brand"><b>GP</b><div><strong>Golden Pen</strong><small>LEARNING COMPANION</small></div></div>
        <p className="gp-label">WORKSPACE</p>
        <nav>
          {nav.map(([n, icon]) => <button key={n} className={view === n ? 'on' : ''} onClick={() => setView(n)}><span>{icon}</span>{n}</button>)}
        </nav>
      </aside>
      <div className="gp-right">
        <header><span className="gp-label">YOUR PERSONAL LEARNING SPACE</span><button className="gp-avatar" onClick={() => setView('Profile')}>{initials}</button></header>
        <main>
          {view === 'Home' && <>
            <p className="gp-label">WELCOME BACK</p>
            <div className="gp-top">
              <div><h1>Hello, {name.split(' ')[0]} <i>✦</i></h1><p className="gp-muted">Ready to make today a good day for learning?</p></div>
              <span className="gp-pill">✦ YOUR LEARNING JOURNEY</span>
            </div>
            <section className="gp-hero">
              <div>
                <p className="gp-label">YOUR NEXT STEP</p>
                <h2>Learn something.<br />Grow every day.</h2>
                <p>Your learning space is ready when you are.</p>
                <button onClick={() => setView('Learn')}>Continue learning →</button>
              </div>
              <div className="gp-orbit"><span>✦</span></div>
            </section>
            <p className="gp-label">GET STARTED</p>
            <div className="gp-top"><h3>Quick access</h3><span className="gp-muted">Choose a tool to begin</span></div>
            <div className="gp-grid">{quick.map(card)}</div>
          </>}
          {view === 'Learn' && groups.map(g => <section key={g.name}><h3>{g.name}</h3><div className="gp-grid">{g.tools.map(card)}</div></section>)}
          {view === 'NELFUND' && <NelfundTracker saved={p.nelfund} />}
          {view === 'Progress' && <AcademicProgress courses={p.cgpa} tasks={p.planner} nelfund={p.nelfund} />}
          {view === 'Cgpa' && <CgpaReader saved={p.cgpa} />}
          {view === 'Focus' && <FocusCentre />}
          {view === 'Exam' && <ExamCentre />}
          {view === 'Planner' && <StudyPlanner saved={p.planner} />}
          {view === 'Language' && <LanguageCentre />}
          {view === 'Recovery' && <LectureRecovery />}
          {view === 'Lecture' && <LectureCompanion />}
          {view === 'Activity' && <><h1>Activity</h1><p className="gp-muted">No activity to show yet.</p></>}
          {view === 'Profile' && <>
            <h1>Profile</h1>
            <InstallButton />
            <div className="auth" style={{ margin: 0 }}>
              {editing ? (
                <form onSubmit={save}>
                  {fields.map(([n, label]) => <label key={n}>{label}<input name={n} defaultValue={p[n] || ''} required={n === 'full_name'} /></label>)}
                  <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
                  <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                </form>
              ) : <>
                <dl>{fields.map(([n, label]) => <div key={n}><dt>{label}</dt><dd>{p[n] || 'Not added'}</dd></div>)}</dl>
                <button className="btn" onClick={() => { setMessage(''); setEditing(true) }}>Edit profile</button>
              </>}
              <p role="status">{message}</p>
              <button onClick={() => supabase.auth.signOut()}>Log out</button>
            </div>
          </>}
        </main>
      </div>
    </div>
  )
}