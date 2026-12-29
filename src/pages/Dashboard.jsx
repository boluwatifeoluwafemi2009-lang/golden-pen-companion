import { supabase } from '../lib/supabase.js'
export default function Dashboard({ user }) {
  const p = user.user_metadata
  const rows = [['Institution', p.institution], ['Department', p.department], ['Course', p.course], ['Level', p.level], ['Session', p.session]]
  return (
    <main className="auth">
      <h1>Welcome, {p.full_name || user.email}</h1>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || 'Not added'}</dd></div>)}</dl>
      <p>Your study tools are still being built.</p>
      <button className="btn" onClick={() => { location.hash = ''; supabase.auth.signOut() }}>Log out</button>
    </main>
  )
}
