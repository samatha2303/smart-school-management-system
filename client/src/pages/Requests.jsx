import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

function Requests() {
  const { isAdmin, isTeacher } = useAuth()
  const [requests, setRequests] = useState([])
  const [formData, setFormData] = useState({ studentName: '', class: '', section: '', reason: '' })
  const [loading, setLoading] = useState(isAdmin)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadRequests = useCallback(async () => {
    if (!isAdmin) return
    setLoading(true)
    try {
      const { data } = await api.get('/requests')
      setRequests(data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load requests.')
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      await api.post('/requests', formData)
      setFormData({ studentName: '', class: '', section: '', reason: '' })
      setMessage('Request sent to admin successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send request.')
    } finally {
      setSaving(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/requests/${id}`, { status })
      setMessage(`Request ${status.toLowerCase()} successfully.`)
      await loadRequests()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update request.')
    }
  }

  if (loading) return <Loader label="Loading requests" />

  return (
    <div className="module-layout">
      {isAdmin && (
        <section className="panel grid-full">
          <div className="section-heading"><p className="eyebrow">Teacher Requests</p><h2>Approval Queue</h2></div>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          <div className="table-responsive">
            <table className="table align-middle data-table">
              <thead><tr><th>Teacher</th><th>Student</th><th>Class</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request._id}>
                    <td><strong>{request.teacher?.name || 'Teacher'}</strong><span>{request.teacher?.email}</span></td>
                    <td>{request.studentName}</td>
                    <td>{request.class}-{request.section}</td>
                    <td>{request.reason}</td>
                    <td><span className={`badge ${request.status === 'Approved' ? 'text-bg-success' : request.status === 'Rejected' ? 'text-bg-danger' : 'text-bg-warning'}`}>{request.status}</span></td>
                    <td className="table-actions"><button className="btn btn-sm btn-outline-success" onClick={() => updateStatus(request._id, 'Approved')}>Approve</button><button className="btn btn-sm btn-outline-danger" onClick={() => updateStatus(request._id, 'Rejected')}>Reject</button></td>
                  </tr>
                ))}
                {!requests.length && <tr><td colSpan="6" className="text-center text-muted py-4">No requests found.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isTeacher && (
        <section className="panel form-panel grid-full narrow-panel">
          <div className="section-heading"><p className="eyebrow">Teacher Action</p><h2>Send Student Request</h2></div>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6"><label className="form-label">Student Name</label><input className="form-control" name="studentName" value={formData.studentName} onChange={handleChange} required /></div>
            <div className="col-md-3"><label className="form-label">Class</label><input className="form-control" name="class" value={formData.class} onChange={handleChange} required /></div>
            <div className="col-md-3"><label className="form-label">Section</label><input className="form-control" name="section" value={formData.section} onChange={handleChange} required /></div>
            <div className="col-12"><label className="form-label">Reason</label><textarea className="form-control" name="reason" value={formData.reason} onChange={handleChange} rows="4" required /></div>
            <div className="col-12"><button className="btn btn-primary" disabled={saving}>{saving ? 'Sending...' : 'Send Request'}</button></div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Requests
