import { ChangeEvent, DragEvent, FormEvent, useContext, useState } from 'react'
import { uploadScans } from '../api/mockApi'
import type { UploadJobCaseMeta } from '../types'
import { SettingsContext } from '../state/SettingsContext'
import { NetworkStatusContext } from '../state/NetworkStatusContext'

interface ScanUploaderProps {
  mode: 'single' | 'batch'
  onUploadComplete: (cases: UploadJobCaseMeta[]) => void
}

const OFFLINE_QUEUE_KEY = 'triagex_offline_uploads'

interface OfflineUploadEntry {
  id: string
  mode: 'single' | 'batch'
  filenames: string[]
  createdAt: string
}

function readOfflineQueue(): OfflineUploadEntry[] {
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as OfflineUploadEntry[]
  } catch {
    return []
  }
}

function writeOfflineQueue(entries: OfflineUploadEntry[]) {
  window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(entries))
}

const acceptedExtensions = ['.png', '.jpg', '.jpeg', '.dcm', '.zip']

function ScanUploader({ mode, onUploadComplete }: ScanUploaderProps) {
  const { offlineMode } = useContext(SettingsContext)
  const { online } = useContext(NetworkStatusContext)
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [queuedCount, setQueuedCount] = useState(() => readOfflineQueue().length)

  const isOffline = offlineMode || !online

  const handleFiles = (selected: FileList | null) => {
    if (!selected) return
    const valid: File[] = []
    for (const file of Array.from(selected)) {
      const lower = file.name.toLowerCase()
      const isAccepted = acceptedExtensions.some((ext) => lower.endsWith(ext))
      if (!isAccepted) {
        setError('Unsupported file type. Use PNG, JPG, DICOM, or ZIP.')
        continue
      }
      valid.push(file)
    }
    if (valid.length === 0) return
    setFiles(mode === 'single' ? [valid[0]] : valid)
    setError(null)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    handleFiles(event.dataTransfer.files)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (files.length === 0) {
      setError('Select at least one file.')
      return
    }

    if (isOffline) {
      const entry: OfflineUploadEntry = {
        id: `offline_${Date.now()}`,
        mode,
        filenames: files.map((f) => f.name),
        createdAt: new Date().toISOString(),
      }
      const existing = readOfflineQueue()
      writeOfflineQueue([...existing, entry])
      setQueuedCount((prev) => prev + 1)
      setFiles([])
      setError('Offline  upload queued locally for later sync.')
      onUploadComplete([])
      return
    }

    try {
      setUploading(true)
      setProgress(35)
      const response = await uploadScans(files)
      setProgress(100)
      setFiles([])
      setError(null)
      onUploadComplete(response.cases)
    } catch {
      setError('Upload failed. Check the connection or queue in offline mode.')
    } finally {
      setUploading(false)
      setTimeout(() => setProgress(0), 400)
    }
  }

  const estimatedNote =
    mode === 'batch' && files.some((f) => f.name.toLowerCase().endsWith('.zip'))
      ? 'Large ZIP detected. Time to process is estimated and may be longer in low bandwidth.'
      : null

  return (
    <form className="space-y-2 text-xs" onSubmit={handleSubmit} aria-label={mode === 'single' ? 'Single scan uploader' : 'Batch scan uploader'}>
      <div
        className="border border-dashed border-slate-300 rounded-md p-3 bg-slate-50/40 hover:bg-slate-50 cursor-pointer focus-within:ring-2 focus-within:ring-accent"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <label className="flex flex-col gap-1" aria-label="Upload area">
          <span className="font-medium text-slate-700">
            {mode === 'single' ? 'Drop a scan or browse' : 'Drop files or a ZIP'}
          </span>
          <span className="text-slate-500">
            Accepted: PNG, JPG, DICOM (.dcm){' '}
            {mode === 'batch' && ', ZIP archives'}
          </span>
          <input
            type="file"
            multiple={mode === 'batch'}
            onChange={handleInputChange}
            className="mt-2 text-[11px]"
            aria-label="Select imaging files"
          />
        </label>
      </div>

      {files.length > 0 && (
        <div className="bg-surface border border-slate-100 rounded-md p-2 max-h-28 overflow-y-auto" aria-label="Selected files">
          <ul className="space-y-0.5">
            {files.map((file) => (
              <li key={file.name} className="flex justify-between gap-2">
                <span className="truncate" title={file.name}>
                  {file.name}
                </span>
                <span className="text-slate-400">{Math.round(file.size / 1024)} KB</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {estimatedNote && <p className="text-slate-500">{estimatedNote}</p>}

      {progress > 0 && (
        <div className="flex items-center gap-2" aria-label="Upload progress">
          <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div className="bg-slate-900 h-full" style={{ width: `${progress}%` }} />
          </div>
          <span>{progress}%</span>
        </div>
      )}

      <div className="flex items-center justify-between mt-1">
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center rounded bg-slate-900 text-white px-3 py-1.5 text-xs hover:bg-slate-800 disabled:opacity-60"
        >
          {uploading ? 'Uploading' : 'Upload'}
        </button>
        <div className="text-[11px] text-slate-500 flex flex-col items-end">
          <span>{isOffline ? 'Offline  uploads will queue.' : 'Online  AI triage will run automatically.'}</span>
          {queuedCount > 0 && <span>{queuedCount} queued batch(es) in offline storage.</span>}
        </div>
      </div>

      {error && (
        <p className="text-amber-800 bg-amber-50 border border-amber-100 rounded px-2 py-1" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default ScanUploader
