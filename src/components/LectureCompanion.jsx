import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
const read = k => { try { return localStorage.getItem(k) || '' } catch { return '' } }

export default function LectureCompanion() {
  const [text, setText] = useState(() => read('gp-lecture'))
  const [summary, setSummary] = useState(() => read('gp-summary'))
  const [recording, setRecording] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const rec = useRef(null)

  useEffect(() => {
    try { localStorage.setItem('gp-lecture', text); localStorage.setItem('gp-summary', summary) } catch {}
  }, [text, summary])
  useEffect(() => () => { const r = rec.current; rec.current = null; r?.stop() }, [])

  function start() {
    if (!Speech) return setMessage('This browser cannot record speech. Use Chrome.')
    const r = new Speech()
    r.continuous = true
    r.lang = 'en-NG'
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) setText(t => t + e.results[i][0].transcript + ' ')
    }
    r.onerror = e => {
      if (e.error === 'no-speech') return
      rec.current = null
      setRecording(false)
      setMessage('Recording stopped: ' + e.error)
    }
    r.onend = () => { if (rec.current === r) r.start() }
    rec.current = r
    r.start()
    setRecording(true); setMessage('Listening…')
  }

  function stop() {
    const r = rec.current
    rec.current = null
    r?.stop()
    setRecording(false); setMessage('Stopped.')
  }

  async function summarise() {
    setBusy(true); setMessage('Summarising…')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const chunks = text.match(/[\s\S]{1,3800}/g)
      let out = ''
      for (let i = 0; i < chunks.length; i += 9) {
        const messages = chunks.slice(i, i + 9).map(c => ({ role: 'student', text: c }))
        messages.push({ role: 'student', text: 'Summarise the lecture text above: key points, important terms, and 5 likely exam questions. Use only what is in the text.' })
        const res = await fetch('/.netlify/functions/ai-tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ messages }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        out += data.reply + '\n\n'
      }
      setSummary(out); setMessage('Done.')
    } catch (e) {
      setMessage(e.message || 'Could not summarise. Try again.')
    }
    setBusy(false)
  }

  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([`SUMMARY\n\n${summary}\n\nTRANSCRIPT\n\n${text}`], { type: 'text/plain' }))
    a.download = 'lecture-notes.txt'
    a.click()
  }

  return (
    <div>
      <h1>Lecture Companion</h1>
      <p className="gp-muted">Ask your lecturer before recording. Keep this page open while recording.</p>
      <p>
        <button className="gp-pill" onClick={recording ? stop : start}>{recording ? '■ Stop' : '● Record'}</button>{' '}
        <button className="gp-pill" disabled={busy || recording || !text.trim()} onClick={summarise}>Summarise</button>{' '}
        <button className="gp-pill" disabled={!text} onClick={download}>Download</button>{' '}
        <button className="gp-pill" disabled={recording} onClick={() => { if (confirm('Delete these notes?')) { setText(''); setSummary('') } }}>Clear</button>
      </p>
      <p role="status">{message}</p>
      <textarea rows="10" style={{ width: '100%' }} value={text} onChange={e => setText(e.target.value)} placeholder="Your lecture text appears here. You can also type or paste." />
      {summary && <><h3>Summary</h3><p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p></>}
    </div>
  )
}
