import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const languages = ['Yoruba', 'Igbo', 'Hausa', 'Nigerian Pidgin', 'French', 'English']
const modes = {
  Translate: l => `Translate the text above into ${l}.`,
  Explain: l => `Explain the text above in simple ${l}.`,
  Practise: l => `Teach me useful ${l} phrases about the topic above, with English meanings, then give me a short exercise.`,
}

export default function LanguageCentre() {
  const [language, setLanguage] = useState(languages[0])
  const [mode, setMode] = useState('Translate')
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)

  async function go() {
    setBusy(true); setResult('Please wait…')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/.netlify/functions/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ messages: [{ role: 'student', text }, { role: 'student', text: modes[mode](language) }] }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data.reply)
    } catch (e) {
      setResult(e.message || 'Could not connect. Try again.')
    }
    setBusy(false)
  }

  return (
    <div>
      <h1>Language Centre</h1>
      <p className="gp-muted">Translate, understand and practise. AI can make mistakes.</p>
      <p>
        <select value={mode} onChange={e => setMode(e.target.value)}>{Object.keys(modes).map(m => <option key={m}>{m}</option>)}</select>{' '}
        <select value={language} onChange={e => setLanguage(e.target.value)}>{languages.map(l => <option key={l}>{l}</option>)}</select>
      </p>
      <textarea rows="6" maxLength="3800" style={{ width: '100%' }} value={text} onChange={e => setText(e.target.value)} placeholder="Type your text or topic here" />
      <p><button className="gp-pill" disabled={busy || !text.trim()} onClick={go}>Go</button></p>
      {result && <p style={{ whiteSpace: 'pre-wrap' }}>{result}</p>}
    </div>
  )
}