import { useState } from 'react'
import {
  LiveKitRoom,
  useConnectionState,
  useLocalParticipant,
  useTracks,
  useMultibandTrackVolume,
  AudioTrack,
} from '@livekit/components-react'
import '@livekit/components-styles'
import { ConnectionState, Track } from 'livekit-client'
import { Mic, MicOff, Phone, PhoneOff, Loader2 } from 'lucide-react'
import { useAgentStore } from '../../store/agentStore'
import { getToken } from '../../api/client'
import { TranscriptPanel } from './TranscriptPanel'

// ── Audio wave visualizer using volume bands ──────────────────────────────────

function WaveVisualizer({ trackRef }) {
  const bands = useMultibandTrackVolume(trackRef, { bands: 12 })

  return (
    <div className="flex items-end gap-1 h-16 w-full justify-center">
      {bands.map((vol, i) => (
        <div
          key={i}
          className="rounded-sm bg-accent transition-all duration-75"
          style={{
            width: '8px',
            height: `${Math.max(4, vol * 64)}px`,
            opacity: 0.4 + vol * 0.6,
          }}
        />
      ))}
    </div>
  )
}

function IdleWave() {
  return (
    <div className="flex items-end gap-1 h-16 w-full justify-center">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="wave-bar rounded-sm"
          style={{
            width: '8px',
            height: '8px',
            animationDelay: `${i * 0.1}s`,
            opacity: 0.2,
          }}
        />
      ))}
    </div>
  )
}

// ── Inner room component ──────────────────────────────────────────────────────

function CallRoom({ onEnd }) {
  const connectionState = useConnectionState()
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant()

  const remoteTracks = useTracks(
    [{ source: Track.Source.Microphone, withPlaceholder: false }],
    { onlySubscribed: true }
  )

  // Filter to only tracks that have a valid publication + track
  const validRemoteTracks = remoteTracks.filter(
    (t) => t.publication && t.publication.track
  )

  const agentTrack = validRemoteTracks[0] ?? null

  const toggleMic = async () => {
    await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
  }

  const isConnected = connectionState === ConnectionState.Connected

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* ✅ FIX: Only render AudioTrack for tracks with a valid publication & track ref */}
      {validRemoteTracks.map((trackRef) => (
        <AudioTrack key={trackRef.publication.trackSid} trackRef={trackRef} />
      ))}

      {/* Status */}
      <div className="flex items-center gap-2">
        <span
          className={`text-xs font-mono uppercase tracking-widest ${
            isConnected ? 'text-accent' : 'text-subtle'
          }`}
        >
          {isConnected ? '● Live' : '○ Connecting...'}
        </span>
      </div>

      {/* Visualizer */}
      {agentTrack ? (
        <WaveVisualizer trackRef={agentTrack} />
      ) : (
        <IdleWave />
      )}

      {/* Mic toggle */}
      <button
        onClick={toggleMic}
        className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
          isMicrophoneEnabled
            ? 'border-accent bg-accent/10 text-accent hover:bg-accent/20'
            : 'border-red-500/50 bg-red-500/10 text-red-400 hover:bg-red-500/20'
        }`}
      >
        {isMicrophoneEnabled ? (
          <Mic className="w-5 h-5" />
        ) : (
          <MicOff className="w-5 h-5" />
        )}
      </button>

      <p className="text-subtle text-xs font-mono">
        {isMicrophoneEnabled ? 'Mic on — speak now' : 'Mic off'}
      </p>

      {/* Transcript */}
      {/* <TranscriptPanel /> */}

      {/* End call */}
      <button
        onClick={onEnd}
        className="w-full flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all duration-200 rounded-lg py-3 text-sm font-semibold"
      >
        <PhoneOff className="w-4 h-4" /> End Call
      </button>
    </div>
  )
}

// ── Outer component ───────────────────────────────────────────────────────────

export function VoiceCall() {
  const {
    callStatus,
    token,
    livekitUrl,
    setToken,
    setCallStatus,
    clearCall,
    clearTranscript,
  } = useAgentStore()

  const [error, setError] = useState(null)

  const startCall = async () => {
    try {
      setError(null)
      setCallStatus('connecting')

      const roomName = `voice-ai-room-${Date.now()}`
      const res = await getToken(roomName, `user-${Date.now()}`)

      setToken(res.token, res.livekit_url)
      setCallStatus('connected')
      clearTranscript()
    } catch {
      setError('Failed to connect. Is the backend running?')
      setCallStatus('idle')
    }
  }

  const endCall = () => clearCall()

  return (
    <div className="panel flex flex-col gap-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg text-text">Voice Call</h2>
          <p className="text-subtle text-xs font-mono mt-0.5">
            WebRTC via LiveKit
          </p>
        </div>
        <span
          className={`badge ${
            callStatus === 'connected'
              ? 'badge-green'
              : callStatus === 'connecting'
              ? 'badge-blue'
              : 'badge-muted'
          }`}
        >
          {callStatus}
        </span>
      </div>

      {/* Connected */}
      {callStatus === 'connected' && token && livekitUrl ? (
        <LiveKitRoom
          token={token}
          serverUrl={livekitUrl}
          connect={true}
          audio={true}
          video={false}
          onDisconnected={endCall}
        >
          <CallRoom onEnd={endCall} />
        </LiveKitRoom>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 gap-6">
          {/* Idle ring */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            {callStatus === 'connecting' && (
              <>
                <div className="absolute inset-0 rounded-full border border-accent/30 ring-pulse" />
                <div
                  className="absolute inset-2 rounded-full border border-accent/20 ring-pulse"
                  style={{ animationDelay: '0.3s' }}
                />
              </>
            )}
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center border-2 ${
                callStatus === 'connecting'
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-panel'
              }`}
            >
              {callStatus === 'connecting' ? (
                <Loader2 className="w-8 h-8 text-accent animate-spin" />
              ) : (
                <Mic className="w-8 h-8 text-subtle" />
              )}
            </div>
          </div>

          <div className="text-center">
            <p className="text-subtle text-sm font-mono">
              {callStatus === 'connecting'
                ? 'Connecting to LiveKit...'
                : 'Ready to start a voice call'}
            </p>
            {error && (
              <p className="text-red-400 text-xs mt-2 font-mono">{error}</p>
            )}
          </div>

          <button
            onClick={startCall}
            disabled={callStatus === 'connecting'}
            className="btn-primary flex items-center gap-2"
          >
            <Phone className="w-4 h-4" />
            {callStatus === 'connecting' ? 'Connecting...' : 'Start Call'}
          </button>
        </div>
      )}
    </div>
  )
}