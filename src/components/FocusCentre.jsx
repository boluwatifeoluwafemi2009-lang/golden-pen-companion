import { useEffect, useRef, useState } from 'react'

export default function FocusCentre() {
  const [minutes, setMinutes] = useState(25)
  const [left, setLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [goal, setGoal] = useState('')
  const [sessions, setSessions] = useState(0)
  const audio = useRef(null)

  useEffect(() => {
    if (!running) return
    const end = Date.now() + left * 1000
    const timer = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000))
      setLeft(s)
      if (!s) {
        clearInterval(timer)
        setRunning(false)
        setSessions(n => n + 1)
        const a = audio.current
        const beep = a.createOscillator()
        beep.connect(a.destination)
        beep.start()
        beep.stop(a.currentTime + 1)
      }
    }, 500)
    return () => clearInterval(timer)
  }, [running])

  function toggle() {
    audio.current ||= new AudioContext()
    audio.current.resume()
    if (!left) setLeft(minutes * 60)
    setRunning(!running)
  }

  function choose(m) {
    setRunning(false); setMinutes(m); setLeft(m * 60)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <h1>Focus Centre</h1>
      <p><input style={{ width: '100%', maxWidth: 400, padding: 10 }} value={goal} onChange={e => setGoal(e.target.value)} placeholder="What are you studying now?" /></p>
      <p>{[25, 45, 60].map(m => <button key={m} className="gp-pill" style={{ margin: 4 }} onClick={() => choose(m)}>{m} min</button>)}</p>
      <h2 style={{ fontSize: 72, margin: 20 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</h2>
      <p>
        <button className="gp-pill" onClick={toggle}>{running ? 'Pause' : 'Start'}</button>{' '}
        <button className="gp-pill" onClick={() => choose(minutes)}>Reset</button>
      </p>
      <p role="status">{!left ? 'Well done! Take a 5-minute break.' : `Sessions completed: ${sessions}`}</p>
    </div>
  )
}