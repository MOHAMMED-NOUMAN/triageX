import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './layout/AppShell'
import { AuthProvider } from './state/AuthContext'
import { SettingsProvider } from './state/SettingsContext'
import { NetworkStatusProvider } from './state/NetworkStatusContext'
import HomeOverviewPage from './pages/HomeOverviewPage'
import UploadPage from './pages/UploadPage'
import CasesDashboardPage from './pages/CasesDashboardPage'
import CaseDetailPage from './pages/CaseDetailPage'
import TeleconsultPage from './pages/TeleconsultPage'
import SettingsPage from './pages/SettingsPage'
import LoginPage from './pages/LoginPage'
import DisasterSimulationPage from './pages/DisasterSimulationPage'

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <NetworkStatusProvider>
          <BrowserRouter>
            <AppShell>
              <Routes>
                <Route path="/" element={<HomeOverviewPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/cases" element={<CasesDashboardPage />} />
                <Route path="/cases/:id" element={<CaseDetailPage />} />
                <Route path="/teleconsult" element={<TeleconsultPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/auth/login" element={<LoginPage />} />
                <Route path="/demo/batch-sim" element={<DisasterSimulationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </BrowserRouter>
        </NetworkStatusProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}

export default App
