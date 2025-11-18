import { FormEvent, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../state/AuthContext'
import { SettingsContext } from '../state/SettingsContext'

function LoginPage() {
  const { login } = useContext(AuthContext)
  const { preferredRole } = useContext(SettingsContext)
  const [role, setRole] = useState<'Responder' | 'Doctor' | 'Admin'>(preferredRole)
  const navigate = useNavigate()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    login(role)
    if (role === 'Responder') {
      navigate('/upload')
    } else if (role === 'Doctor') {
      navigate('/teleconsult')
    } else {
      navigate('/cases')
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-4" aria-label="Login">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-slate-600">Select a role for this session. This login is simulated for demo use.</p>
      </header>
      <form onSubmit={handleSubmit} className="bg-surface border border-slate-100 rounded-lg p-4 space-y-3">
        <fieldset className="space-y-2 text-xs text-slate-700">
          <legend className="font-medium">Role</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="role"
              value="Responder"
              checked={role === 'Responder'}
              onChange={() => setRole('Responder')}
            />
            <span>Responder  field medic or first responder.</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="role" value="Doctor" checked={role === 'Doctor'} onChange={() => setRole('Doctor')} />
            <span>Doctor  remote specialist providing guidance.</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="role" value="Admin" checked={role === 'Admin'} onChange={() => setRole('Admin')} />
            <span>Admin  coordinator monitoring load and drills.</span>
          </label>
        </fieldset>
        <button
          type="submit"
          className="w-full mt-2 rounded bg-slate-900 text-white text-sm py-2 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Login
        </button>
        <p className="text-[11px] text-slate-500 mt-1">
          Demo only. No real credentials or patient identifiers should be used.
        </p>
      </form>
    </div>
  )
}

export default LoginPage
