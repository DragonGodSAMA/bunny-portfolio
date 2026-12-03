const express = require('express')
const cors = require('cors')
const { getProfile } = require('./db')

const app = express()
const port = Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/profile', (_request, response) => {
  const profile = getProfile()
  if (!profile) {
    return response.status(404).json({ error: 'Profile not found' })
  }
  return response.json(profile)
})

app.listen(port, () => {
  console.log(`Portfolio API listening at http://localhost:${port}`)
})
