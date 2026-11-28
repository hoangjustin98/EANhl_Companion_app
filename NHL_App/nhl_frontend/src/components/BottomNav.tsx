import { NavLink } from 'react-router'

const links = [
  { to: '/lineups', label: 'Lineups' },
  { to: '/draft', label: 'Draft' },
]

export default function BottomNav() {
  return (
    <nav className="dock">
      {links.map(({ to, label }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'dock-active' : '')}>
          <span className="dock-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
