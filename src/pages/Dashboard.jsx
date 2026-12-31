import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { groups } from '../data/tools.js'
import AITutor from '../AITutor.jsx'
import '../styles/dashboard.css'

const fields = [
  ['full_name', 'Full name'],
  ['institution', 'Institution'],
  ['department', 'Department'],
  ['course', 'Course of study'],
  ['level', 'Current level'],
  ['session', 'Academic session'],
  ['semester', 'Current semester'],
]

const quickTools = [
  { name: 'AI Learning Room', description: 'Ask questions and learn step by step.', icon: '✦', active: true },
  { name: 'Lecture Companion', description: 'Turn lectures into useful study notes.', icon: '▤' },
  { name: 'Examination Centre', description: 'Prepare with practice questions.', icon: '✓' },
  { name: 'Study Planner', description: 'Organise your study time.', icon: '◷' },
]

const navItems = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'learn', label: 'Learn', icon: '▣' },
  { id: 'activity', label: 'Activity', icon: '◷' },
  { id: 'profile', label: 'Profile', icon: '◉' },
]

export default function Dashboard({ user }) {
  const p = user.user_metadata || {}
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [tutor, setTutor] = useState(false)
  const [activeTab, setActiveTab] = useState('home')

  if (tutor) return <AITutor onBack={() => setTutor(false)} />

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.updateUser({ data: Object.fromEntries(new FormData(e.target)) })
      if (error) setMessage(error.message)
      else {
        setEditing(false)
        setMessage('Profile saved.')
      }
    } catch {
      setMessage('Could not connect. Try again.')
    }
    setBusy(false)
  }

  function openTool(name) {
    if (name === 'AI Learning Room') setTutor(true)
  }

  const displayName = p.full_name || user.email?.split('@')[0] || 'Learner'
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

  return (
    <div className="gp-app">
      <aside className="gp-sidebar">
        <a className="gp-brand" href="#home" onClick={() => setActiveTab('home')}>
          <span className="gp-brand-mark">GP</span>
          <span>Golden Pen<small>LEARNING COMPANION</small></span>
        </a>
        <div className="gp-side-label">WORKSPACE</div>
        <nav className="gp-nav" aria-label="Main navigation">
          {navItems.map(item => (
            <button key={item.id} className={activeTab === item.id ? 'active' : ''} onClick={() => { setActiveTab(item.id); setMessage('') }}>
              <span className="gp-nav-icon">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="gp-sidebar-bottom">
          <div className="gp-side-tip"><span>✦</span><p>Small steps today.<br /><strong>Big progress tomorrow.</strong></p></div>
          <button className="gp-logout" onClick={() => { location.hash = ''; supabase.auth.signOut() }}>↗ <span>Log out</span></button>
        </div>
      </aside>

      <main className="gp-main">
        <header className="gp-topbar">
          <div className="gp-mobile-brand"><span className="gp-brand-mark">GP</span><strong>Golden Pen</strong></div>
          <div className="gp-topbar-note">YOUR PERSONAL LEARNING SPACE</div>
          <button className="gp-avatar-button" onClick={() => setActiveTab('profile')} aria-label="Open profile"><span className="gp-avatar">{initials || 'GP'}</span></button>
        </header>

        {activeTab === 'home' && (
          <div className="gp-page-content">
            <section className="gp-welcome-row">
              <div><p className="gp-eyebrow">WELCOME BACK</p><h1>Hello, {displayName.split(' ')[0]} <span>✦</span></h1><p className="gp-subtitle">Ready to make today a good day for learning?</p></div>
              <div className="gp-date-chip"><span>✧</span> YOUR LEARNING JOURNEY</div>
            </section>

            <section className="gp-feature-card">
              <div className="gp-feature-copy"><span className="gp-feature-kicker">YOUR NEXT STEP</span><h2>Learn something.<br />Grow every day.</h2><p>Your learning space is ready when you are.</p><button onClick={() => setTutor(true)}>Continue learning <span>→</span></button></div>
              <div className="gp-feature-art" aria-hidden="true"><div className="gp-orbit orbit-one"/><div className="gp-orbit orbit-two"/><div className="gp-book-shape">✦</div><span className="gp-art-dot dot-one"/><span className="gp-art-dot dot-two"/></div>
            </section>

            <section className="gp-section-block">
              <div className="gp-section-heading"><div><p className="gp-eyebrow">GET STARTED</p><h2>Quick access</h2></div><span>Choose a tool to begin</span></div>
              <div className="gp-quick-grid">
                {quickTools.map(tool => <button key={tool.name} className={'gp-quick-card' + (tool.active ? ' gp-quick-active' : '')} onClick={() => openTool(tool.name)} disabled={!tool.active}>
                  <span className="gp-quick-icon">{tool.icon}</span><span className="gp-quick-title">{tool.name}</span><span className="gp-quick-description">{tool.description}</span><span className="gp-quick-foot">{tool.active ? 'Open tool ↗' : 'Coming soon'}</span>
                </button>)}
              </div>
            </section>

            <section className="gp-section-block gp-lower-grid">
              <div className="gp-panel gp-tools-panel"><div className="gp-section-heading"><div><p className="gp-eyebrow">EXPLORE</p><h2>Your learning tools</h2></div></div>
                {groups.map(group => <div className="gp-tool-group" key={group.name}><h3>{group.name}</h3><div className="gp-tool-list">{group.tools.map(([name, description]) => <div className="gp-tool-row" key={name}><span className="gp-tool-bullet">✧</span><div><strong>{name}</strong><p>{description}</p></div><span className="gp-tool-status">{name === 'AI Learning Room' ? 'Available' : 'Coming soon'}</span>{name === 'AI Learning Room' && <button onClick={() => setTutor(true)} aria-label="Open AI Learning Room">→</button>}</div>)}</div></div>)}
              </div>
              <div className="gp-panel gp-profile-summary"><p className="gp-eyebrow">YOUR DETAILS</p><h2>Learning profile</h2><div className="gp-profile-mini"><span className="gp-avatar gp-avatar-large">{initials || 'GP'}</span><div><strong>{displayName}</strong><small>{p.institution || 'Add your institution'}</small></div></div><div className="gp-profile-detail"><span>Course of study</span><strong>{p.course || 'Not added yet'}</strong></div><div className="gp-profile-detail"><span>Current level</span><strong>{p.level || 'Not added yet'}</strong></div><button className="gp-outline-button" onClick={() => setActiveTab('profile')}>View profile <span>→</span></button></div>
            </section>
          </div>
        )}

        {activeTab === 'learn' && <div className="gp-page-content gp-simple-page"><p className="gp-eyebrow">YOUR STUDY SPACE</p><h1>Explore learning tools</h1><p className="gp-subtitle">Choose a tool to support your learning.</p><div className="gp-quick-grid gp-learn-grid">{groups.flatMap(group => group.tools).map(([name, description]) => <button key={name} className="gp-quick-card" onClick={() => openTool(name)} disabled={name !== 'AI Learning Room'}><span className="gp-quick-icon">{name === 'AI Learning Room' ? '✦' : '▤'}</span><span className="gp-quick-title">{name}</span><span className="gp-quick-description">{description}</span><span className="gp-quick-foot">{name === 'AI Learning Room' ? 'Open tool ↗' : 'Coming soon'}</span></button>)}</div></div>}

        {activeTab === 'activity' && <div className="gp-page-content gp-simple-page"><p className="gp-eyebrow">YOUR JOURNEY</p><h1>Learning activity</h1><div className="gp-panel gp-empty-state"><span>◷</span><h2>Your activity will appear here</h2><p>As you use your learning tools, your recent activity can be shown in this space.</p><button className="gp-outline-button" onClick={() => setActiveTab('learn')}>Explore learning tools →</button></div></div>}

        {activeTab === 'profile' && <div className="gp-page-content gp-simple-page"><p className="gp-eyebrow">ACCOUNT SETTINGS</p><h1>Your profile</h1><p className="gp-subtitle">Keep your learning details up to date.</p><section className="gp-panel gp-profile-form"><div className="gp-profile-mini"><span className="gp-avatar gp-avatar-large">{initials || 'GP'}</span><div><strong>{displayName}</strong><small>{user.email}</small></div></div>{editing ? <form onSubmit={save}>{fields.map(([name, label]) => <label key={name}>{label}<input name={name} defaultValue={p[name] || ''} required={name === 'full_name'} /></label>)}<div className="gp-form-actions"><button className="gp-primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button><button type="button" className="gp-outline-button" onClick={() => { setEditing(false); setMessage('') }}>Cancel</button></div></form> : <><div className="gp-profile-fields">{fields.slice(1).map(([name, label]) => <div className="gp-profile-detail" key={name}><span>{label}</span><strong>{p[name] || 'Not added'}</strong></div>)}</div><button className="gp-primary-button" onClick={() => { setMessage(''); setEditing(true) }}>Edit profile</button></>}<p className="gp-status-message" role="status">{message}</p></section></div>}
      </main>

      <nav className="gp-bottom-nav" aria-label="Mobile navigation">{navItems.map(item => <button key={item.id} className={activeTab === item.id ? 'active' : ''} onClick={() => { setActiveTab(item.id); setMessage('') }}><span>{item.icon}</span><small>{item.label}</small></button>)}</nav>
    </div>
  )
}
