const inputView = document.getElementById('input-view')
const resultView = document.getElementById('result-view')
const sourceTextEl = document.getElementById('source-text')
const translateBtn = document.getElementById('translate-btn')
const startOverBtn = document.getElementById('start-over-btn')
const originalTextEl = document.getElementById('original-text')
const translatedTextEl = document.getElementById('translated-text')
const errorMsg = document.getElementById('error-msg')

translateBtn.addEventListener('click', async () => {
  const text = sourceTextEl.value.trim()
  const language = document.querySelector('input[name="language"]:checked')?.value

  errorMsg.textContent = ''

  if (!text) {
    errorMsg.textContent = 'Please enter text to translate.'
    return
  }
  if (!language) {
    errorMsg.textContent = 'Please select a language.'
    return
  }

  translateBtn.disabled = true
  translateBtn.textContent = 'Translating...'

  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  })

  const data = await res.json()

  translateBtn.disabled = false
  translateBtn.textContent = 'Translate'

  if (!res.ok) {
    errorMsg.textContent = data.error || 'Translation failed. Please try again.'
    return
  }

  originalTextEl.textContent = text
  translatedTextEl.textContent = data.translation
  translatedTextEl.dir = language === 'Arabic' ? 'rtl' : 'ltr'
  inputView.classList.add('hidden')
  resultView.classList.remove('hidden')
})

startOverBtn.addEventListener('click', () => {
  sourceTextEl.value = ''
  document.querySelectorAll('input[name="language"]').forEach(r => (r.checked = false))
  errorMsg.textContent = ''
  resultView.classList.add('hidden')
  inputView.classList.remove('hidden')
})
