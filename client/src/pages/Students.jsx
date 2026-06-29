import { useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

const initialStudent = {
  rollNumber: '',
  name: '',
  class: '',
  section: '',
  gender: 'Male',
  dob: '',
  parentName: '',
  parentPhone: '',
  address: '',
  status: 'Active',
}

function Students() {
  const { isAdmin } = useAuth()
  const [students, setStudents] = useState([])
  const [formData, setFormData] = useState(initialStudent)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadStudents = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/students')
      setStudents(data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const resetForm = () => {
    setFormData(initialStudent)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, formData)
        setMessage('Student updated successfully.')
      } else {
        await api.post('/students', formData)
        setMessage('Student added successfully.')
      }
      resetForm()
      await loadStudents()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save student.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (student) => {
    setEditingId(student._id)
    setFormData({
      rollNumber: student.rollNumber || '',
      name: student.name || '',
      class: student.class || '',
      section: student.section || '',
      gender: student.gender || 'Male',
      dob: student.dob ? student.dob.slice(0, 10) : '',
      parentName: student.parentName || '',
      parentPhone: student.parentPhone || '',
      address: student.address || '',
      status: student.status || 'Active',
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this student record?')) return

    try {
      await api.delete(`/students/${id}`)
      setMessage('Student deleted successfully.')
      await loadStudents()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete student.')
    }
  }

  const filteredStudents = students.filter((student) =>
    [student.name, student.rollNumber, student.class, student.section].join(' ').toLowerCase().includes(search.toLowerCase()),
  )

  if (loading) return <Loader label="Loading students" />

  return (
    <div className="module-layout">
      <section className="panel">
        <div className="section-heading with-action">
          <div>
            <p className="eyebrow">Student Management</p>
            <h2>Students</h2>
          </div>
          <input className="form-control search-input" placeholder="Search students" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="table-responsive">
          <table className="table align-middle data-table">
            <thead><tr><th>Roll</th><th>Name</th><th>Class</th><th>Parent</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td>{student.rollNumber}</td>
                  <td><strong>{student.name}</strong><span>{student.gender}</span></td>
                  <td>{student.class}-{student.section}</td>
                  <td><strong>{student.parentName || 'Not added'}</strong><span>{student.parentPhone || 'No phone'}</span></td>
                  <td><span className="badge text-bg-success">{student.status}</span></td>
                  {isAdmin && <td className="table-actions"><button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(student)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(student._id)}>Delete</button></td>}
                </tr>
              ))}
              {!filteredStudents.length && <tr><td colSpan={isAdmin ? 6 : 5} className="text-center text-muted py-4">No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {isAdmin && (
        <section className="panel form-panel">
          <div className="section-heading"><p className="eyebrow">Admin Action</p><h2>{editingId ? 'Update Student' : 'Add Student'}</h2></div>
          <form onSubmit={handleSubmit} className="row g-3">
            {['rollNumber', 'name', 'class', 'section', 'parentName', 'parentPhone'].map((field) => (
              <div className="col-md-6" key={field}><label className="form-label text-capitalize">{field.replace(/([A-Z])/g, ' $1')}</label><input className="form-control" name={field} value={formData[field]} onChange={handleChange} required={['rollNumber', 'name', 'class', 'section'].includes(field)} /></div>
            ))}
            <div className="col-md-6"><label className="form-label">Gender</label><select className="form-select" name="gender" value={formData.gender} onChange={handleChange}><option>Male</option><option>Female</option></select></div>
            <div className="col-md-6"><label className="form-label">Date of Birth</label><input className="form-control" type="date" name="dob" value={formData.dob} onChange={handleChange} /></div>
            <div className="col-12"><label className="form-label">Address</label><textarea className="form-control" name="address" value={formData.address} onChange={handleChange} rows="2" /></div>
            <div className="col-12 form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Student' : 'Add Student'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Students
