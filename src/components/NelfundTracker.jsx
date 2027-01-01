import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const steps = ['Checked my school and JAMB records', 'Created my NELFUND portal account', 'Submitted my loan request', 'School verified my details', 'Signed loan agreement / GSI']
const statuses = ['Not started', 'Pending', 'Verified', 'Approved', 'Disbursed', 'Declined']
const deadline = new Date('2027-01-31T23:59:59+01:00')

export default function NelfundTracker({ saved = {} }) {
  const [done, setDone] = useState(saved.done || [])
  const [status, setStatus] = useState(saved.status || statuses[0])
  const [note, setNote] = useState(saved.note || '')
  const [message, setMessage] = useState('')
  const days = Math.ceil((deadline - new Date()) / 86400000)
  const toggle = s => setDone(done.includes(s) ? done.filter(x => x !== s) : [...done, s])

  async function save() {
    setMessage('Saving…')
    try {
      const { error } = await supabase.auth.updateUser({ data: { nelfund: { done, status, note } } })
      setMessage(error ? error.message : 'Saved.')
    } catch {
      setMessage('Could not connect. Try again.')
    }
  }

  return (
    <div>
      <h1>NELFUND Tracker</h1>
      <p className="gp-muted">Your personal record. This is not an official NELFUND status.</p>
      <p><strong>{days > 0 ? `${days} days left to apply (2026/2027, closes 31 Jan 2027)` : 'The 31 Jan 2027 deadline has passed. Check the portal.'}</strong></p>
      <p><a href="https://portal.nelf.gov.ng" target="_blank" rel="noreferrer">Check official status →</a></p>
      <h3>My steps ({done.length}/{steps.length})</h3>
      {steps.map(s => <p key={s}><label><input type="checkbox" checked={done.includes(s)} onChange={() => toggle(s)} /> {s}</label></p>)}
      <p><label>Status on portal{' '}
        <select value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select>
      </label></p>
      <p><textarea rows="4" maxLength="500" style={{ width: '100%' }} value={note} onChange={e => setNote(e.target.value)} placeholder="Notes (never type your NIN, BVN or password)" /></p>
      <button className="gp-pill" onClick={save}>Save</button>
      <p role="status">{message}</p>
    </div>
  )
}
