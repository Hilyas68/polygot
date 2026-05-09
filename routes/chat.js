import { Router } from 'express'
import { generateChatReply } from '../services/chat.js'

const router = Router()

router.post('/chat', async (req, res) => {
  const { messages, language, topic, level } = req.body
  if (!language || !topic) {
    return res.status(400).json({ error: 'language and topic are required' })
  }

  const reply = await generateChatReply({ messages, language, topic, level })
  res.json({ reply })
})

export default router
