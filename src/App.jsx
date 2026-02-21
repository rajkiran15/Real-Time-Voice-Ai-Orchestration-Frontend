import { useEffect } from 'react';
import { VoiceCall } from './components/VoiceCall/VoiceCall';
import { KBManager } from './components/KBManager/KbManager';
import { PromptEditor } from './components/PromptEditor/PromptEditor';
import { useAgentStore } from './store/agentStore';
import { listDocuments, getPrompt } from './api/client';

export default function App() {
  const { setDocuments, setSystemPrompt } = useAgentStore()

  // Load initial state on mount
  useEffect(() => {
    listDocuments().then(setDocuments).catch(console.error)
    getPrompt().then(setSystemPrompt).catch(console.error)
  }, [])

  return (
    <div className="min-h-screen bg-surface text-text">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-accent/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent2/5 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative border-b border-border px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse-slow" />
          <span className="font-sans font-bold text-lg tracking-tight text-text">
            Voice<span className="text-accent">AI</span>
          </span>
        </div>
        <span className="text-subtle font-mono text-xs">
          Real-time Voice Orchestration
        </span>
      </header>

      {/* Main layout */}
      <main className="relative max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-6">
        {/* Left column — Voice Call */}
        <div className="col-span-12 lg:col-span-5">
          <VoiceCall />
        </div>

        {/* Right column — KB + Prompt */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          <PromptEditor />
          <KBManager />
        </div>
      </main>
    </div>
  )
}