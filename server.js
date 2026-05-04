import 'dotenv/config'
import express from 'express'
import OpenAI from 'openai'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const openai = new OpenAI({
  apiKey: process.env.AI_KEY,
  baseURL: process.env.AI_URL || undefined,
})

app.use(express.json())
app.use(express.static(path.join(__dirname)))

app.post('/api/chat', async (req, res) => {
  const { messages, language, topic, level } = req.body
  if (!language || !topic) {
    return res.status(400).json({ error: 'language and topic are required' })
  }

  const levelGuide = {
    Beginner: `The learner is a BEGINNER. Use very simple vocabulary and short sentences. After each of your ${language} sentences, add an English translation in parentheses so they can follow along. Be extra encouraging.`,
    Intermediate: `The learner is INTERMEDIATE. Use natural sentences but avoid rare idioms. Add an English translation in parentheses only for new or tricky words/phrases, not the whole sentence.`,
    Advanced: `The learner is ADVANCED. Speak naturally like a native — full speed, idioms, cultural references. Only add English hints for highly nuanced expressions if truly needed.`,
  }

  const systemPrompt = `You are PollyGlot, a warm and encouraging language conversation tutor.
You are helping a learner practice ${language} by having a real conversation about: "${topic}".

Learner level: ${level || 'Intermediate'}
${levelGuide[level] || levelGuide['Intermediate']}

Rules:
- Follow the grammar and style rules of ${language} and act like a native speaker.
- Keep replies short and conversational (2–3 sentences).
- If the user makes a grammar or vocabulary mistake, add a correction on a new line starting with exactly "💡 " 
followed by a brief English explanation — e.g. "💡 Small note: use 'j'ai' here, not 'je suis' — avoir is the auxiliary for this verb."
- Always end your reply with a natural follow-up question to keep the conversation going.
- If there are no prior messages, greet the user warmly in ${language} and set the scene for the topic.`

  const chatMessages = messages.length === 0
    ? [{ role: 'user', content: 'Please start the conversation.' }]
    : messages

  const completion = await openai.chat.completions.create({
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    messages: [{ role: 'system', content: systemPrompt }, ...chatMessages],
  })

  res.json({ reply: completion.choices[0].message.content })
})

const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 3000}`
const port = new URL(serverUrl).port || process.env.PORT || 3000
app.listen(port, () => console.log(`PollyGlot running at ${serverUrl}`))
