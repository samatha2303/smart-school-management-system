import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login, loading, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await login(formData.email, formData.password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
    }
  }

  return (
    <main className="login-page">
      <section className="login-visual" aria-label="School overview">
        <div className="login-brand">
          <span className="brand-mark">SS</span>
          <div>
            {/* <p className="eyebrow">Portfolio MERN Project</p> */}
            <h1>Smart School Management System</h1>
          </div>
        </div>
        <div className="login-metrics">
          <div><strong>ERP</strong><span>Admin and teacher workflows</span></div>
          <div><strong>JWT</strong><span>Secure role-based sessions</span></div>
          <div><strong>MERN</strong><span>MongoDB, Express, React, Node</span></div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <p className="eyebrow">Secure Login</p>
          <h2>Continue to your panel</h2>
          <form onSubmit={handleSubmit} className="d-grid gap-3">
            {error && <div className="alert alert-danger mb-0">{error}</div>}
            <div>
              <label className="form-label" htmlFor="email">Email address</label>
              <input id="email" className="form-control" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div>
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" className="form-control" name="password" type="password" value={formData.password} onChange={handleChange} required />
            </div>
            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}

export default Login
