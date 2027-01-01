import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function StudyPlanner({ saved = [] }) {
  const [tasks, setTasks] = useState(saved)
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function update(next) {
    setBusy(true); setMessage('Saving…')
    try {
      const { error } = await supabase.auth.updateUser({ data: { planner: next } })
      if (error) setMessage(error.message)
      else { setTasks(next); setMessage('Saved.') }
    } catch {
      setMessage('Could not connect. Try again.')
    }
    setBusy(false)
  }

  function add(e) {
    e.preventDefault()
    if (tasks.length >= 50) return setMessage('Delete some old tasks first.')
    const next = [...tasks, { id: Date.now(), title: title.trim(), when, done: false }]
      .sort((a, b) => a.when.localeCompare(b.when))
    update(next); setTitle(''); setWhen('')
  }

  return (
    <div>
      <h1>Study Planner</h1>
      <p className="gp-muted">{tasks.filter(t => t.done).length} of {tasks.length} tasks done</p>
      <form onSubmit={add}>
        <p><input style={{ width: '100%', padding: 10 }} maxLength="100" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Read MTH 101 chapter 2" /></p>
        <p><input type="datetime-local" required value={when} onChange={e => setWhen(e.target.value)} />{' '}
          <button className="gp-pill" disabled={busy || !title.trim()}>Add task</button></p>
      </form>
      <p role="status">{message}</p>
      {tasks.map(t => (
        <p key={t.id}>
          <label>
            <input type="checkbox" disabled={busy} checked={t.done} onChange={() => update(tasks.map(x => x.id === t.id ? { ...x, done: !x.done } : x))} />{' '}
            <span style={{ textDecoration: t.done ? 'line-through' : 'none' }}>{t.title}</span>
          </label>{' '}
          <small className="gp-muted">{new Date(t.when).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</small>{' '}
          <button disabled={busy} onClick={() => update(tasks.filter(x => x.id !== t.id))}>Delete</button>
        </p>
      ))}
    </div>
  )
}