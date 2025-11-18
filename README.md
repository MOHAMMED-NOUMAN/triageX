## TriageX  AI Radiology Triage (Frontend Skeleton)

This project is a Vite + React + TypeScript frontend for **TriageX**, an AI-assisted radiology triage tool for disaster and low-resource settings.

It provides:

- **Multi-page routing** with React Router.
- **Global layout shell** (header, sidebar, mobile nav, footer).
- **Feature pages** for upload, dashboard, case detail, tele-link, settings, login, and disaster simulation.
- **Mock API layer** that simulates the Node.js backend + ML service.
- **Offline-mode demo** using `localStorage`.

Use this skeleton to plug in real backend endpoints and ML microservices.

---

## Tech stack

- React (Vite + TS)
- React Router
- TailwindCSS-style utility classes (tailwind configured)
- Mock API utilities (no real network calls yet)
- `localStorage` for auth + settings + offline queue demo

Run locally:

```bash
npm install
npm run dev
```

---

## Routes and pages

- `/`  **HomeOverviewPage**
  - High-level metrics and role-based guidance (Responder, Doctor, Admin).

- `/upload`  **UploadPage**
  - Uses `ScanUploader` in `single` and `batch` modes.
  - Shows offline queuing banner when offline.

- `/cases`  **CasesDashboardPage**
  - Uses `TriageDashboard` to display cases, filters, and bulk actions.

- `/cases/:id`  **CaseDetailPage**
  - Uses `CaseDetail` (image viewer + heatmap + summary + actions + annotations).

- `/teleconsult` and `/teleconsult/:sessionId`  **TeleconsultPage**
  - Tele-link remote review: session list, shared viewer placeholder, chat, mock call button.

- `/settings`  **SettingsPage**
  - Offline toggle, bandwidth mode, preferred role.

- `/auth/login`  **LoginPage**
  - Mock auth with role selection and redirect per role.

- `/demo/batch-sim`  **DisasterSimulationPage**
  - Drill controls and simulated throughput metrics.

All pages are rendered inside `AppShell` (header + sidebar + footer) for consistent layout.

---

## Layout and state

- `src/layout/AppShell.tsx`
  - Wraps header, sidebar, main content, footer, and mobile bottom nav.

- `src/layout/Header.tsx`
  - Shows **TriageX** branding, current role, and online/offline indicator (from contexts).

- `src/state/AuthContext.tsx`
  - Mock auth: stores `user` (id, role, token) in `localStorage`.
  - `login(role)` and `logout()` helpers.

- `src/state/SettingsContext.tsx`
  - Settings: `offlineMode`, `audioAlerts`, `bandwidthMode`, `preferredRole` in `localStorage`.

- `src/state/NetworkStatusContext.tsx`
  - Listens to browser `online` / `offline` events.

`App.tsx` wires these providers and the router.

---

## Core components

- `ScanUploader` (`src/components/ScanUploader.tsx`)
  - **Props**: `mode: 'single' | 'batch'`, `onUploadComplete(cases: UploadJobCaseMeta[])`.
  - **Behavior**:
    - Drag-and-drop + file input, validates `.png`, `.jpg`, `.jpeg`, `.dcm`, `.zip`.
    - Mock progress bar and upload call via `uploadScans(files)`.
    - If offline (`offlineMode` or browser offline), stores a record in `localStorage` (offline queue) instead of calling backend.
    - Shows error messages for unsupported types and failed uploads.

- `TriageDashboard` (`src/components/TriageDashboard.tsx`)
  - Fetches `/api/cases?status=all` via `fetchCases('all')`.
  - Polls every 3s and subscribes to a mock WebSocket stream (`subscribeToMockStream`).
  - Filters: severity, modality, search by case id.
  - Quick actions per case: **View**, **Escalate**, **Reviewed** (with confirm).
  - Bulk-select and "Send selected to tele-link" batch action (mock).
  - Displays backlog vs AI throughput (simulated metric).

- `CaseDetail` (`src/components/CaseDetail.tsx`)
  - **Props**: `caseDetail`, `onEscalate(caseId)`, `onSendTele(caseId)`, `onSaveAnnotations(caseId, annotations)`.
  - Image + heatmap overlay with opacity slider.
  - `HeatmapLegend` inside component explains color mapping.
  - `ClinicalSummaryCard` shows diagnosis, confidence, severity, triage level, and recommended action with copy button.
  - `ActionPanel` exposes Escalate / Send to Tele-link / Mark reviewed.
  - `AuditTrail` lists key timestamps.
  - Simple annotation form: numeric region (x/y/width/height) + note; calls `onSaveAnnotations` with full list.

