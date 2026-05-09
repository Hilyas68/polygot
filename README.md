# PollyGlot 🦜

A browser-based language conversation tutor. Pick a language, level, and topic, then practice with a friendly AI tutor via text or voice. The tutor speaks back using your OS's text-to-speech voices and gently corrects grammar mistakes inline.

## Features

- **Languages**: French, Spanish, Japanese, Arabic
- **Levels**: Beginner / Intermediate / Advanced — controls vocabulary, pace, and whether English hints are included
- **Topics**: Meet & greet, ordering food, market shopping, job interview, making friends, travel directions, daily routine, booking a hotel
- **Voice input**: browser SpeechRecognition (mic button)
- **Voice output**: browser SpeechSynthesis with curated high-quality OS voices and level-tuned pace
- **Inline corrections**: tutor flags grammar/vocab mistakes with a `💡` note in English

## Tech stack

- **Frontend**: vanilla JS + HTML/CSS (no framework)
- **Backend**: Express (ESM)
- **Model**: OpenAI Chat Completions via the `openai` SDK (any OpenAI-compatible endpoint works via `AI_URL`)

## Project layout

```
polyglot/
├── server.js              # express bootstrap, mounts routes at /api
├── routes/
│   └── chat.js            # HTTP layer: validates request, calls service
├── services/
│   └── chat.js            # business logic: prompt building + OpenAI call
├── index.html             # setup view + chat view
├── index.js               # client: speech recognition, TTS, chat UI
├── index.css
└── assets/
```

## Setup

Requires Node 18+.

```bash
npm install
```

Create a `.env` in the project root:

```
AI_KEY=sk-...           # required — OpenAI API key (or compatible provider)
AI_URL=                 # optional — custom base URL for an OpenAI-compatible endpoint
AI_MODEL=gpt-4o-mini    # optional — defaults to gpt-4o-mini
PORT=3000               # optional
SERVER_URL=             # optional — overrides host/port for the listen log
```

## Run

```bash
npm start
```

Open `http://localhost:3000`.

## Better voice quality (macOS)

The TTS uses your OS's built-in voices. To dramatically improve quality:

**System Settings → Accessibility → Spoken Content → System Voice → Manage Voices**

Download the **Premium** variants for each language you'll practice:

- French — Thomas, Amélie, or Audrey
- Spanish — Mónica, Paulina, or Jorge
- Japanese — Kyoko or Otoya
- Arabic — Majed or Tarik

The client (`index.js`) automatically picks the Premium voice when available and falls back to the basic OS voice otherwise.

## API

### `POST /api/chat`

Generates the tutor's next reply.

**Request body**

```json
{
  "messages": [{ "role": "user" | "assistant", "content": "..." }],
  "language": "French",
  "topic": "Ordering food at a restaurant",
  "level": "Beginner" | "Intermediate" | "Advanced"
}
```

If `messages` is empty, the tutor greets the user and sets the scene for the topic.

**Response**

```json
{ "reply": "Bonjour ! ..." }
```

## Browser support

- **Speech recognition**: Chrome/Edge/Safari (uses `webkitSpeechRecognition`). Firefox does not support it — text input still works.
- **Speech synthesis**: all modern browsers, though voice availability depends on the OS.
