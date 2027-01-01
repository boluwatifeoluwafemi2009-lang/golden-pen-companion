import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function ExamCentre() {
  const [source, setSource] = useState('')
  const [count, setCount] = useState(5)
  const [quiz, setQuiz] = useState([])
  const [answers, setAnswers] = useState({})
  const [left, setLeft] = useState(0)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!quiz.length || done) return
    const end = Date.now() + quiz.length * 60000
    const timer = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000))
      setLeft(s)
      if (!s) setDone(true)
    }, 500)
    return () => clearInterval(timer)
  }, [quiz, done])

  async function start() {
    setBusy(true); setMessage('Setting your questions…')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const messages = source.match(/[\s\S]{1,3800}/g).map(c => ({ role: 'student', text: c }))
      messages.push({ role: 'student', text: `Set ${count} multiple-choice exam questions from the topic or notes above. Reply with only a JSON array like [{"q":"question","options":["a","b","c","d"],"answer":0,"why":"short reason"}]. "answer" is the position of the correct option, starting at 0.` })
      const res = await fetch('/.netlify/functions/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ messages }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const list = JSON.parse(data.reply.slice(data.reply.indexOf('['), data.reply.lastIndexOf(']') + 1))
      if (!list.length || !list.every(x => x.q && Array.isArray(x.options) && x.options[x.answer] !== undefined)) throw new Error()
      setAnswers({}); setDone(false); setLeft(list.length * 60); setQuiz(list); setMessage('')
    } catch (e) {
      setMessage(e.message && e.name !== 'SyntaxError' ? e.message : 'Could not set the questions. Try again.')
    }
    setBusy(false)
  }

  const score = quiz.filter((x, i) => answers[i] === x.answer).length

  if (!quiz.length) return (
    <div>
      <h1>Exam Centre</h1>
      <p className="gp-muted">Timed practice, 1 minute per question. AI can make mistakes.</p>
      <textarea rows="7" maxLength="15000" style={{ width: '100%' }} value={source} onChange={e => setSource(e.target.value)} placeholder="Type a course topic or paste your notes" />
      <p><select value={count} onChange={e => setCount(Number(e.target.value))}>{[5, 10, 20].map(n => <option key={n} value={n}>{n} questions</option>)}</select>{' '}
        <button className="gp-pill" disabled={busy || !source.trim()} onClick={start}>Start exam</button></p>
      <p role="status">{message}</p>
    </div>
  )

  return (
    <div>
      <h1>Exam Centre</h1>
      <h3>{done ? `Your score: ${score}/${quiz.length}` : `Time left: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</h3>
      {quiz.map((x, i) => (
        <section key={i}>
          <p><strong>{i + 1}. {x.q}</strong></p>
          {x.options.map((o, j) => (
            <p key={j}><label>
              <input type="radio" name={'q' + i} disabled={done} checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} /> {o}
              {done && j === x.answer && ' ✓ correct'}{done && answers[i] === j && j !== x.answer && ' ✗ your answer'}
            </label></p>
          ))}
          {done && <p className="gp-muted">{x.why}</p>}
        </section>
      ))}
      <button className="gp-pill" onClick={() => done ? setQuiz([]) : setDone(true)}>{done ? 'New exam' : 'Submit'}</button>
    </div>
  )
}