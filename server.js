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

app.post('/api/translate', async (req, res) => {
  const { text, language } = req.body
  if (!text || !language) {
    return res.status(400).json({ error: 'text and language are required' })
  }

  const completion = await openai.chat.completions.create({
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a translation expert. Translate the given text to ${language}. 
        For Arabic, Speak like a native Arabic speaker.
        Respond with only the translated text, no explanations.`,
      },
      { role: 'user', content: text },
    ],
  })

  const translation = completion.choices[0].message.content;

  res.json({ translation })
})

const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 3000}`
const port = new URL(serverUrl).port || process.env.PORT || 3000
app.listen(port, () => console.log(`PollyGlot running at ${serverUrl}`))
