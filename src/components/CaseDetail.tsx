import { useState } from 'react'
import type { Annotation, CaseDetail as CaseDetailType } from '../types'

interface CaseDetailProps {
  caseDetail: CaseDetailType
  onEscalate: (caseId: string) => void
  onSendTele: (caseId: string) => void
  onSaveAnnotations: (caseId: string, annotations: Annotation[]) => Promise<void> | void
}

interface AnnotationFormState {
  x: number
  y: number
  width: number
  height: number
  note: string
}

function CaseDetail({ caseDetail, onEscalate, onSendTele, onSaveAnnotations }: CaseDetailProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [heatmapEnabled, setHeatmapEnabled] = useState(true)
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.6)
  const [annotationForm, setAnnotationForm] = useState<AnnotationFormState>({ x: 10, y: 10, width: 30, height: 30, note: '' })
  const [annotations, setAnnotations] = useState<Annotation[]>([])

  const handleAddAnnotation = async () => {
    if (!annotationForm.note.trim()) return
    const annotation: Annotation = {
      id: `ann_${Date.now()}`,
      caseId: caseDetail.caseId,
      x: annotationForm.x,
      y: annotationForm.y,
      width: annotationForm.width,
      height: annotationForm.height,
      note: annotationForm.note.trim(),
      createdAt: new Date().toISOString(),
    }
    const next = [...annotations, annotation]
    setAnnotations(next)
    await onSaveAnnotations(caseDetail.caseId, next)
    setAnnotationForm((prev) => ({ ...prev, note: '' }))
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)]">
      <section className="space-y-3" aria-label="Imaging and heatmap">
        <div className="bg-surface border border-slate-100 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold">Image viewer</p>
              <p className="text-slate-500">Pan, zoom, and windowing are available in advanced view.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="border border-slate-300 rounded px-2 py-1 text-[11px] hover:bg-slate-50"
            >
              {showAdvanced ? 'Simple view' : 'Advanced view'}
            </button>
          </div>

          <div className="relative bg-black rounded-md overflow-hidden min-h-[220px] flex items-center justify-center">
            {caseDetail.images.length > 0 ? (
              <img
                src={caseDetail.images[0]}
                alt={`Primary image for case ${caseDetail.caseId}`}
                className="max-h-[280px] w-auto object-contain"
              />
            ) : (
              <span className="text-xs text-slate-300">No image preview available.</span>
            )}
            {heatmapEnabled && caseDetail.heatmap && (
              <img
                src={caseDetail.heatmap}
                alt="AI heatmap overlay"
                className="absolute inset-0 w-full h-full object-contain mix-blend-screen"
                style={{ opacity: heatmapOpacity }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={heatmapEnabled}
                  onChange={(e) => setHeatmapEnabled(e.target.checked)}
                  aria-label="Toggle heatmap overlay"
                />
                <span>Heatmap</span>
              </label>
              <label className="flex items-center gap-2">
                <span className="text-slate-500">Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={heatmapOpacity}
                  onChange={(e) => setHeatmapOpacity(Number(e.target.value))}
                  aria-label="Heatmap opacity"
                />
              </label>
            </div>
            <HeatmapLegend />
          </div>

          {showAdvanced && (
            <p className="text-[11px] text-slate-500">
              Advanced tools such as slice navigation, pan/zoom, and windowing can be integrated here using your chosen DICOM viewer
              library. Use the same caseId and image list provided above.
            </p>
          )}
        </div>

        <section className="bg-surface border border-slate-100 rounded-lg p-3 space-y-2" aria-label="Annotations">
          <div className="text-xs font-semibold">Annotations</div>
          <div className="grid gap-2 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)] text-[11px]">
            <div className="space-y-1">
              <div className="grid grid-cols-2 gap-1">
                <label className="flex flex-col">
                  <span>X (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={annotationForm.x}
                    onChange={(e) => setAnnotationForm((f) => ({ ...f, x: Number(e.target.value) }))}
                    className="border border-slate-300 rounded px-1 py-0.5"
                  />
                </label>
                <label className="flex flex-col">
                  <span>Y (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={annotationForm.y}
                    onChange={(e) => setAnnotationForm((f) => ({ ...f, y: Number(e.target.value) }))}
                    className="border border-slate-300 rounded px-1 py-0.5"
                  />
                </label>
                <label className="flex flex-col">
                  <span>Width (%)</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={annotationForm.width}
                    onChange={(e) => setAnnotationForm((f) => ({ ...f, width: Number(e.target.value) }))}
                    className="border border-slate-300 rounded px-1 py-0.5"
                  />
                </label>
                <label className="flex flex-col">
                  <span>Height (%)</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={annotationForm.height}
                    onChange={(e) => setAnnotationForm((f) => ({ ...f, height: Number(e.target.value) }))}
                    className="border border-slate-300 rounded px-1 py-0.5"
                  />
                </label>
              </div>
              <textarea
                value={annotationForm.note}
                onChange={(e) => setAnnotationForm((f) => ({ ...f, note: e.target.value }))}
                rows={2}
                className="w-full border border-slate-300 rounded px-1 py-0.5"
                placeholder="Short note to attach to this region"
                aria-label="Annotation note"
              />
              <button
                type="button"
                onClick={handleAddAnnotation}
                className="mt-1 inline-flex items-center rounded border border-slate-300 px-2 py-0.5 hover:bg-slate-50"
              >
                Add note
              </button>
            </div>
            <div className="max-h-32 overflow-y-auto border border-slate-100 rounded p-2">
              {annotations.length === 0 && <p className="text-slate-500">No annotations yet.</p>}
              {annotations.map((ann) => (
                <div key={ann.id} className="mb-1">
                  <div className="flex justify-between">
                    <span className="font-medium">Region</span>
                    <span className="text-[10px] text-slate-500">{new Date(ann.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-600">{ann.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </section>

      <section className="space-y-3" aria-label="Summary and actions">
        <ClinicalSummaryCard caseDetail={caseDetail} />
        <ActionPanel
          caseId={caseDetail.caseId}
          onEscalate={onEscalate}
          onSendTele={onSendTele}
        />
        <AuditTrail events={caseDetail.auditTrail} />
      </section>
    </div>
  )
}

interface ClinicalSummaryCardProps {
  caseDetail: CaseDetailType
}

function ClinicalSummaryCard({ caseDetail }: ClinicalSummaryCardProps) {
  const { diagnosis, confidence, severity, triageLevel } = caseDetail
  const recommendedAction =
    triageLevel === 'Critical' ? 'Immediate senior review and intervention.' : triageLevel === 'Urgent' ? 'Prioritized review in next slot.' : 'Schedule routine review.'

  const handleCopy = async () => {
    const text =
      `Case ${caseDetail.caseId}\nDiagnosis: ${diagnosis}\nConfidence: ${(confidence * 100).toFixed(0)}%` +
      `\nSeverity: ${(severity * 100).toFixed(0)}% (${triageLevel})` +
      `\nRecommended action: ${recommendedAction}`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore errors in demo
    }
  }

  return (
    <section className="bg-surface border border-slate-100 rounded-lg p-3 text-xs" aria-label="AI clinical summary">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">AI summary</p>
          <p className="text-slate-500">Support only. Final decisions rest with clinicians.</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="border border-slate-300 rounded px-2 py-1 hover:bg-slate-50"
        >
          Copy summary
        </button>
      </div>
      <dl className="mt-2 space-y-1">
        <div className="flex justify-between">
          <dt className="text-slate-500">Diagnosis</dt>
          <dd className="font-medium text-slate-800">{diagnosis}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Confidence</dt>
          <dd className="font-medium">{(confidence * 100).toFixed(0)}%</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Severity</dt>
          <dd className="font-medium">{(severity * 100).toFixed(0)}%</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Triage level</dt>
          <dd>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                caseDetail.triageLevel === 'Critical'
                  ? 'bg-critical/10 text-critical'
                  : caseDetail.triageLevel === 'Urgent'
                    ? 'bg-urgent/10 text-urgent'
                    : 'bg-stable/10 text-stable'
              }`}
            >
              {caseDetail.triageLevel}
            </span>
          </dd>
        </div>
        <div className="flex justify-between items-start">
          <dt className="text-slate-500">Recommended action</dt>
          <dd className="max-w-xs text-right text-slate-800">{recommendedAction}</dd>
        </div>
      </dl>
    </section>
  )
}

interface ActionPanelProps {
  caseId: string
  onEscalate: (caseId: string) => void
  onSendTele: (caseId: string) => void
}

function ActionPanel({ caseId, onEscalate, onSendTele }: ActionPanelProps) {
  const handleReviewed = () => {
    const confirmed = window.confirm('Mark this case as reviewed? This can be reversed in the full system.')
    if (!confirmed) return
  }

  return (
    <section className="bg-surface border border-slate-100 rounded-lg p-3 text-xs" aria-label="Actions">
      <p className="font-semibold mb-2">Actions</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onEscalate(caseId)}
          className="border border-critical/40 text-critical rounded px-3 py-1.5 hover:bg-critical/5"
        >
          Escalate
        </button>
        <button
          type="button"
          onClick={() => onSendTele(caseId)}
          className="border border-slate-900 text-slate-900 rounded px-3 py-1.5 hover:bg-slate-900 hover:text-white"
        >
          Send to tele-link
        </button>
        <button
          type="button"
          onClick={handleReviewed}
          className="border border-slate-300 rounded px-3 py-1.5 hover:bg-slate-50"
        >
          Mark reviewed
        </button>
      </div>
    </section>
  )
}

interface AuditTrailProps {
  events: CaseDetailType['auditTrail']
}

function AuditTrail({ events }: AuditTrailProps) {
  return (
    <section className="bg-surface border border-slate-100 rounded-lg p-3 text-xs" aria-label="Audit trail">
      <p className="font-semibold mb-1">Audit trail</p>
      <ul className="space-y-0.5">
        {events.map((e) => (
          <li key={e.id} className="flex justify-between gap-2">
            <span className="text-slate-600 capitalize">{e.type.replace('_', ' ')}</span>
            <span className="text-[11px] text-slate-500">{new Date(e.at).toLocaleString()}</span>
          </li>
        ))}
        {events.length === 0 && <li className="text-slate-500">No events recorded.</li>}
      </ul>
    </section>
  )
}

function HeatmapLegend() {
  return (
    <div className="text-[11px] text-slate-500 flex items-center gap-2" aria-label="Heatmap legend">
      <span className="inline-flex items-center gap-1">
        <span className="w-3 h-3 rounded-full bg-blue-500" />
        <span>Low probability</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="w-3 h-3 rounded-full bg-red-500" />
        <span>High probability</span>
      </span>
      <span>Threshold at ~80% confidence.</span>
    </div>
  )
}

export default CaseDetail
