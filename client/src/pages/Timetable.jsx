import { useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

const initialTimetable = { class: '', section: '', day: 'Monday', period: '', subject: '', teacher: '' }
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function Timetable() {
  const { isAdmin } = useAuth()
  const [entries, setEntries] = useState([])
  const [teachers, setTeachers] = useState([])
  const [formData, setFormData] = useState(initialTimetable)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const [timetableResponse, teacherResponse] = await Promise.all([api.get('/timetable'), api.get('/teachers')])
      setEntries(timetableResponse.data)
      setTeachers(teacherResponse.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load timetable.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const resetForm = () => {
    setFormData(initialTimetable)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      if (editingId) {
        await api.put(`/timetable/${editingId}`, formData)
        setMessage('Timetable entry updated successfully.')
      } else {
        await api.post('/timetable', formData)
        setMessage('Timetable entry added successfully.')
      }
      resetForm()
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save timetable entry.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (entry) => {
    setEditingId(entry._id)
    setFormData({ class: entry.class || '', section: entry.section || '', day: entry.day || 'Monday', period: entry.period || '', subject: entry.subject || '', teacher: entry.teacher?._id || entry.teacher || '' })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this timetable entry?')) return

    try {
      await api.delete(`/timetable/${id}`)
      setMessage('Timetable entry deleted successfully.')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete timetable entry.')
    }
  }

  if (loading) return <Loader label="Loading timetable" />

  return (
    <div className="module-layout">
      <section className="panel">
        <div className="section-heading"><p className="eyebrow">Timetable</p><h2>Class Schedule</h2></div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="timetable-board">
          {days.map((day) => (
            <article className="day-column" key={day}>
              <h3>{day}</h3>
              {entries.filter((entry) => entry.day === day).map((entry) => (
                <div className="period-card" key={entry._id}>
                  <div><strong>{entry.period}</strong><span>{entry.class}-{entry.section}</span></div>
                  <p>{entry.subject}</p>
                  <small>{entry.teacher?.name || 'Teacher not assigned'}</small>
                  {isAdmin && <div className="table-actions"><button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(entry)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(entry._id)}>Delete</button></div>}
                </div>
              ))}
            </article>
          ))}
        </div>
      </section>

      {isAdmin && (
        <section className="panel form-panel">
          <div className="section-heading"><p className="eyebrow">Admin Action</p><h2>{editingId ? 'Update Timetable' : 'Add Timetable'}</h2></div>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6"><label className="form-label">Class</label><input className="form-control" name="class" value={formData.class} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Section</label><input className="form-control" name="section" value={formData.section} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Day</label><select className="form-select" name="day" value={formData.day} onChange={handleChange}>{days.map((day) => <option key={day}>{day}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">Period</label><input className="form-control" name="period" value={formData.period} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Subject</label><input className="form-control" name="subject" value={formData.subject} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Teacher</label><select className="form-select" name="teacher" value={formData.teacher} onChange={handleChange} required><option value="">Select teacher</option>{teachers.map((teacher) => <option key={teacher.user?._id || teacher._id} value={teacher.user?._id}>{teacher.user?.name || 'Unnamed teacher'} - {teacher.subject || 'Subject not set'}</option>)}</select></div>
            <div className="col-12 form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Timetable' : 'Add Timetable'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Timetable
