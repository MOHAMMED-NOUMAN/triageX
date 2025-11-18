import casesData from '../data/cases.json'
import type {
  Annotation,
  CaseDetail,
  CaseSummary,
  TeleMessage,
  TeleSessionSummary,
  TeleStartResponse,
  UploadResponse,
} from '../types'

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function uploadScans(files: File[]): Promise<UploadResponse> {
  await delay(800)

  const now = Date.now()
  const cases = files.map((file, index) => ({
    caseId: `c_${now}_${index}`,
    modality: 'xray',
    thumbnail: '/sample-images/chest_xray_frontal.png',
  }))

  return {
    jobId: `job_${now}`,
    cases,
  }
}

export async function fetchCases(status: 'all' | 'open' | 'closed' = 'all'): Promise<CaseSummary[]> {
  await delay(400)
  const all = casesData as CaseSummary[]
  if (status === 'all') return all
  if (status === 'open') return all.filter((c) => c.status !== 'closed')
  return all.filter((c) => c.status === 'closed')
}

export async function fetchCaseById(caseId: string): Promise<CaseDetail> {
  await delay(400)
  const all = casesData as unknown as CaseDetail[]
  const found = all.find((c) => c.caseId === caseId)
  if (!found) {
    throw new Error('Case not found')
  }
  return found
}

export async function saveAnnotations(caseId: string, annotations: Annotation[]): Promise<{ success: true }> {
  await delay(300)
  console.info('Mock save annotations', { caseId, annotations })
  return { success: true }
}

export async function startTeleSession(caseId: string, doctorId: string): Promise<TeleStartResponse> {
  await delay(500)
  const sessionId = `s_${Date.now()}`
  return {
    sessionId,
    url: `/teleconsult/${sessionId}`,
  }
}

export async function fetchTeleSessions(): Promise<TeleSessionSummary[]> {
  await delay(400)
  return [
    {
      sessionId: 's_001',
      caseId: 'c_001',
      status: 'pending',
      startedAt: '2025-11-18T10:10:00Z',
    },
    {
      sessionId: 's_002',
      caseId: 'c_002',
      status: 'active',
      startedAt: '2025-11-18T10:15:00Z',
      assignedDoctorId: 'doctor_demo',
    },
  ]
}

export async function fetchTeleMessages(sessionId: string): Promise<TeleMessage[]> {
  await delay(300)
  return [
    {
      id: 'm1',
      sessionId,
      from: 'responder',
      text: 'Short of breath, unstable vitals.',
      at: '2025-11-18T10:16:00Z',
    },
    {
      id: 'm2',
      sessionId,
      from: 'doctor',
      text: 'Prepare for airway support, monitor saturation.',
      at: '2025-11-18T10:17:00Z',
    },
  ]
}

export async function sendTeleMessage(sessionId: string, text: string, from: 'responder' | 'doctor') {
  await delay(150)
  console.info('Mock tele message', { sessionId, text, from })
}

export type MockWebSocketMessage =
  | {
      type: 'new_case'
      payload: { caseId: string; severity: number }
    }
  | {
      type: 'update_case'
      payload: { caseId: string; triageLevel: string }
    }

export function subscribeToMockStream(onMessage: (msg: MockWebSocketMessage) => void): () => void {
  const interval = window.setInterval(() => {
    const msg: MockWebSocketMessage = {
      type: 'new_case',
      payload: {
        caseId: `c_${Date.now()}`,
        severity: Math.random(),
      },
    }
    onMessage(msg)
  }, 5000)

  return () => window.clearInterval(interval)
}
