import { useEffect, useState } from 'react'
import api from '../services/api'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

const initialTeacher = {
  name: '',
  email: '',
  password: '',
  subject: '',
  qualification: '',
  experience: '',
  phone: '',
  address: '',
  assignedClass: '',
  section:'',
}

function Teachers() {
  const { isAdmin } = useAuth()
  const [teachers, setTeachers] = useState([])
  const [formData, setFormData] = useState(initialTeacher)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadTeachers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/teachers')
      setTeachers(data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load teachers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTeachers()
  }, [])

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))

  const resetForm = () => {
    setFormData(initialTeacher)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      if (editingId) {
        await api.put(`/teachers/${editingId}`, {
          subject: formData.subject,
          qualification: formData.qualification,
          experience: Number(formData.experience || 0),
          phone: formData.phone,
          address: formData.address,
          assignedClass: formData.assignedClass,
          section:formData.section,
        })
        setMessage('Teacher details updated successfully.')
      } else {
        const { data } = await api.post('/auth/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        })
        await api.post('/teachers', {
          user: data.teacher._id,
          subject: formData.subject,
          qualification: formData.qualification,
          experience: Number(formData.experience || 0),
          phone: formData.phone,
          address: formData.address,
          assignedClass: formData.assignedClass,
          section:formData.section
        })
        setMessage('Teacher account and profile created successfully.')
      }
      resetForm()
      await loadTeachers()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save teacher.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (teacher) => {
    setEditingId(teacher._id)
    setFormData({
      name: teacher.user?.name || '',
      email: teacher.user?.email || '',
      password: '',
      subject: teacher.subject || '',
      qualification: teacher.qualification || '',
      experience: teacher.experience || '',
      phone: teacher.phone || '',
      address: teacher.address || '',
      assignedClass: teacher.assignedClass || '',
      section: teacher.section || '',
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this teacher profile?')) return

    try {
      await api.delete(`/teachers/${id}`)
      setMessage('Teacher profile deleted successfully.')
      await loadTeachers()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete teacher.')
    }
  }

  if (loading) return <Loader label="Loading teachers" />

  return (
    <div className="module-layout">
      <section className="panel">
        <div className="section-heading"><p className="eyebrow">Teacher Management</p><h2>Faculty Directory</h2></div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="teacher-grid">
          {teachers.map((teacher) => (
            <article className="teacher-card" key={teacher._id}>
              <div className="teacher-avatar">{teacher.user?.name?.slice(0, 2).toUpperCase() || 'TC'}</div>
              <div><h3>{teacher.user?.name || 'Teacher user missing'}</h3><p>{teacher.user?.email}</p></div>
              <dl><div><dt>Subject</dt><dd>{teacher.subject || 'Not assigned'}</dd></div><div><dt>Class</dt><dd>{teacher.assignedClass || 'Not assigned'}</dd></div><div><dt>Section</dt><dd>{teacher.section || 'Not assigned'}</dd></div><div><dt>Experience</dt><dd>{teacher.experience || 0} years</dd></div></dl>
              {isAdmin && <div className="table-actions"><button className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(teacher)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(teacher._id)}>Delete</button></div>}
            </article>
          ))}
          {!teachers.length && <p className="text-muted">No teachers found.</p>}
        </div>
      </section>

      {isAdmin && (
        <section className="panel form-panel">
          <div className="section-heading"><p className="eyebrow">Admin Action</p><h2>{editingId ? 'Update Teacher' : 'Register Teacher'}</h2></div>
          <form onSubmit={handleSubmit} className="row g-3">
            {!editingId && <><div className="col-md-6"><label className="form-label">Name</label><input className="form-control" name="name" value={formData.name} onChange={handleChange} required /></div><div className="col-md-6"><label className="form-label">Email</label><input className="form-control" type="email" name="email" value={formData.email} onChange={handleChange} required /></div><div className="col-12"><label className="form-label">Password</label><input className="form-control" type="password" name="password" value={formData.password} onChange={handleChange} required /></div></>}
            {['subject', 'qualification', 'experience', 'phone', 'assignedClass','section'].map((field) => <div className="col-md-6" key={field}><label className="form-label text-capitalize">{field.replace(/([A-Z])/g, ' $1')}</label><input className="form-control" name={field} value={formData[field]} onChange={handleChange} type={field === 'experience' ? 'number' : 'text'} /></div>)}
            <div className="col-12"><label className="form-label">Address</label><textarea className="form-control" name="address" value={formData.address} onChange={handleChange} rows="2" /></div>
            <div className="col-12 form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Teacher' : 'Register Teacher'}</button>{editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Teachers
