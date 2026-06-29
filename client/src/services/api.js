import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

export const getApiOrigin = () => api.defaults.baseURL.replace(/\/api\/?$/, '')

const getStoredUser = () => {
  const value = localStorage.getItem('schoolUser')
  return value ? JSON.parse(value) : null
}

const setStoredUser = (user) => {
  localStorage.setItem('schoolUser', JSON.stringify(user))
  window.dispatchEvent(new Event('schoolUserChanged'))
}

api.interceptors.request.use((config) => {
  const user = getStoredUser()

  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const user = getStoredUser()

    if (error.response?.status === 401 && user?.refreshToken && !original?._retry) {
      original._retry = true

      const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
        refreshToken: user.refreshToken,
      })

      setStoredUser(data)
      original.headers.Authorization = `Bearer ${data.token}`

      return api(original)
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('schoolUser')
      window.dispatchEvent(new Event('schoolUserChanged'))
    }

    return Promise.reject(error)
  },
)

export default api
