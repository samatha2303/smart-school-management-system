import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (!isAuthenticated || !user?.token) {
      setNotifications([])
      return undefined
    }

    let source
    let mounted = true

    const loadNotifications = async () => {
      const { data } = await api.get('/notifications')

      if (!mounted) return

      setNotifications(data)

      source = new EventSource(
        `${api.defaults.baseURL}/notifications/stream?token=${encodeURIComponent(user.token)}`,
      )

      source.addEventListener('notification', (event) => {
        const notification = JSON.parse(event.data)
        setNotifications((current) => [notification, ...current])
      })
    }

    loadNotifications().catch(() => {
      setNotifications([])
    })

    return () => {
      mounted = false

      if (source) {
        source.close()
      }
    }
  }, [isAuthenticated, user?.token])

  const unreadCount = notifications.filter((item) => !item.read).length

  const markRead = async (id) => {
    const { data } = await api.put(`/notifications/${id}/read`)
    setNotifications((current) => current.map((item) => (item._id === id ? data : item)))
  }

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      markRead,
    }),
    [notifications, unreadCount],
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export function useNotifications() {
  const context = useContext(NotificationContext)

  if (!context) {
    throw new Error('useNotifications must be used inside NotificationProvider')
  }

  return context
}
