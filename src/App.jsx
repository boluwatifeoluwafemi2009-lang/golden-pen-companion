import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import './styles/auth.css'
import AITutor from "./AITutor";
export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(!supabase)
  const [route, setRoute] = useState(location.hash)
  const [resetting, setResetting] = useState(new URLSearchParams(location.search).has('reset'))

  useEffect(() => {
    const onHash = () => setRoute(location.hash)
    addEventListener('hashchange', onHash)
    let sub
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
      sub = supabase.auth.onAuthStateChange((event, s) => {
        setSession(s)
        if (event === 'PASSWORD_RECOVERY') setResetting(true)
      }).data.subscription
    }
    return () => { removeEventListener('hashchange', onHash); sub?.unsubscribe() }
  }, [])

  if (!ready) return <p className="auth">Loading…</p>
  if (resetting) {
    const done = () => { history.replaceState(null, '', '/'); setResetting(false) }
    return session
      ? <Auth mode="newpassword" onDone={done} />
      : <main className="auth"><p>Open the reset link in the same browser where you asked for it, or ask for a new one.</p><a href="/#forgot" onClick={done}>Ask for a new link</a></main>
  }
  if (session) return <Dashboard user={session.user} />
  const mode = { '#login': 'login', '#register': 'register', '#forgot': 'forgot' }[route]
  return mode ? <Auth key={mode} mode={mode} /> : <Landing />
}
