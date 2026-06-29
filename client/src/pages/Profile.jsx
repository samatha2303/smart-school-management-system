import { useEffect, useState } from 'react'
import { getApiOrigin } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Profile() {
  const { user, updateProfile, uploadAvatar } = useAuth()
  const [formData, setFormData] = useState({ name: '', email: '' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
    })
  }, [user?.name, user?.email])

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      await updateProfile(formData)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    setUploading(true)
    setMessage('')
    setError('')

    try {
      await uploadAvatar(file)
      setMessage('Profile photo updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to upload profile photo.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const avatarSrc = user?.avatarUrl ? `${getApiOrigin()}${user.avatarUrl}` : ''

  return (
    <div className="module-layout">
      <section className="panel profile-panel">
        {avatarSrc ? (
          <img className="profile-avatar image-avatar" src={avatarSrc} alt={user?.name || 'Profile'} />
        ) : (
          <div className="profile-avatar">{user?.name?.slice(0, 2).toUpperCase()}</div>
        )}
        <div>
          <p className="eyebrow">My Profile</p>
          <h2>{user?.name}</h2>
          <dl className="profile-list">
            <div><dt>Email</dt><dd>{user?.email}</dd></div>
            <div><dt>Role</dt><dd className="text-capitalize">{user?.role}</dd></div>
            <div><dt>User ID</dt><dd>{user?._id}</dd></div>
          </dl>
        </div>
      </section>

      <section className="panel form-panel">
        <div className="section-heading">
          <p className="eyebrow">Account</p>
          <h2>Update Profile</h2>
        </div>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-12">
            <label className="form-label" htmlFor="profile-name">Name</label>
            <input id="profile-name" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="profile-email">Email</label>
            <input id="profile-email" className="form-control" name="email" type="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="profile-avatar">Profile photo</label>
            <input id="profile-avatar" className="form-control" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarChange} disabled={uploading} />
          </div>
          <div className="col-12 form-actions">
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
            {uploading && <span className="text-muted align-self-center">Uploading photo...</span>}
          </div>
        </form>
      </section>
    </div>
  )
}

export default Profile
