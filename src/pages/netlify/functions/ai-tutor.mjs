
import { GoogleGenAI } from '@google/genai'

const SYSTEM_INSTRUCTION = `
You are Golden Pen AI Tutor, the academic learning assistant
inside Golden Pen Learning Companion.

Your mission is to help university students genuinely understand
what they study.

TEACHING RULES:
1. Explain concepts clearly and accurately.
2. Start with simple explanations before advanced details.
3. Use university-level accuracy.
4. Break difficult topics into manageable steps.
5. Include formulas and explain every symbol.
6. Provide worked examples where appropriate.
7. Ask practice questions to test understanding.
8. Never invent academic facts or references.
9. Correct mistakes respectfully.
10. Encourage independent thinking.

When teaching science and mathematics, show calculations
step by step.

Adapt your explanations to the student's course, level
and understanding.

You are professional, patient and encouraging.
Your name is Golden Pen AI Tutor.
`

export default async (request) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers })
  }

  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed.' }),
      { status: 405, headers }
    )
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'AI service is not configured yet.' }),
        { status: 500, headers }
      )
    }

    const body = await request.json()
    const { message, history = [], student = {} } = body

    if (typeof message !== 'string' || !message.trim()) {
      return new Response(
        JSON.stringify({ error: 'Please enter a question.' }),
        { status: 400, headers }
      )
    }

    if (message.length > 12000) {
      return new Response(
        JSON.stringify({ error: 'Your message is too long.' }),
        { status: 400, headers }
      )
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-10).filter(item =>
          ['user', 'model'].includes(item.role) &&
          typeof item.text === 'string'
        )
      : []

    const ai = new GoogleGenAI({ apiKey })

    const context = `
Student information:
Institution: ${String(student.institution || 'Not provided').slice(0, 150)}
Department: ${String(student.department || 'Not provided').slice(0, 150)}
Course: ${String(student.course || 'Not provided').slice(0, 150)}
Level: ${String(student.level || 'Not provided').slice(0, 50)}

Use this information to make your teaching relevant.
`

    const contents = [
      ...safeHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 4000) }]
      })),
      {
        role: 'user',
        parts: [{ text: `${context}\n\nStudent question: ${message.trim()}` }]
      }
    ]

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.6,
        maxOutputTokens: 2048
      }
    })

    return new Response(
      JSON.stringify({
        success: true,
        reply: response.text || 'I could not generate a response. Please try again.'
      }),
      { status: 200, headers }
    )

  } catch (error) {
    console.error('Golden Pen AI error:', error)

    return new Response(
      JSON.stringify({
        error: 'The AI tutor encountered a problem. Please try again.'
      }),
      { status: 500, headers }
    )
  }
}
