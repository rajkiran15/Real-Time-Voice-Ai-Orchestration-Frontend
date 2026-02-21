import { useEffect, useState } from 'react'
import { Save, RotateCcw } from 'lucide-react'
import { useAgentStore } from '../../store/agentStore'
import { updatePrompt } from '../../api/client'

const DEFAULT_PROMPT =
  'You are a helpful voice assistant. Answer clearly and concisely. ' +
  'When relevant context is provided from the knowledge base, use it to answer accurately.'

export function PromptEditor() {
  const { systemPrompt, setSystemPrompt } = useAgentStore()
  const [draft, setDraft]     = useState(systemPrompt)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState(null)
 
  const handleSave = async () => {
    if (!draft.trim()) return
    try {
      setSaving(true)
      setError(null)
      const updated = await updatePrompt(draft.trim())
      setSystemPrompt(updated);
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      setError('Failed to save prompt')
    } finally {
      setSaving(false)
    }
  }

  useEffect(()=>{
    setDraft(systemPrompt);
  },[systemPrompt]);

  const handleReset = () => {
    setDraft(DEFAULT_PROMPT)
  }

  return (
    <div className="panel flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg text-text">System Prompt</h2>
          <p className="text-subtle text-xs font-mono mt-0.5">
            Controls agent behaviour during the call
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="btn-ghost flex items-center gap-1.5 text-xs py-1.5 px-3">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
          <button
            onClick={handleSave}
            disabled={saving || draft === systemPrompt}
            className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            <Save className="w-3 h-3" />
            {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Textarea */}
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={5}
        placeholder="Enter system prompt..."
        className="input resize-none leading-relaxed"
        style={{
          color: "black"
        }}
      />

      {error && <p className="text-red-400 text-xs font-mono">{error}</p>}

      <p className="text-subtle text-xs font-mono">
        {draft.length} chars · Changes take effect on next user message
      </p>
    </div>
  )
}