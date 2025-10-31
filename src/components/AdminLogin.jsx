import React, { useState } from 'react'
import { API_BASE } from '../config'

export default function AdminLogin({ onClose, onAuth }) {
  const [username, setUsername] = useState('admin')
  const [pw, setPw] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password: pw }) })
      if (!res.ok) throw new Error('Invalid credentials')
      const json = await res.json()
      onAuth({ success: true, token: json.token })
    } catch (err) {
      alert('Login failed')
      onAuth({ success: false })
    } finally { setLoading(false) }
  }

  return (
    <div className="modal">
      <div className="modal-card">
        <button className="close" onClick={onClose}>×</button>
        <h3>Admin Login</h3>
        <form onSubmit={handle} className="form">
          <label>Username<input value={username} onChange={e=>setUsername(e.target.value)} /></label>
          <label>Password<input type="password" value={pw} onChange={e=>setPw(e.target.value)} /></label>
          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="btn" type="submit" disabled={loading}>{loading? '...' : 'Enter'}</button>
            <button className="btn outline" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
