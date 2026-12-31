import { useState } from 'react'
import { supabase } from './lib/supabase.js'

export default function AITutor({ onBack }) {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function ask(e) {
    e.preventDefault()
    const next = [...messages, { role: 'student', text: question.trim() }]
    setBusy(true); setError('')
    try {
      const { data } = await supabase.auth.getSession()
      const res = await fetch('/.netlify/functions/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({ messages: next }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error)
      setMessages([...next, { role: 'tutor', text: body.reply }])
      setQuestion('')
    } catch (err) {
      setError(err.message || 'Could not reach the AI tutor.')
    }
    setBusy(false)
  }

  return (
    <main className="auth">
      <button onClick={onBack}>Back to dashboard</button>
      <h1>AI Learning Room</h1>
      {messages.map((m, i) => (
        <p key={i} style={{ whiteSpace: 'pre-wrap' }}><b>{m.role === 'tutor' ? 'Tutor' : 'You'}:</b> {m.text}</p>
      ))}
      <form onSubmit={ask}>
        <label>Your question<input value={question} onChange={e => setQuestion(e.target.value)} required maxLength={4000} /></label>
        <button className="btn" disabled={busy || !question.trim()}>{busy ? 'Thinking…' : 'Ask'}</button>
      </form>
      <p role="alert">{error}</p>
      <p>AI can make mistakes. Check important facts.</p>
    </main>
  )
}
