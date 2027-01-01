const points = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }
const total = list => list.reduce((s, c) => s + c.units, 0)
const gpa = list => total(list) ? list.reduce((s, c) => s + c.units * points[c.grade], 0) / total(list) : 0

export default function AcademicProgress({ courses = [], tasks = [], nelfund = {} }) {
  const names = [...new Set(courses.map(c => c.semester))].sort()
  const done = tasks.filter(t => t.done).length

  return (
    <div>
      <h1>Academic Progress</h1>
      <div className="gp-grid">
        {[['CGPA', courses.length ? gpa(courses).toFixed(2) : '—'], ['Units recorded', total(courses)],
          ['Study tasks done', `${done}/${tasks.length}`], ['NELFUND steps', `${nelfund.done?.length || 0}/5`]]
          .map(([label, value]) => <div className="gp-card" key={label}><small>{label}</small><h1>{value}</h1></div>)}
      </div>
      <h3>GPA by semester</h3>
      {!names.length && <p className="gp-muted">Add courses in CGPA Reader to see your progress.</p>}
      {names.map(n => {
        const value = gpa(courses.filter(c => c.semester === n))
        return (
          <div key={n} style={{ marginBottom: 14 }}>
            <small>{n}: {value.toFixed(2)}</small>
            <div style={{ background: '#e3ede7', borderRadius: 8 }}>
              <div style={{ width: `${value * 20}%`, height: 12, background: '#2c7750', borderRadius: 8 }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}