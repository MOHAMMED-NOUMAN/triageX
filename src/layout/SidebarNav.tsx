import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Overview' },
  { to: '/cases', label: 'Dashboard' },
  { to: '/upload', label: 'Upload' },
  { to: '/teleconsult', label: 'Tele-link' },
  { to: '/demo/batch-sim', label: 'Simulation' },
  { to: '/settings', label: 'Settings' },
]

function SidebarNav() {
  return (
    <nav className="flex flex-col gap-1 p-3 text-sm" aria-label="Primary">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`
          }
        >
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default SidebarNav
