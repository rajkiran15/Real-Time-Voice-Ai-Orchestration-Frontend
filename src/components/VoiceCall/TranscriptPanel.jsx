import { useAgentStore } from '../../store/agentStore'

export function TranscriptPanel() {
  const { transcript } = useAgentStore()

  if (transcript.length === 0) {
    return (
      <div className="w-full rounded-lg border border-border bg-surface p-4 text-center">
        <p className="text-subtle text-xs font-mono">Transcript will appear here...</p>
      </div>
    )
  }

  return (
    <div className="w-full rounded-lg border border-border bg-surface p-4 max-h-48 overflow-y-auto flex flex-col gap-2">
      {transcript.map((t) => (
        <div
          key={t.id}
          className={`flex gap-2 text-xs font-mono ${
            t.role === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          <span className={`px-3 py-1.5 rounded-lg max-w-[85%] ${
            t.role === 'user'
              ? 'bg-accent2/10 text-accent2 border border-accent2/20'
              : 'bg-accent/10 text-accent border border-accent/20'
          }`}>
            <span className="opacity-50 mr-1">
              {t.role === 'user' ? 'You:' : 'AI:'}
            </span>
            {t.text}
          </span>
        </div>
      ))}
    </div>
  )
}