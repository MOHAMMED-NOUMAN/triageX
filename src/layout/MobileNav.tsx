import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Overview' },
  { to: '/cases', label: 'Cases' },
  { to: '/upload', label: 'Upload' },
  { to: '/teleconsult', label: 'Tele-link' },
  { to: '/settings', label: 'Settings' },
]

function MobileNav() {
  return (
    <nav className="grid grid-cols-5 text-xs" aria-label="Primary mobile">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 py-2 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              isActive ? 'text-slate-900' : 'text-slate-500'
            }`
          }
        >
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default MobileNav
