import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markRead } = useNotifications()

  return (
    <header className="topbar">
      <button className="icon-button d-lg-none" type="button" onClick={onMenuClick} aria-label="Open menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div>
        <p className="eyebrow mb-1">Smart School ERP</p>
        <h1 className="page-title mb-0">Welcome, {user?.name}</h1>
      </div>

      <div className="topbar-actions">
        <div className="notification-menu">
          <button className="btn btn-outline-secondary btn-sm notification-button" type="button">
            Notifications
            {unreadCount > 0 && <span>{unreadCount}</span>}
          </button>
          <div className="notification-panel">
            {notifications.slice(0, 5).map((notification) => (
              <button
                className={`notification-item ${notification.read ? '' : 'unread'}`}
                type="button"
                key={notification._id}
                onClick={() => markRead(notification._id)}
              >
                <strong>{notification.title}</strong>
                <small>{notification.message}</small>
              </button>
            ))}
            {!notifications.length && <p>No notifications yet.</p>}
          </div>
        </div>
        <span className="role-pill text-capitalize">{user?.role}</span>
        <button className="btn btn-outline-danger btn-sm" type="button" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  )
}

export default Navbar
