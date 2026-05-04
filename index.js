const messagesEl = document.getElementById('messages')
const sourceTextEl = document.getElementById('source-text')
const translateBtn = document.getElementById('translate-btn')
const errorMsg = document.getElementById('error-msg')

function appendMessage(text, dir, type) {
  const wrapper = document.createElement('div')
  wrapper.className = `message ${type}`

  if (type === 'bot-message') {
    const icon = document.createElement('span')
    icon.className = 'bot-icon'
    icon.textContent = '🦜'
    wrapper.appendChild(icon)
  }

  const bubble = document.createElement('div')
  bubble.className = 'bubble'
  bubble.textContent = text
  if (dir) bubble.dir = dir
  wrapper.appendChild(bubble)

  messagesEl.appendChild(wrapper)
  messagesEl.scrollTop = messagesEl.scrollHeight
}

function appendTyping() {
  const wrapper = document.createElement('div')
  wrapper.className = 'message bot-message'
  wrapper.id = 'typing-indicator'

  const icon = document.createElement('span')
  icon.className = 'bot-icon'
  icon.textContent = '🦜'
  wrapper.appendChild(icon)

  const bubble = document.createElement('div')
  bubble.className = 'bubble typing'
  bubble.innerHTML = '<span></span><span></span><span></span>'
  wrapper.appendChild(bubble)

  messagesEl.appendChild(wrapper)
  messagesEl.scrollTop = messagesEl.scrollHeight
  return wrapper
}

translateBtn.addEventListener('click', async () => {
  const text = sourceTextEl.value.trim()
  const languageInput = document.querySelector('input[name="language"]:checked')
  const language = languageInput?.value

  errorMsg.textContent = ''

  if (!text) {
    errorMsg.textContent = 'Please enter text to translate.'
    return
  }
  if (!language) {
    errorMsg.textContent = 'Please select a language.'
    return
  }

  appendMessage(text, 'ltr', 'user-message')
  sourceTextEl.value = ''

  translateBtn.disabled = true
  const typingEl = appendTyping()

  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  })

  typingEl.remove()
  translateBtn.disabled = false

  const data = await res.json()

  if (!res.ok) {
    errorMsg.textContent = data.error || 'Translation failed. Please try again.'
    return
  }

  const dir = language === 'Arabic' ? 'rtl' : 'ltr'
  appendMessage(data.translation, dir, 'bot-message')
})

sourceTextEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    translateBtn.click()
  }
})
