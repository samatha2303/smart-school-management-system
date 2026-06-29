import { useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

function Attendance() {
  const { isAdmin, isTeacher } = useAuth()
  const [records, setRecords] = useState([])
  const [students, setStudents] = useState([])
  const [formData, setFormData] = useState({ student: '', date: '', status: 'Present' })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const [attendanceResponse, studentResponse] = await Promise.all([api.get('/attendance'), api.get('/students')])
      setRecords(attendanceResponse.data)
      setStudents(studentResponse.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load attendance.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const resetForm = () => {
    setFormData({ student: '', date: '', status: 'Present' })
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const payload = { ...formData, date: formData.date || undefined }
      if (editingId) {
        await api.put(`/attendance/${editingId}`, payload)
        setMessage('Attendance updated successfully.')
      } else {
        await api.post('/attendance', payload)
        setMessage('Attendance marked successfully.')
      }
      resetForm()
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save attendance.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (record) => {
    setEditingId(record._id)
    setFormData({ student: record.student?._id || record.student || '', date: record.date ? record.date.slice(0, 10) : '', status: record.status || 'Present' })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this attendance record?')) return

    try {
      await api.delete(`/attendance/${id}`)
      setMessage('Attendance deleted successfully.')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete attendance.')
    }
  }

  if (loading) return <Loader label="Loading attendance" />

  return (
    <div className="module-layout">
      <section className="panel">
        <div className="section-heading"><p className="eyebrow">Attendance</p><h2>Daily Attendance Records</h2></div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="table-responsive">
          <table className="table align-middle data-table">
            <thead><tr><th>Student</th><th>Class</th><th>Status</th><th>Date</th><th>Marked By</th><th>Actions</th></tr></thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id}>
                  <td><strong>{record.student?.name || 'Student removed'}</strong><span>{record.student?.rollNumber}</span></td>
                  <td>{record.student?.class}-{record.student?.section}</td>
                  <td><span className={`badge ${record.status === 'Present' ? 'text-bg-success' : 'text-bg-danger'}`}>{record.status}</span></td>
                  <td>{record.date ? new Date(record.date).toLocaleDateString() : 'No date'}</td>
                  <td>{record.teacher?.name || 'Teacher'}</td>
                  <td className="table-actions">{isTeacher && <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(record)}>Edit</button>}{isAdmin && <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(record._id)}>Delete</button>}</td>
                </tr>
              ))}
              {!records.length && <tr><td colSpan="6" className="text-center text-muted py-4">No attendance records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {isTeacher && (
        <section className="panel form-panel">
          <div className="section-heading"><p className="eyebrow">Teacher Action</p><h2>{editingId ? 'Update Attendance' : 'Mark Attendance'}</h2></div>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12"><label className="form-label">Student</label><select className="form-select" name="student" value={formData.student} onChange={handleChange} required><option value="">Select student</option>{students.map((student) => <option key={student._id} value={student._id}>{student.name} ({student.rollNumber})</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">Date</label><input className="form-control" type="date" name="date" value={formData.date} onChange={handleChange} /></div>
            <div className="col-md-6"><label className="form-label">Status</label><select className="form-select" name="status" value={formData.status} onChange={handleChange}><option>Present</option><option>Absent</option></select></div>
            <div className="col-12 form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Attendance' : 'Mark Attendance'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Attendance
