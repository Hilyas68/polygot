import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import chatRouter from './routes/chat.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()

app.use(express.json())
app.use(express.static(path.join(__dirname)))

app.use('/api', chatRouter)

const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 3000}`
const port = new URL(serverUrl).port || process.env.PORT || 3000
app.listen(port, () => console.log(`PollyGlot running at ${serverUrl}`))
