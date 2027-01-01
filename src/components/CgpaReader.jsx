import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const points = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }
const semesters = [100, 200, 300, 400, 500, 600].flatMap(l => [`${l}L First`, `${l}L Second`])

function gpa(list) {
  const units = list.reduce((s, c) => s + c.units, 0)
  return units ? (list.reduce((s, c) => s + c.units * points[c.grade], 0) / units).toFixed(2) : '0.00'
}

export default function CgpaReader({ saved = [] }) {
  const [courses, setCourses] = useState(saved)
  const [semester, setSemester] = useState(semesters[0])
  const [code, setCode] = useState('')
  const [units, setUnits] = useState(3)
  const [grade, setGrade] = useState('A')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function update(next) {
    setBusy(true); setMessage('Saving…')
    try {
      const { error } = await supabase.auth.updateUser({ data: { cgpa: next } })
      if (error) setMessage(error.message)
      else { setCourses(next); setMessage('Saved.') }
    } catch {
      setMessage('Could not connect. Try again.')
    }
    setBusy(false)
  }

  function add(e) {
    e.preventDefault()
    update([...courses, { id: Date.now(), semester, code: code.trim().toUpperCase(), units: Number(units), grade }])
    setCode('')
  }

  return (
    <div>
      <h1>CGPA Reader</h1>
      <h2>CGPA: {gpa(courses)} / 5.00</h2>
      <form onSubmit={add}>
        <p>
          <select value={semester} onChange={e => setSemester(e.target.value)}>{semesters.map(s => <option key={s}>{s}</option>)}</select>{' '}
          <input required maxLength="12" value={code} onChange={e => setCode(e.target.value)} placeholder="Course code" />{' '}
          <label>Units <input type="number" min="1" max="12" required value={units} onChange={e => setUnits(e.target.value)} style={{ width: 60 }} /></label>{' '}
          <label>Grade <select value={grade} onChange={e => setGrade(e.target.value)}>{Object.keys(points).map(g => <option key={g}>{g}</option>)}</select></label>{' '}
          <button className="gp-pill" disabled={busy || !code.trim()}>Add course</button>
        </p>
      </form>
      <p role="status">{message}</p>
      {semesters.map(s => {
        const list = courses.filter(c => c.semester === s)
        return list.length > 0 && (
          <section key={s}>
            <h3>{s} — GPA {gpa(list)}</h3>
            {list.map(c => (
              <p key={c.id}>{c.code} · {c.units} units · {c.grade}{' '}
                <button disabled={busy} onClick={() => update(courses.filter(x => x.id !== c.id))}>Delete</button></p>
            ))}
          </section>
        )
      })}
    </div>
  )
}