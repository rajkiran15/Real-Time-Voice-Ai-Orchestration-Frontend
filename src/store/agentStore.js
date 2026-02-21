import { create } from 'zustand'

export const useAgentStore = create((set) => ({
  // Call state
  callStatus: 'idle',
  token: null,
  livekitUrl: null,
  roomName: 'voice-ai-room',

  // Transcript
  transcript: [],

  // KB
  documents: [],

  // Prompt
  systemPrompt: '',

  // Actions
  setCallStatus: (status) => set({ callStatus: status }),

  setToken: (token, url) => set({ token, livekitUrl: url }),

  clearCall: () =>
    set({ token: null, livekitUrl: null, callStatus: 'idle' }),

  addTranscript: (role, text) =>
    set((state) => ({
      transcript: [
        ...state.transcript,
        { role, text, id: `${Date.now()}-${Math.random()}` },
      ],
    })),

  clearTranscript: () => set({ transcript: [] }),

  setDocuments: (docs) => set({ documents: docs }),

  addDocument: (doc) =>
    set((state) => ({ documents: [...state.documents, doc] })),

  removeDocument: (docId) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.doc_id !== docId),
    })),

  setSystemPrompt: (prompt) => set({ systemPrompt: prompt }),
}))