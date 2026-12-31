const reply = (body, status = 200) => Response.json(body, { status })

export default async (request) => {
  if (request.method !== 'POST') return reply({ error: 'Method not allowed.' }, 405)
  const key = process.env.GEMINI_API_KEY
  if (!key) return reply({ error: 'Gemini API key is missing.' }, 500)
  try {
    // only logged-in students may use the AI
    const check = await fetch(`${process.env.VITE_SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: request.headers.get('authorization') || '' },
    })
    if (!check.ok) return reply({ error: 'Please log in again.' }, 401)

    const { messages } = await request.json()
    if (!Array.isArray(messages) || !messages.length) return reply({ error: 'Please enter a question.' }, 400)
    const talk = messages.slice(-10)
      .map(m => `${m.role === 'tutor' ? 'Tutor' : 'Student'}: ${String(m.text).slice(0, 4000)}`).join('\n\n')

    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        store: false,
        system_instruction: 'You are Golden Pen AI Tutor for university students. Explain step by step in simple, accurate language. Never invent facts. Write plain text without Markdown.',
        input: talk,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return reply({ error: `Gemini error ${res.status}: ${data.error?.message || 'no details'}` }, 502)
    const text = (data.steps || []).filter(s => s.type === 'model_output')
      .flatMap(s => s.content || []).map(c => c.text || '').join('')
    return text ? reply({ reply: text }) : reply({ error: 'The AI returned an empty answer.' }, 502)
  } catch (error) {
    console.error(error)
    return reply({ error: 'The AI tutor had a problem. Try again.' }, 500)
  }
}
