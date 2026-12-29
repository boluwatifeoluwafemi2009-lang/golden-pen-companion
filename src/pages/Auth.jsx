import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const fields = {
  full_name: ['Full name', 'text'], email: ['Email address', 'email'], password: ['Password', 'password'],
  institution: ['Institution', 'text'], department: ['Department', 'text'], course: ['Course of study', 'text'],
  level: ['Current level', 'text'], session: ['Academic session (e.g. 2026/2027)', 'text'],
}
const screens = {
  login: ['Log in', ['email', 'password']],
  register: ['Create account', Object.keys(fields)],
  forgot: ['Send reset link', ['email']],
  newpassword: ['Save new password', ['password']],
}

export default function Auth({ mode, onDone }) {
  const [title, names] = screens[mode]
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!supabase) return setMessage('Accounts are not set up on this site yet.')
    setBusy(true); setMessage('')
    const { email, password, ...profile } = Object.fromEntries(new FormData(e.target))
    try {
      let result
      if (mode === 'login') result = await supabase.auth.signInWithPassword({ email, password })
      if (mode === 'register') result = await supabase.auth.signUp({ email, password, options: { data: profile, emailRedirectTo: location.origin } })
      if (mode === 'forgot') result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/?reset=1' })
      if (mode === 'newpassword') result = await supabase.auth.updateUser({ password })
      if (result.error) setMessage(result.error.message)
      else if (mode === 'register' && !result.data.session) setMessage('Check your email and click the link to confirm your account.')
      else if (mode === 'forgot') setMessage('If that email has an account, a reset link is on its way.')
      else if (mode === 'newpassword') onDone()
    } catch {
      setMessage('Could not connect. Check your internet and try again.')
    }
    setBusy(false)
  }

  return (
    <main className="auth">
      {mode !== 'newpassword' && <a href="#">Back to home</a>}
      <h1>{title}</h1>
      <form onSubmit={submit}>
        {names.map(n => (
          <label key={n}>{fields[n][0]}
            <input name={n} type={fields[n][1]} required minLength={n === 'password' && mode !== 'login' ? 8 : undefined} />
          </label>
        ))}
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : title}</button>
      </form>
      <p role="status">{message}</p>
      {mode === 'login' && <p><a href="#forgot">Forgot password?</a> <a href="#register">Create account</a></p>}
      {mode === 'register' && <p><a href="#login">I already have an account</a></p>}
    </main>
  )
}
