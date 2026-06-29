import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const getSavedUser = () => {
  const savedUser = localStorage.getItem('schoolUser')
  return savedUser ? JSON.parse(savedUser) : null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const syncUser = () => setUser(getSavedUser())

    window.addEventListener('schoolUserChanged', syncUser)

    return () => window.removeEventListener('schoolUserChanged', syncUser)
  }, [])

  useEffect(() => {
    const savedUser = getSavedUser()

    if (!savedUser?.token) return

    const validateSession = async () => {
      try {
        const { data } = await api.get('/auth/me')
        const nextUser = { ...savedUser, ...data }
        localStorage.setItem('schoolUser', JSON.stringify(nextUser))
        setUser(nextUser)
      } catch {
        localStorage.removeItem('schoolUser')
        setUser(null)
      }
    }

    validateSession()
  }, [])

  const persistUser = (nextUser) => {
    localStorage.setItem('schoolUser', JSON.stringify(nextUser))
    setUser(nextUser)
    window.dispatchEvent(new Event('schoolUserChanged'))
  }

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      persistUser(data)
      return data
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // The local session should still be cleared if the token has already expired.
    }

    localStorage.removeItem('schoolUser')
    setUser(null)
    window.dispatchEvent(new Event('schoolUserChanged'))
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me')
    const nextUser = { ...getSavedUser(), ...data }
    persistUser(nextUser)
    return nextUser
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.put('/auth/me', payload)
    persistUser(data)
    return data
  }, [])

  const uploadAvatar = useCallback(async (file) => {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

    const { data } = await api.put('/auth/me/avatar', {
      fileName: file.name,
      dataUrl,
    })

    persistUser(data)
    return data
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.token),
      isAdmin: user?.role === 'admin',
      isTeacher: user?.role === 'teacher',
      loading,
      login,
      logout,
      refreshUser,
      updateProfile,
      uploadAvatar,
    }),
    [user, loading, login, logout, refreshUser, updateProfile, uploadAvatar],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
