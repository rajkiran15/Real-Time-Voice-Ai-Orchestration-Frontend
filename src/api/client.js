import axios from 'axios'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
})

// ── Knowledge Base ────────────────────────────────────────────────────────────

export async function uploadDocument(file) {
  const form = new FormData()
  form.append('file', file)

  const res = await api.post('/kb/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return res.data.document
}

export async function listDocuments() {
  const res = await api.get('/kb/list')
  return res.data.documents
}

export async function deleteDocument(docId) {
  await api.delete(`/kb/${docId}`)
}

// ── Agent ─────────────────────────────────────────────────────────────────────

export async function getPrompt() {
  const res = await api.get('/agent/prompt')
  return res.data.system_prompt
}

export async function updatePrompt(prompt) {
  const res = await api.put('/agent/prompt', {
    system_prompt: prompt,
  })
  return res.data.system_prompt
}

// ── LiveKit ───────────────────────────────────────────────────────────────────

export async function getToken(roomName, participantName) {
  const res = await api.post('/livekit/token', {
    room_name: roomName,
    participant_name: participantName,
  })
  return res.data
}