const setupView = document.getElementById('setup-view')
const chatView = document.getElementById('chat-view')
const messagesEl = document.getElementById('messages')
const sourceTextEl = document.getElementById('source-text')
const sendBtn = document.getElementById('send-btn')
const micBtn = document.getElementById('mic-btn')
const startBtn = document.getElementById('start-btn')
const changeBtn = document.getElementById('change-btn')
const contextLabel = document.getElementById('context-label')
const setupError = document.getElementById('setup-error')
const errorMsg = document.getElementById('error-msg')

const LANG_CODES = {
  French: 'fr-FR',
  Spanish: 'es-ES',
  Japanese: 'ja-JP',
  Arabic: 'ar-SA',
}

// ── Speech recognition ──
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
let recognition = null
let isListening = false

micBtn.addEventListener('click', () => {
  if (!SpeechRecognition) {
    errorMsg.textContent = 'Speech recognition is not supported in this browser.'
    return
  }
  if (isListening) {
    recognition.stop()
    return
  }

  recognition = new SpeechRecognition()
  recognition.lang = LANG_CODES[currentLanguage] || 'en-US'
  recognition.interimResults = true
  recognition.continuous = false

  recognition.onstart = () => {
    isListening = true
    micBtn.classList.add('listening')
  }

  recognition.onresult = (e) => {
    sourceTextEl.value = Array.from(e.results).map(r => r[0].transcript).join('')
  }

  recognition.onend = () => {
    isListening = false
    micBtn.classList.remove('listening')
  }

  recognition.onerror = (e) => {
    isListening = false
    micBtn.classList.remove('listening')
    if (e.error !== 'aborted') errorMsg.textContent = 'Mic error: ' + e.error
  }

  recognition.start()
})

// ── Text-to-speech ──
function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = LANG_CODES[currentLanguage] || 'en-US'
  utterance.rate = 0.88

  const trySpeak = () => {
    const voices = window.speechSynthesis.getVoices()
    const langPrefix = utterance.lang.split('-')[0]
    utterance.voice = voices.find(v => v.lang === utterance.lang)
      || voices.find(v => v.lang.startsWith(langPrefix))
      || null
    window.speechSynthesis.speak(utterance)
  }

  if (window.speechSynthesis.getVoices().length > 0) {
    trySpeak()
  } else {
    window.speechSynthesis.onvoiceschanged = () => {
      trySpeak()
      window.speechSynthesis.onvoiceschanged = null
    }
  }
}

const TOPIC_LABELS = {
  'Ordering food at a restaurant': '🍽️ Ordering food',
  'Shopping at a market': '🛒 At the market',
  'A job interview': '💼 Job interview',
  'Making new friends': '👋 Making friends',
  'Asking for directions while traveling': '🗺️ Travel & directions',
  'Talking about your daily routine': '☀️ Daily routine',
}

let conversationHistory = []
let currentLanguage = ''
let currentTopic = ''
let currentLevel = ''

// --- Setup ---

startBtn.addEventListener('click', async () => {
  const lang = document.querySelector('input[name="setup-language"]:checked')?.value
  const level = document.querySelector('input[name="setup-level"]:checked')?.value
  const topic = document.querySelector('input[name="setup-topic"]:checked')?.value

  setupError.textContent = ''
  if (!lang) { setupError.textContent = 'Please choose a language.'; return }
  if (!level) { setupError.textContent = 'Please choose your level.'; return }
  if (!topic) { setupError.textContent = 'Please choose a topic.'; return }

  currentLanguage = lang
  currentLevel = level
  currentTopic = topic
  conversationHistory = []
  messagesEl.innerHTML = ''
  errorMsg.textContent = ''
  contextLabel.textContent = `${lang} · ${TOPIC_LABELS[topic]} · ${level}`

  setupView.classList.add('hidden')
  chatView.classList.remove('hidden')

  startBtn.disabled = true
  const typingEl = appendTyping()
  const reply = await callChat()
  typingEl.remove()
  startBtn.disabled = false

  if (reply) {
    conversationHistory.push({ role: 'assistant', content: reply })
    appendBotMessage(reply)
  }
})

changeBtn.addEventListener('click', () => {
  chatView.classList.add('hidden')
  setupView.classList.remove('hidden')
})

// --- Chat ---

sendBtn.addEventListener('click', async () => {
  const text = sourceTextEl.value.trim()
  errorMsg.textContent = ''

  if (!text) { errorMsg.textContent = 'Type something to continue the conversation.'; return }

  conversationHistory.push({ role: 'user', content: text })
  appendUserMessage(text)
  sourceTextEl.value = ''

  sendBtn.disabled = true
  const typingEl = appendTyping()
  const reply = await callChat()
  typingEl.remove()
  sendBtn.disabled = false

  if (reply) {
    conversationHistory.push({ role: 'assistant', content: reply })
    appendBotMessage(reply)
  }
})

sourceTextEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendBtn.click()
  }
})

// --- API ---

async function callChat() {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: conversationHistory,
      language: currentLanguage,
      topic: currentTopic,
      level: currentLevel,
    }),
  })

  const data = await res.json()

  if (!res.ok) {
    errorMsg.textContent = data.error || 'Something went wrong. Please try again.'
    return null
  }

  return data.reply
}

// --- Rendering ---

function appendUserMessage(text) {
  const wrapper = document.createElement('div')
  wrapper.className = 'message user-message'
  const bubble = document.createElement('div')
  bubble.className = 'bubble'
  bubble.textContent = text
  wrapper.appendChild(bubble)
  messagesEl.appendChild(wrapper)
  scrollToBottom()
}

function appendBotMessage(text) {
  const wrapper = document.createElement('div')
  wrapper.className = 'message bot-message'

  const icon = document.createElement('span')
  icon.className = 'bot-icon'
  icon.textContent = '🦜'
  wrapper.appendChild(icon)

  const content = document.createElement('div')
  content.className = 'bot-content'

  const lines = text.split('\n')
  const mainLines = lines.filter(l => !l.startsWith('💡'))
  const noteLines = lines.filter(l => l.startsWith('💡'))
  const mainText = mainLines.join('\n').trim()

  const bubble = document.createElement('div')
  bubble.className = 'bubble'
  bubble.dir = 'auto'
  bubble.textContent = mainText
  content.appendChild(bubble)

  for (const note of noteLines) {
    const noteEl = document.createElement('div')
    noteEl.className = 'correction-note'
    noteEl.textContent = note
    content.appendChild(noteEl)
  }

  const replayBtn = document.createElement('button')
  replayBtn.className = 'replay-btn'
  replayBtn.textContent = '🔊 Replay'
  replayBtn.addEventListener('click', () => speak(mainText))
  content.appendChild(replayBtn)

  wrapper.appendChild(content)
  messagesEl.appendChild(wrapper)
  scrollToBottom()

  speak(mainText)
}

function appendTyping() {
  const wrapper = document.createElement('div')
  wrapper.className = 'message bot-message'

  const icon = document.createElement('span')
  icon.className = 'bot-icon'
  icon.textContent = '🦜'
  wrapper.appendChild(icon)

  const bubble = document.createElement('div')
  bubble.className = 'bubble typing'
  bubble.innerHTML = '<span></span><span></span><span></span>'
  wrapper.appendChild(bubble)

  messagesEl.appendChild(wrapper)
  scrollToBottom()
  return wrapper
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight
}