- `TeleconsultPage`
  - Left: queued sessions (`fetchTeleSessions`).
  - Center: shared viewer placeholder bound to selected case (`fetchCaseById`).
  - Right: chat (`fetchTeleMessages`, `sendTeleMessage`), Accept/Close mock actions, Call button placeholder.

- `DisasterSimulationPage`
  - Uses `batchJobs.json` to seed average severity.
  - Simulates scans/min and predicted lives saved (clearly labeled as simulation only).

---

## Mock API layer

`src/api/mockApi.ts` provides a typed facade instead of real HTTP calls. It maps conceptually to the required endpoints:

- **POST `/api/upload`**
  - `uploadScans(files: File[]): Promise<UploadResponse>`
  - Response shape:
    ```ts
    interface UploadResponse {
      jobId: string
      cases: { caseId: string; modality: Modality; thumbnail: string }[]
    }
    ```

- **GET `/api/cases?status=all`**
  - `fetchCases(status: 'all' | 'open' | 'closed'): Promise<CaseSummary[]>`
  - Reads from `src/data/cases.json` and any locally-synced cases you add later.

- **GET `/api/cases/:id`**
  - `fetchCaseById(caseId: string): Promise<CaseDetail>`.

- **POST `/api/cases/:id/annotations`**
  - `saveAnnotations(caseId: string, annotations: Annotation[]): Promise<{ success: true }>`
  - Currently logs to console in the mock.

- **POST `/api/tele/start`**
  - `startTeleSession(caseId: string, doctorId: string): Promise<TeleStartResponse>`
  - Returns `{ sessionId, url: '/teleconsult/:sessionId' }` for routing.

- **Tele-link messages**
  - `fetchTeleSessions()`, `fetchTeleMessages(sessionId)`, `sendTeleMessage(sessionId, text, from)`.

- **Mock WebSocket stream**
  - `subscribeToMockStream(onMessage)` periodically calls back with:
    ```ts
    { type: 'new_case', payload: { caseId: string, severity: number } }
    ```
  - `TriageDashboard` uses this to add simulated cases and pulse critical count.

You can replace these implementations with real `fetch`/`axios` calls while preserving function signatures.

---

## Data and assets

- `src/data/cases.json`  sample cases with:
  - `caseId`, `patientName`, `modality`, `severity`, `triageLevel`, `thumbnail`, `timestamp`, `status`, `images`, `heatmap`, `diagnosis`, `confidence`, `auditTrail`.

- `src/data/heatmaps.json`  sample heatmap URLs and legend metadata.

- `src/data/batchJobs.json`  sample batch jobs for simulation metrics.

- **Images**: the code expects PNG placeholders under `public/sample-images/`:
  - `chest_xray_frontal.png`, `chest_xray_lateral.png`, `head_ct_slice.png`, `chest_ct.png`, `brain_mri_slice.png`, `bone_fracture_xray.png`.
  - `heatmap_chest_xray.png`, `heatmap_head_ct.png`, `heatmap_brain_mri.png`.

You can swap these for real DICOM-derived PNGs and use a DICOM viewer where indicated.

---

## Offline mode and localStorage

- **Auth**: `AuthContext` stores a mock JWT-like token and role in `localStorage`.
- **Settings**: `SettingsContext` persists offline mode, bandwidth, audio alerts, and preferred role.
- **Upload offline queue**: `ScanUploader` writes queued uploads to `localStorage` when offline.
  - A real backend should expose an endpoint to sync queued jobs when online.

---

## Integrating a real backend / ML microservice

1. Replace functions in `src/api/mockApi.ts` with real HTTP/WebSocket calls.
   - Keep the TypeScript signatures to minimize changes in the UI.
   - Map `UploadResponse`, `CaseSummary`, and `CaseDetail` to your backend DTOs.

2. Plug in a DICOM/CT/MRI viewer in `CaseDetail` and `TeleconsultPage`.
   - Use the `caseDetail.images` array and `caseDetail.heatmap` overlay.
   - Extend annotation handling to send real geometry and labels to `/api/cases/:id/annotations`.

3. Implement auth flows.
   - Replace `AuthContext.login` with a real `/auth/login` call.
   - Use your identity provider to manage roles (Responder / Doctor / Admin).

4. Wire tele-link sessions.
   - Back `fetchTeleSessions`, `startTeleSession`, `fetchTeleMessages`, `sendTeleMessage` with real endpoints or WebSocket channels.

5. Connect the simulation page to analytics.
   - Replace the simple calculation with real throughput and outcome estimates.

---

## Notes

- All UI copy is intentionally calm and direct.
- Destructive actions (mark reviewed) use confirmation dialogs.
- Accessibility is considered with `aria-label`s on key interactive elements and keyboardable controls.
