import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function LectureRecovery() {
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function recover() {
    setBusy(true); setMessage('Preparing your catch-up lesson…'); setResult('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const messages = (notes.match(/[\s\S]{1,3800}/g) || []).map(c => ({ role: 'student', text: c }))
      messages.push({ role: 'student', text: `I missed a lecture on "${topic}". Teach me in simple steps, with examples, then give 5 practice questions. Use any notes I sent above. Clearly say which parts are general explanation and not from my notes.` })
      const res = await fetch('/.netlify/functions/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ messages }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data.reply); setMessage('')
    } catch (e) {
      setMessage(e.message || 'Could not connect. Try again.')
    }
    setBusy(false)
  }

  return (
    <div>
      <h1>Lecture Recovery</h1>
      <p className="gp-muted">Missed a class? Catch up here. Your lecturer may have covered things differently.</p>
      <p><input style={{ width: '100%', padding: 10 }} maxLength="200" value={topic} onChange={e => setTopic(e.target.value)} placeholder="Course and topic, e.g. BIO 101: Cell division" /></p>
      <textarea rows="8" maxLength="15000" style={{ width: '100%' }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Paste a classmate's notes here (optional)" />
      <p><button className="gp-pill" disabled={busy || !topic.trim()} onClick={recover}>Help me catch up</button></p>
      <p role="status">{message}</p>
      {result && <p style={{ whiteSpace: 'pre-wrap' }}>{result}</p>}
    </div>
  )
}