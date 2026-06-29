import { useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

function Marks() {
  const { isAdmin, isTeacher } = useAuth()
  const [marks, setMarks] = useState([])
  const [students, setStudents] = useState([])
  const [formData, setFormData] = useState({ student: '', subject: '', marks: '', examType: '' })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const [marksResponse, studentResponse] = await Promise.all([api.get('/marks'), api.get('/students')])
      setMarks(marksResponse.data)
      setStudents(studentResponse.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load marks.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const resetForm = () => {
    setFormData({ student: '', subject: '', marks: '', examType: '' })
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const payload = { ...formData, marks: Number(formData.marks) }
      if (editingId) {
        await api.put(`/marks/${editingId}`, payload)
        setMessage('Marks updated successfully.')
      } else {
        await api.post('/marks', payload)
        setMessage('Marks added successfully.')
      }
      resetForm()
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save marks.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (mark) => {
    setEditingId(mark._id)
    setFormData({ student: mark.student?._id || mark.student || '', subject: mark.subject || '', marks: mark.marks || '', examType: mark.examType || '' })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this marks record?')) return

    try {
      await api.delete(`/marks/${id}`)
      setMessage('Marks record deleted successfully.')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete marks.')
    }
  }

  if (loading) return <Loader label="Loading marks" />

  return (
    <div className="module-layout">
      <section className="panel">
        <div className="section-heading"><p className="eyebrow">Marks</p><h2>Exam Performance</h2></div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="table-responsive">
          <table className="table align-middle data-table">
            <thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Exam</th><th>Marks</th><th>Teacher</th><th>Actions</th></tr></thead>
            <tbody>
              {marks.map((mark) => (
                <tr key={mark._id}>
                  <td><strong>{mark.student?.name || 'Student removed'}</strong><span>{mark.student?.rollNumber}</span></td>
                  <td>{mark.student?.class}-{mark.student?.section}</td>
                  <td>{mark.subject}</td>
                  <td>{mark.examType}</td>
                  <td><span className="score-pill">{mark.marks}</span></td>
                  <td>{mark.teacher?.name || 'Teacher'}</td>
                  <td className="table-actions">{isTeacher && <button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(mark)}>Edit</button>}{isAdmin && <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(mark._id)}>Delete</button>}</td>
                </tr>
              ))}
              {!marks.length && <tr><td colSpan="7" className="text-center text-muted py-4">No marks found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {isTeacher && (
        <section className="panel form-panel">
          <div className="section-heading"><p className="eyebrow">Teacher Action</p><h2>{editingId ? 'Update Marks' : 'Add Marks'}</h2></div>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12"><label className="form-label">Student</label><select className="form-select" name="student" value={formData.student} onChange={handleChange} required><option value="">Select student</option>{students.map((student) => <option key={student._id} value={student._id}>{student.name} ({student.rollNumber})</option>)}</select></div>
            <div className="col-md-6"><label className="form-label">Subject</label><input className="form-control" name="subject" value={formData.subject} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Exam Type</label><input className="form-control" name="examType" value={formData.examType} onChange={handleChange} required /></div>
            <div className="col-md-6"><label className="form-label">Marks</label><input className="form-control" type="number" name="marks" value={formData.marks} onChange={handleChange} required /></div>
            <div className="col-12 form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Marks' : 'Add Marks'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Marks
