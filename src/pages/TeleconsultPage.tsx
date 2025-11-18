import { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchCaseById, fetchTeleMessages, fetchTeleSessions, sendTeleMessage } from '../api/mockApi'
import type { CaseDetail, TeleMessage, TeleSessionSummary } from '../types'
import { AuthContext } from '../state/AuthContext'

function TeleconsultPage() {
  const { sessionId } = useParams<{ sessionId?: string }>()
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [sessions, setSessions] = useState<TeleSessionSummary[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(sessionId)
  const [messages, setMessages] = useState<TeleMessage[]>([])
  const [input, setInput] = useState('')
  const [activeCase, setActiveCase] = useState<CaseDetail | null>(null)

  useEffect(() => {
    let active = true
    fetchTeleSessions()
      .then((data) => {
        if (!active) return
        setSessions(data)
        if (!selectedSessionId && data.length > 0) {
          setSelectedSessionId(data[0].sessionId)
        }
      })
      .catch(() => {
        // keep empty list on error; UI stays usable
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedSessionId) return
    let active = true
    fetchTeleMessages(selectedSessionId)
      .then((data) => {
        if (!active) return
        setMessages(data)
      })
      .catch(() => {
        setMessages([])
      })
    return () => {
      active = false
    }
  }, [selectedSessionId])

  useEffect(() => {
    const session = sessions.find((s) => s.sessionId === selectedSessionId)
    if (!session) return
    fetchCaseById(session.caseId)
      .then((c) => setActiveCase(c))
      .catch(() => setActiveCase(null))
  }, [sessions, selectedSessionId])

  const handleSelectSession = (id: string) => {
    setSelectedSessionId(id)
    navigate(`/teleconsult/${id}`)
  }

  const handleSend = async () => {
    if (!selectedSessionId || !input.trim()) return
    const from = user?.role === 'Doctor' ? 'doctor' : 'responder'
    const text = input.trim()
    setInput('')
    await sendTeleMessage(selectedSessionId, text, from)
    setMessages((prev) => [
      ...prev,
      {
        id: `local_${Date.now()}`,
        sessionId: selectedSessionId,
        from,
        text,
        at: new Date().toISOString(),
      },
    ])
  }

  return (
    <div className="space-y-3" aria-label="Tele-link remote review">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Tele-link</h1>
        <p className="text-sm text-slate-600">
          Remote review for critical cases. This demo is not for final medical decisions.
        </p>
      </header>
      <div className="grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)_minmax(0,1fr)]">
        <aside className="bg-surface border border-slate-100 rounded-lg overflow-hidden" aria-label="Tele sessions">
          <div className="px-3 py-2 border-b border-slate-100 text-xs font-semibold text-slate-600">Queued consults</div>
          <ul className="max-h-64 md:max-h-[540px] overflow-y-auto text-xs">
            {sessions.map((s) => (
              <li key={s.sessionId}>
                <button
                  type="button"
                  onClick={() => handleSelectSession(s.sessionId)}
                  className={`w-full text-left px-3 py-2 border-b border-slate-50 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    s.sessionId === selectedSessionId ? 'bg-slate-900 text-white' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{s.caseId}</span>
                    <span className="text-[10px] uppercase tracking-wide">
                      {s.status === 'pending' ? 'Pending' : s.status === 'active' ? 'Active' : 'Closed'}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">Started {new Date(s.startedAt).toLocaleTimeString()}</div>
                </button>
              </li>
            ))}
            {sessions.length === 0 && (
              <li className="px-3 py-2 text-slate-500">No sessions yet.</li>
            )}
          </ul>
        </aside>

        <section className="bg-surface border border-slate-100 rounded-lg p-3 flex flex-col gap-2" aria-label="Shared image viewer">
          <div className="flex items-center justify-between text-xs">
            <p className="font-semibold">Shared viewer</p>
            {activeCase && <p className="text-slate-500">Case {activeCase.caseId}</p>}
          </div>
          <div className="flex-1 min-h-[220px] bg-slate-900/95 rounded-md flex items-center justify-center text-xs text-slate-100">
            {activeCase ? <span>Image viewer placeholder for {activeCase.modality.toUpperCase()} study.</span> : <span>No case loaded.</span>}
          </div>
          <p className="text-[11px] text-slate-500">
            For production, plug in the full DICOM/CT/MRI viewer used in the case detail view.
          </p>
        </section>

        <section className="bg-surface border border-slate-100 rounded-lg flex flex-col" aria-label="Chat and actions">
          <div className="px-3 py-2 border-b border-slate-100 text-xs font-semibold text-slate-600 flex items-center justify-between">
            <span>Consult chat</span>
            <button
              type="button"
              onClick={() => window.alert('Placeholder for call modal')}
              className="text-[11px] border border-slate-300 rounded px-2 py-1 hover:bg-slate-50"
            >
              Call
            </button>
          </div>
          <div className="flex-1 flex flex-col justify-between">
            <div className="p-3 space-y-1 max-h-64 md:max-h-[360px] overflow-y-auto text-xs">
              {messages.map((m) => (
                <div key={m.id} className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize">{m.from}</span>
                    <span className="text-[10px] text-slate-500">{new Date(m.at).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-700">{m.text}</p>
                </div>
              ))}
              {messages.length === 0 && <p className="text-slate-500">No messages yet.</p>}
            </div>
            <div className="border-t border-slate-100 p-2 space-y-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={2}
                className="w-full text-xs border border-slate-300 rounded px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                placeholder="Type short, clear instructions"
                aria-label="Message"
              />
              <div className="flex justify-between items-center">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={handleSend}
                    className="text-xs px-3 py-1.5 rounded bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() => window.alert('Session accepted (mock).')}
                    className="text-xs px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => window.alert('Session closed (mock).')}
                    className="text-xs px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
                <span className="text-[10px] text-slate-500">
                  Demo only. Do not use with real patient identifiers.
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default TeleconsultPage
