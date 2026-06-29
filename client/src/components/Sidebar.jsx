import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', roles: ['admin', 'teacher'], icon: 'DB' },
  { to: '/students', label: 'Students', roles: ['admin', 'teacher'], icon: 'ST' },
  { to: '/teachers', label: 'Teachers', roles: ['admin', 'teacher'], icon: 'TC' },
  { to: '/attendance', label: 'Attendance', roles: ['admin', 'teacher'], icon: 'AT' },
  { to: '/marks', label: 'Marks', roles: ['admin', 'teacher'], icon: 'MK' },
  { to: '/timetable', label: 'Timetable', roles: ['admin', 'teacher'], icon: 'TT' },
  { to: '/requests', label: 'Requests', roles: ['admin', 'teacher'], icon: 'RQ' },
  { to: '/profile', label: 'Profile', roles: ['admin', 'teacher'], icon: 'PR' },
]

function Sidebar({ open, onClose }) {
  const { user } = useAuth()
  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role))

  return (
    <>
      <aside className={`sidebar ${open ? 'show' : ''}`}>
        <div className="brand-block">
          <div className="brand-mark">
             
          </div>
          <div>
            <strong>Smart School</strong>
            <span>Management</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {visibleItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {open && <button className="sidebar-backdrop d-lg-none" type="button" aria-label="Close menu" onClick={onClose} />}
    </>
  )
}

export default Sidebar
