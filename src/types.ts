export type Modality = 'xray' | 'ct' | 'mri' | 'other'

export type TriageLevel = 'Critical' | 'Urgent' | 'Stable'

export interface CaseSummary {
  caseId: string
  patientName: string
  modality: Modality
  severity: number
  triageLevel: TriageLevel
  thumbnail: string
  timestamp: string
  assignedTeam?: string
  status?: 'new' | 'in_review' | 'closed'
}

export interface CaseDetail extends CaseSummary {
  images: string[]
  heatmap: string | null
  diagnosis: string
  confidence: number
  notes: CaseNote[]
  auditTrail: AuditEvent[]
}

export interface CaseNote {
  id: string
  author: string
  role: string
  message: string
  createdAt: string
}

export interface AuditEvent {
  id: string
  type: 'uploaded' | 'triaged' | 'escalated' | 'tele_started' | 'tele_closed' | 'reviewed'
  at: string
  by?: string
  details?: string
}

export interface Annotation {
  id: string
  caseId: string
  x: number
  y: number
  width: number
  height: number
  note: string
  createdAt: string
}

export interface UploadJobCaseMeta {
  caseId: string
  modality: Modality
  thumbnail: string
}

export interface UploadResponse {
  jobId: string
  cases: UploadJobCaseMeta[]
}

export interface TeleSessionSummary {
  sessionId: string
  caseId: string
  status: 'pending' | 'active' | 'closed'
  startedAt: string
  assignedDoctorId?: string
}

export interface TeleMessage {
  id: string
  sessionId: string
  from: 'responder' | 'doctor' | 'system'
  text: string
  at: string
}

export interface TeleStartResponse {
  sessionId: string
  url: string
}
